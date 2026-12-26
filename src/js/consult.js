/* ===== 특례 입시상담 (Store: Supabase 또는 데모) ===== */
import { Store } from './store.js';
import { showToast, escapeHtml } from './ui.js';
import { navigate, syncRoute, onRouteEnter } from './router.js';
import { similarFaqs } from './faq.js';

const getCurrentUser = () => Store.getUser();
let consultScope = 'mine';

/* 탭: 0 자주 묻는 질문 · 1 내 질문 · 2 공개 질문 */
export function setConsultTab(idx) {
  document.querySelectorAll('#qaTabs button:not(.ok-btn)').forEach((b, i) => { b.classList.toggle('active', i === idx); b.setAttribute('aria-pressed', String(i === idx)); });
  document.getElementById('qaFaq').hidden = idx !== 0;
  document.getElementById('qaList').hidden = idx === 0;
  syncRoute('consultOverlay', idx);
  if (!idx) return;
  consultScope = idx === 2 ? 'all' : 'mine';
  document.getElementById('consultScopeLabel').textContent = idx === 2 ? '공개 질문' : '내 질문';
  renderConsults();
}
onRouteEnter('consultOverlay', setConsultTab);

async function renderConsults() {
  const box = document.getElementById('consultList');
  if (consultScope === 'mine' && !getCurrentUser()) {
    document.getElementById('consultCount').textContent = 0;
    box.innerHTML = '<div class="empty-state"><i class="fas fa-lock"></i> 로그인하면 내가 남긴 질문과 답변을 볼 수 있어요.</div>';
    return;
  }
  let list;
  try {
    list = await Store.listConsults(consultScope);
  } catch (e) {
    box.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-circle"></i> ${escapeHtml(e.message)}</div>`;
    return;
  }
  if (consultScope === 'all') list = list.filter(c => c.open || c.mine);
  document.getElementById('consultCount').textContent = list.length;
  box.innerHTML = list.length
    ? list.map(c => `
      <div class="consult-item">
        <div class="consult-item-head">
          <span class="adm-type-badge">${escapeHtml(c.field)}</span><span class="adm-type-badge blue">${escapeHtml(c.type)}</span>
          <span class="consult-status${c.status === '답변완료' ? ' done' : ''}">${escapeHtml(c.status || '답변대기')}</span>
        </div>
        <div class="consult-item-title">${escapeHtml(c.title)}</div>
        <div class="consult-item-body">${escapeHtml(c.body)}</div>
        ${c.answer ? `<div class="consult-answer"><b>답변</b><br>${escapeHtml(c.answer)}</div>` : ''}
        <div class="consult-item-meta">${escapeHtml(c.date || '')} · ${c.open ? '공개' : '비공개'}${c.mine ? ' · 내 글' : ''}</div>
      </div>`).join('')
    : `<div class="empty-state"><i class="fas fa-exclamation-circle"></i>${consultScope === 'all' ? '공개된 질문이 아직 없어요.' : '아직 남긴 질문이 없어요.'}</div>`;
}

export function openConsultForm() {
  if (!getCurrentUser()) {
    showToast('질문은 로그인한 뒤 남길 수 있어요.');
    sessionStorage.setItem('afterLogin', '#/consult/mine');
    navigate('#/login/signin');
    return;
  }
  document.getElementById('consultModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

export function closeConsultForm() {
  document.getElementById('consultModal').classList.remove('open');
  document.body.style.overflow = '';
}

export async function submitConsult() {
  const title = document.getElementById('consultTitle').value.trim();
  const body = document.getElementById('consultBody').value.trim();
  const err = document.getElementById('consultError');
  if (!title || body.length < 10) { err.textContent = '제목과 10자 이상의 질문 내용을 입력해주세요.'; return; }
  err.textContent = '';
  const btn = document.getElementById('consultSubmit');
  btn.disabled = true;
  try {
    await Store.addConsult({
      field: document.getElementById('consultField').value,
      type: document.getElementById('consultType').value,
      title, body,
      open: document.getElementById('consultOpen').checked
    });
  } catch (e) {
    err.textContent = e.message;
    return;
  } finally {
    btn.disabled = false;
  }
  document.getElementById('consultTitle').value = '';
  document.getElementById('consultBody').value = '';
  drawSimilar();
  closeConsultForm();
  navigate('#/consult/mine');
  setConsultTab(1);
  showToast(Store.isServer ? '질문을 남겼습니다. 답변이 등록되면 이곳에서 볼 수 있어요.' : '이 기기에만 저장했습니다. 운영자에게는 전달되지 않아요.');
}

/* 제목을 쓰는 동안 비슷한 질문을 보여 줌 */
function drawSimilar() {
  document.getElementById('consultSimilar').innerHTML = similarFaqs(document.getElementById('consultTitle').value)
    .map(x => `<details><summary>${escapeHtml(x.q)}</summary><p>${escapeHtml(x.a)}</p></details>`).join('');
}
document.getElementById('consultTitle').addEventListener('input', drawSimilar);

/* 서버를 연결하기 전에는 질문이 운영자에게 가지 않는다는 것을 알림 */
if (!Store.isServer) {
  document.querySelectorAll('[data-demo-note]').forEach(el => {
    el.hidden = false;
    el.textContent = '지금은 준비 중이라 질문이 이 기기에만 저장되고 운영자에게 전달되지 않습니다. 급한 질문은 AI 도우미나 대교협 1600-1615를 이용해 주세요.';
  });
}

Store.onChange(() => renderConsults());
