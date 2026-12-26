/* ===== 2028학년도 미리보기 — 데이터: src/data/plan-2028.json (CMS에서 편집) ===== */
import plan from '../data/plan-2028.json';
import { escapeHtml } from './ui.js';

const $ = id => document.getElementById(id);
const FILTERS = [
  { label: '전체', test: () => true },
  { label: '필답고사 보는 대학', test: r => r.written },
  { label: '9월에도 뽑는 대학', test: r => r.fall }
];
const none = '<span class="text-muted">모집 없음</span>';

function draw(active) {
  $('planFilter').innerHTML = FILTERS.map((f, i) => `<button type="button" data-js data-i="${i}" class="${i === active ? 'active' : ''}" aria-pressed="${i === active}">${f.label}</button>`).join('');
  $('planRows').innerHTML = plan.rows.filter(FILTERS[active].test).map(r => `
    <tr><th>${escapeHtml(r.univ)}${r.written ? '<span class="plan-tag">필답</span>' : ''}</th>
      <td>${r.three ? `${r.quota ? `<strong>${escapeHtml(r.quota)}</strong> · ` : ''}${escapeHtml(r.three)}` : none}</td>
      <td>${r.twelve ? escapeHtml(r.twelve) : none}</td>
      <td>${r.fall ? '12년 특례 모집' : '-'}</td></tr>`).join('');
}

$('planNote').textContent = plan.note;
$('planSchedule').innerHTML = plan.schedule.map(s => `<tr><th>${escapeHtml(s.label)}</th><td>${escapeHtml(s.text)}</td></tr>`).join('');
$('planChanges').innerHTML = plan.rows.filter(r => r.change).map(r => `<div class="uc-card plan-change"><h3 class="uc-name">${escapeHtml(r.univ)}</h3><p>${escapeHtml(r.change)}</p></div>`).join('');
$('planSource').innerHTML = `출처: <a class="text-brand" href="${escapeHtml(plan.url)}" target="_blank" rel="noopener">${escapeHtml(plan.source)}</a>, 연세대 변경점은 연세대 2028학년도 시행계획. ${escapeHtml(plan.updated)} 확인.`;
$('planFilter').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) draw(Number(b.dataset.i)); });
draw(0);
