/* ===== AI 특례 도우미 =====
   모든 화면 오른쪽 아래에 3D 로봇 버튼을 띄우고, 누르면 오른쪽에서 대화 패널이 열린다.
   - 로봇은 끌어서 옮길 수 있고 위치는 이 브라우저에 저장된다 (더블클릭하면 원래 자리)
   - 질문은 POST /api/chat (server/chat.js)으로 보내고 답변을 글자 단위로 받아 표시
   - 대화 내용은 탭을 닫기 전까지 sessionStorage에 남는다 */
import { navigate } from './router.js';

/* ---------- 1) 로봇 그리기 (CSS 3D 상자) ---------- */
function cube(v, w, h, d, ft = '', tp = '') {
  const face = (cls, fw, fh, tf, inner = '') =>
    `<span class="aibot-f ${cls}" style="width:${fw}px;height:${fh}px;left:${(w - fw) / 2}px;top:${(h - fh) / 2}px;transform:${tf}">${inner}</span>`;
  return `<span class="aibot-cube aibot-${v}" style="width:${w}px;height:${h}px;left:${-w / 2}px;top:${-h / 2}px">`
    + face('aibot-ft', w, h, `translateZ(${d / 2}px)`, ft)
    + face('aibot-bk', w, h, `rotateY(180deg) translateZ(${d / 2}px)`)
    + face('aibot-rt', d, h, `rotateY(90deg) translateZ(${w / 2}px)`)
    + face('aibot-lf', d, h, `rotateY(-90deg) translateZ(${w / 2}px)`)
    + face('aibot-tp', w, d, `rotateX(90deg) translateZ(${h / 2}px)`, tp)
    + face('aibot-bt', w, d, `rotateX(-90deg) translateZ(${h / 2}px)`)
    + '</span>';
}

function part([x, y, z], inner, { rot = '', anim = '', origin = '' } = {}) {
  return `<span class="aibot-part" style="transform:translate3d(${x}px,${y}px,${z}px) ${rot}">`
    + `<span class="aibot-anim ${anim}"${origin ? ` style="transform-origin:${origin}"` : ''}>${inner}</span></span>`;
}

function arm(from, to, anim = '') {
  const [dx, dy, dz] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const len = Math.hypot(dx, dy, dz);
  const yaw = (Math.atan2(dx, dz) * 180) / Math.PI;
  const pitch = (Math.atan2(-dy, Math.hypot(dx, dz)) * 180) / Math.PI;
  const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
  return part(mid, cube('gray', 8, 8, len), { rot: `rotateY(${yaw}deg) rotateX(${pitch}deg)`, anim, origin: `50% 50% ${-len / 2}px` });
}

const FACE = '<span class="aibot-screen"><span class="aibot-eye"></span><span class="aibot-eye"></span></span>';
const LID_BACK = '<span class="aibot-brand">One Stop</span>';
const KEYS = `<span class="aibot-keys">${'<i></i>'.repeat(18)}</span>`;
const LAPTOP = [0, 10, 28];
const BASE = { w: 42, h: 3, d: 26 };
const LID = { w: 42, h: 28, d: 3 };
const KEY_Y = LAPTOP[1] - BASE.h / 2;
const SX = 22;
const ELBOW = [SX, 4, 6];
const HAND_L = [-9, KEY_Y - 4, LAPTOP[2] - 3];
const HAND_R = [9, KEY_Y - 4, LAPTOP[2] - 3];

const SCENE = [
  part([-8, 24, 1], cube('gray', 15, 12, 16)),
  part([8, 24, 1], cube('gray', 15, 12, 16)),
  part([0, 3, 0], cube('gray', 36, 30, 26)),
  part([0, -15, 0], cube('dark', 14, 6, 14)),
  part([0, -38, 0], `<span class="aibot-look">${cube('gray', 54, 42, 44, FACE)}</span>`, { anim: 'aibot-head' }),
  arm([-SX, -8, 2], [-ELBOW[0], ELBOW[1], ELBOW[2]]),
  arm([SX, -8, 2], ELBOW),
  part(LAPTOP, cube('laptop', BASE.w, BASE.h, BASE.d, '', KEYS)),
  part([LAPTOP[0], KEY_Y - LID.h / 2, LAPTOP[2] + BASE.d / 2 - LID.d / 2], cube('laptop', LID.w, LID.h, LID.d, LID_BACK), { anim: 'aibot-lid', origin: `0 ${LID.h / 2}px` }),
  arm([-ELBOW[0], ELBOW[1], ELBOW[2]], HAND_L, 'aibot-armL'),
  arm(ELBOW, HAND_R, 'aibot-armR'),
  part(HAND_L, cube('hand', 11, 7, 11), { anim: 'aibot-handL' }),
  part(HAND_R, cube('hand', 11, 7, 11), { anim: 'aibot-handR' })
].join('');

