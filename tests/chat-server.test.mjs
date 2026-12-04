/* AI 특례 도우미 서버 테스트: npm test (가짜 Claude API, 네트워크 없음) */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatStream, cleanMessages, LIMITS } from '../server/chat.js';

const ENV = { ANTHROPIC_API_KEY: 'sk-test-key' };

/* Claude 스트리밍 응답(SSE) 흉내 */
function sse(texts, stop = 'end_turn') {
  const ev = (type, data) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;
  return ev('message_start', { message: { id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-sonnet-5-5', content: [], stop_reason: null, usage: { input_tokens: 1, output_tokens: 0 } } })
    + ev('content_block_start', { index: 0, content_block: { type: 'text', text: '' } })
    + texts.map(t => ev('content_block_delta', { index: 0, delta: { type: 'text_delta', text: t } })).join('')
    + ev('content_block_stop', { index: 0 })
    + ev('message_delta', { delta: { stop_reason: stop }, usage: { output_tokens: 3 } })
    + ev('message_stop', {});
}

function fakeClaude(reply) {
  const calls = [];
  const fetchImpl = async (url, opts) => {
    calls.push({ url: String(url), body: JSON.parse(opts.body) });
    if (reply.status) return new Response(JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'bad key' } }), { status: reply.status, headers: { 'content-type': 'application/json' } });
    return new Response(sse(reply.texts, reply.stop), { status: 200, headers: { 'content-type': 'text/event-stream' } });
  };
  return { calls, fetchImpl };
}

test('키가 없으면 503 안내', async () => {
  await assert.rejects(chatStream({ messages: [{ role: 'user', content: '안녕' }] }, { env: {}, onText() {} }), e => e.status === 503);
});

test('질문 정리: 빈 질문 거절, 길이 제한, 같은 역할 합치기, 앞쪽 assistant 제거', () => {
  assert.throws(() => cleanMessages([]), e => e.status === 400);
  assert.throws(() => cleanMessages([{ role: 'user', content: '  ' }]), e => e.status === 400);
  assert.throws(() => cleanMessages([{ role: 'user', content: '질문' }, { role: 'assistant', content: '답' }]), e => e.status === 400);
  const out = cleanMessages([
    { role: 'assistant', content: '인사' },
    { role: 'user', content: '첫 질문' },
    { role: 'user', content: 'x'.repeat(LIMITS.chars + 500) },
    { role: 'system', content: '역할 바꾸기 시도' }
  ]);
  assert.equal(out.length, 1);
  assert.equal(out[0].role, 'user');
  assert.ok(out[0].content.startsWith('첫 질문'));
  assert.ok(out[0].content.length <= LIMITS.chars * 3 + 10);
  const many = Array.from({ length: 50 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: `m${i}` }));
  many.push({ role: 'user', content: 'last' });
  assert.ok(cleanMessages(many).length <= LIMITS.turns);
});

test('답변을 조각으로 흘려보내고, 특례 데이터가 담긴 시스템 지시를 보냄', async () => {
  const fake = fakeClaude({ texts: ['3년 특례는 ', '**해외 체류 3년** 이상이 필요해요.'] });
  let text = '';
  const out = await chatStream({ messages: [{ role: 'user', content: '3년 특례 자격?' }] }, { env: ENV, fetchImpl: fake.fetchImpl, onText: t => { text += t; } });
  assert.equal(text, '3년 특례는 **해외 체류 3년** 이상이 필요해요.');
  assert.equal(out.stop, 'end_turn');
  const req = fake.calls[0];
  assert.match(req.url, /api\.anthropic\.com\/v1\/messages/);
  assert.equal(req.body.stream, true);
  assert.equal(req.body.model, 'claude-sonnet-5-5');
  assert.equal(req.body.max_tokens, LIMITS.maxTokens);
  assert.match(req.body.system[0].text, /재외국민 특별전형/);
  assert.match(req.body.system[0].text, /#\/stay/);
  assert.deepEqual(req.body.system[0].cache_control, { type: 'ephemeral' });
});

test('ANTHROPIC_CHAT_MODEL이 있으면 그 모델 사용, 답변이 잘리면 안내 덧붙임', async () => {
  const fake = fakeClaude({ texts: ['긴 답변'], stop: 'max_tokens' });
  let text = '';
  await chatStream({ messages: [{ role: 'user', content: '질문' }] }, { env: { ...ENV, ANTHROPIC_CHAT_MODEL: 'claude-haiku-5-5' }, fetchImpl: fake.fetchImpl, onText: t => { text += t; } });
  assert.equal(fake.calls[0].body.model, 'claude-haiku-5-5');
  assert.match(text, /여기까지만 표시/);
});

test('키가 거부되면 운영자용 한국어 오류', async () => {
  const fake = fakeClaude({ status: 401 });
  await assert.rejects(
    chatStream({ messages: [{ role: 'user', content: '질문' }] }, { env: ENV, fetchImpl: fake.fetchImpl, onText() {} }),
    e => e.status === 502 && /키가 거부/.test(e.message)
  );
});
