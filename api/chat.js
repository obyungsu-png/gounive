/* Vercel 서버 함수: POST /api/chat — AI 특례 도우미. 실제 처리는 server/chat.js
   응답: 성공하면 text/plain으로 답변 글자를 흘려보냄(스트리밍), 시작 전 실패하면 JSON { ok:false, error } */
import { chatStream } from '../server/chat.js';

async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

function sendError(res, status, error) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ ok: false, error }));
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return sendError(res, 405, 'POST만 지원합니다.');
  let body;
  try { body = await readJson(req); } catch (e) { return sendError(res, 400, '요청 형식이 올바르지 않습니다.'); }

  let started = false;
  const onText = t => {
    if (!started) {
      started = true;
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('X-Accel-Buffering', 'no');
    }
    res.write(t);
  };
  try {
    await chatStream(body, { env: process.env, onText });
    if (!started) onText('');
    res.end();
  } catch (e) {
    if (!started) return sendError(res, e.status >= 400 && e.status < 600 ? e.status : 500, e.message || 'AI 응답 중 오류가 발생했습니다.');
    res.end('\n\n(답변 중 연결이 끊겼어요. 다시 시도해 주세요.)');
  }
}