function robot(size, still = false) {
  const el = document.createElement('span');
  el.className = `aibot${still ? ' aibot-still' : ''}`;
  el.style.width = el.style.height = `${size}px`;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<span class="aibot-scene" style="--aibot-scale:${size / 112}">${SCENE}</span>`;
  if (!still && window.matchMedia?.('(hover: hover)').matches) followPointer(el);
  return el;
}

/* 마우스가 로봇 위에서 움직이면 고개를 그쪽으로 돌림 */
function followPointer(el) {
  let timer = 0;
  const reset = () => { clearTimeout(timer); el.style.removeProperty('--aibot-yaw'); el.style.removeProperty('--aibot-pitch'); };
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    el.style.setProperty('--aibot-yaw', `${-15 + nx * 45}deg`);
    el.style.setProperty('--aibot-pitch', `${8 - ny * 22}deg`);
    clearTimeout(timer);
    timer = setTimeout(reset, 1200);
  });
  el.addEventListener('pointerleave', reset);
}

/* ---------- 2) 떠 있는 버튼: 끌어서 옮기기 ---------- */
const POS_KEY = 'aiHelperFabPos';
const MARGIN = 4;

function clampPos(p, w, h) {
  return {
    right: Math.round(Math.min(Math.max(p.right, MARGIN), Math.max(MARGIN, innerWidth - w - MARGIN))),
    bottom: Math.round(Math.min(Math.max(p.bottom, MARGIN), Math.max(MARGIN, innerHeight - h - MARGIN)))
  };
}

function makeDraggable(box, btn) {
  let pos = null;
  try {
    const v = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
    if (v && Number.isFinite(v.right) && Number.isFinite(v.bottom)) pos = v;
  } catch (e) { /* 저장소를 못 쓰면 기본 위치 */ }
  const apply = () => {
    if (!pos) { box.style.right = box.style.bottom = ''; return; }
    const r = box.getBoundingClientRect();
    pos = clampPos(pos, r.width || 62, r.height || 76);
    box.style.right = `${pos.right}px`;
    box.style.bottom = `${pos.bottom}px`;
  };
  apply();
  addEventListener('resize', apply);

  let drag = null;
  let justDragged = false;
  btn.addEventListener('pointerdown', e => {
    justDragged = false;
    if (e.button !== 0) return;
    const r = box.getBoundingClientRect();
    drag = { x: e.clientX, y: e.clientY, start: { right: innerWidth - r.right, bottom: innerHeight - r.bottom }, w: r.width, h: r.height, moved: false };
    btn.setPointerCapture?.(e.pointerId);
  });
  btn.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 5) return;
      drag.moved = true;
      btn.classList.add('aibot-dragging');
    }
    pos = clampPos({ right: drag.start.right - dx, bottom: drag.start.bottom - dy }, drag.w, drag.h);
    box.style.right = `${pos.right}px`;
    box.style.bottom = `${pos.bottom}px`;
  });
  const end = () => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    if (!moved) return;
    justDragged = true;
    btn.classList.remove('aibot-dragging');
    try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch (e) { /* 이번 화면에서만 유지 */ }
  };
  btn.addEventListener('pointerup', end);
  btn.addEventListener('pointercancel', end);
  btn.addEventListener('dblclick', () => {
    pos = null;
    try { localStorage.removeItem(POS_KEY); } catch (e) { /* 무시 */ }
    apply();
  });
  return () => { const was = justDragged; justDragged = false; return was; };
}

/* ---------- 3) 답변 표시: 간단한 마크다운 (굵게·목록·사이트 링크) ---------- */
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function inline(s) {
  return esc(s)
    .replace(/\[([^\]]+)\]\((#\/[\w\-/]*)\)/g, '<a href="$2" data-route>$1</a>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function renderMarkdown(text) {
  const out = [];
  let list = null;
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
  for (const raw of text.split('\n')) {
    const line = raw.trimEnd();
    const ul = line.match(/^\s*[-*•]\s+(.*)$/);
    const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (ul || ol) {
      const tag = ul ? 'ul' : 'ol';
      if (list !== tag) { close(); out.push(`<${tag}>`); list = tag; }
      out.push(`<li>${inline((ul || ol)[1])}</li>`);
      continue;
    }
    close();
    if (!line.trim()) continue;
    const h = line.match(/^#{1,4}\s+(.*)$/);
    out.push(h ? `<p><strong>${inline(h[1])}</strong></p>` : `<p>${inline(line)}</p>`);
  }
  close();
  return out.join('');
}

/* ---------- 4) 대화 패널 ---------- */
const HISTORY_KEY = 'aiHelperChat';
const SUGGESTIONS = [
  '3년 특례와 12년 특례는 무엇이 다른가요?',
  '3년 특례 지원 자격 조건을 알려주세요',
  '해외체류기간은 어떻게 계산하나요?',
  '2027학년도 원서 접수 일정이 언제인가요?',
  '아포스티유·영사확인 서류는 언제부터 준비해야 하나요?'
];

let messages = [];
try { messages = JSON.parse(sessionStorage.getItem(HISTORY_KEY) || '[]').filter(m => m && m.content); } catch (e) { messages = []; }
const saveHistory = () => { try { sessionStorage.setItem(HISTORY_KEY, JSON.stringify(messages.slice(-30))); } catch (e) { /* 무시 */ } };

let busy = false;
let els = {};

function buildUi() {
  const fab = document.createElement('div');
  fab.className = 'aibot-fab';
  fab.innerHTML = '<button type="button" class="aibot-btn" data-js aria-label="AI 특례 도우미 열기" title="AI 특례 도우미 (끌어서 옮길 수 있어요)"></button><span class="aibot-fab-label">AI 도우미</span>';
  const btn = fab.querySelector('button');
  btn.appendChild(robot(62));
  const consumeDrag = makeDraggable(fab, btn);
  btn.addEventListener('click', () => { if (!consumeDrag()) openChat(); });

  const overlay = document.createElement('div');
  overlay.className = 'aichat-overlay';
  overlay.hidden = true;
  overlay.addEventListener('click', closeChat);

  const panel = document.createElement('aside');
  panel.className = 'aichat-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'AI 특례 도우미');
  panel.innerHTML = `
    <div class="aichat-head">
      <div class="aichat-title"><span class="aibot-avatar"></span>AI 특례 도우미 <small>베타</small></div>
      <div class="aichat-head-btns">
        <button type="button" class="aichat-icon-btn" data-act="reset" aria-label="새 대화" title="새 대화"><i class="fas fa-rotate-right" aria-hidden="true"></i></button>
        <button type="button" class="aichat-icon-btn" data-act="close" aria-label="닫기" title="닫기"><i class="fas fa-xmark" aria-hidden="true"></i></button>
      </div>
    </div>
    <div class="aichat-body"></div>
    <div class="aichat-foot">
      <form class="aichat-form">
        <textarea rows="1" maxlength="1500" placeholder="특례 입시에 대해 물어보세요" aria-label="질문 입력"></textarea>
        <button type="submit" class="aichat-send" data-js aria-label="보내기"><i class="fas fa-paper-plane" aria-hidden="true"></i></button>
      </form>
      <div class="aichat-note">AI 답변은 참고용이에요. 최종 확인은 각 대학 모집요강으로 해 주세요.</div>
    </div>`;
  panel.querySelector('.aibot-avatar').appendChild(robot(38));
  panel.querySelector('[data-act="close"]').addEventListener('click', closeChat);
  panel.querySelector('[data-act="reset"]').addEventListener('click', () => {
    if (busy) return;
    messages = [];
    saveHistory();
    renderBody();
    els.input.focus();
  });

  const form = panel.querySelector('form');
  const input = form.querySelector('textarea');
  form.addEventListener('submit', e => { e.preventDefault(); send(input.value); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(input.value); }
  });
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
    syncSend();
  });

  // 답변 속 사이트 링크(#/…)는 패널을 닫고 그 화면으로 이동
  panel.querySelector('.aichat-body').addEventListener('click', e => {
    const a = e.target.closest('a[data-route]');
    if (!a) return;
    e.preventDefault();
    closeChat();
    navigate(a.getAttribute('href'));
  });

  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) closeChat(); });

  document.body.append(fab, overlay, panel);
  els = { fab, overlay, panel, body: panel.querySelector('.aichat-body'), input, send: form.querySelector('.aichat-send') };
  syncSend();
}

function syncSend() { els.send.disabled = busy || !els.input.value.trim(); }

function openChat() {
  els.overlay.hidden = els.panel.hidden = false;
  els.fab.classList.add('panel-open');
  renderBody();
  setTimeout(() => els.input.focus(), 50);
}

function closeChat() {
  els.overlay.hidden = els.panel.hidden = true;
  els.fab.classList.remove('panel-open');
}

function renderBody() {
  const body = els.body;
  body.innerHTML = '';
  if (!messages.length) {
    body.innerHTML = `
      <div class="aichat-hello">안녕하세요!<br><em>AI 특례 도우미</em>예요</div>
      <p class="aichat-sub">3년·12년 특례 자격, 해외체류기간, 대학별 전형과 일정, 서류 준비까지 편하게 물어보세요.</p>
      <div class="aichat-suggest">${SUGGESTIONS.map(q => `<button type="button" data-js><span>${esc(q)}</span><span>›</span></button>`).join('')}</div>`;
    body.querySelectorAll('.aichat-suggest button').forEach((b, i) => b.addEventListener('click', () => send(SUGGESTIONS[i])));
    return;
  }
  const list = document.createElement('div');
  list.className = 'aichat-msgs';
  messages.forEach(m => list.appendChild(row(m.role, m.content, m.error)));
  body.appendChild(list);
  body.scrollTop = body.scrollHeight;
}

function row(role, content, error = false) {
  const r = document.createElement('div');
  r.className = `aichat-row ${role === 'user' ? 'user' : 'ai'}`;
  const ava = document.createElement('div');
  ava.className = 'aichat-ava';
  if (role === 'user') ava.innerHTML = '<i class="fas fa-user" aria-hidden="true"></i>';
  else ava.appendChild(robot(32, true));
  const bubble = document.createElement('div');
  bubble.className = `aichat-bubble${error ? ' error' : ''}`;
  if (role === 'user') bubble.textContent = content;
  else bubble.innerHTML = content ? renderMarkdown(content) : '<span class="aichat-dots"><span></span><span></span><span></span></span>';
  r.append(ava, bubble);
  return r;
}

async function send(text) {
  const q = String(text || '').trim();
  if (!q || busy) return;
  busy = true;
  els.input.value = '';
  els.input.style.height = '';
  syncSend();

  messages.push({ role: 'user', content: q });
  const history = messages.filter(m => !m.error).map(({ role, content }) => ({ role, content }));
  const answer = { role: 'assistant', content: '' };
  messages.push(answer);
  renderBody();
  const bubble = els.body.querySelector('.aichat-row:last-child .aichat-bubble');
  const scroll = () => { els.body.scrollTop = els.body.scrollHeight; };

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history })
    });
    if (!res.ok || !res.body) {
      let msg = '';
      try { msg = (await res.json()).error; } catch (e) { /* JSON 아님 */ }
      if (res.status === 404) msg = 'AI 서버에 연결할 수 없어요. (배포된 사이트에서만 동작합니다)';
      throw new Error(msg || `AI 응답 오류 (${res.status})`);
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let frame = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      answer.content += decoder.decode(value, { stream: true });
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; bubble.innerHTML = renderMarkdown(answer.content); scroll(); });
    }
    answer.content += decoder.decode();
    if (!answer.content.trim()) throw new Error('답변을 받지 못했어요. 다시 시도해 주세요.');
    cancelAnimationFrame(frame);
    bubble.innerHTML = renderMarkdown(answer.content);
  } catch (e) {
    answer.content = e.message && !/fetch|network/i.test(e.message) ? e.message : '네트워크 오류로 답변을 받지 못했어요. 잠시 후 다시 시도해 주세요.';
    answer.error = true;
    bubble.classList.add('error');
    bubble.textContent = answer.content;
  } finally {
    busy = false;
    saveHistory();
    syncSend();
    scroll();
  }
}

/* 다른 화면에서 질문과 함께 열기: window.openAiHelper('질문') */
export function openAiHelper(question) {
  openChat();
  if (question) send(question);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildUi);
else buildUi();
