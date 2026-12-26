/* ===== 해외고 전형 — 데이터: src/data/overseas-high.json (CMS에서 편집) ===== */
import data from '../data/overseas-high.json';
import { escapeHtml } from './ui.js';
import { checkActivity } from './record-form.js';

const $ = id => document.getElementById(id);
const GROUPS = ['전체', '해외고 전용', '수시 종합', '과학기술 대학'];
const guide = r => (/^https:\/\//.test(r.url || '') ? `<a class="uc-doc" href="${escapeHtml(r.url)}" target="_blank" rel="noopener">모집요강 <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>` : '');
let group = '전체';

function card(r) {
  const line = (k, v) => (v ? `<dt>${k}</dt><dd>${escapeHtml(v)}</dd>` : '');
  return `
    <article class="uc-card sep-card">
      <div class="uc-head">
        <div class="univ-logo">${escapeHtml(r.univ.charAt(0))}</div>
        <h3 class="uc-name">${escapeHtml(r.univ)}</h3>
        <span class="sep-badge ${r.group === '해외고 전용' ? 'ok' : 'ref'}">${escapeHtml(r.group)}</span>
      </div>
      <div class="uc-track">
        <dl>${line('지원 가능', r.open)}${line('지원 불가', r.closed)}${line('모집인원', r.quota)}${line('전형방법', r.method)}${line('수능최저', r.csat)}${line('2027 접수', r.apply)}${line('서류', r.docs)}${line('참고', r.memo)}</dl>
        <div class="sep-links">${guide(r)}${r.article ? `<a class="uc-doc" href="#/news/${escapeHtml(r.article)}">자세한 기사</a>` : ''}<span class="sep-source">출처: ${escapeHtml(r.source)}</span></div>
      </div>
    </article>`;
}

function drawRows() {
  const rows = data.rows.filter(r => group === '전체' || r.group === group);
  $('ohsFilter').innerHTML = GROUPS.map(g => `<button type="button" data-js data-group="${g}" class="${g === group ? 'active' : ''}" aria-pressed="${g === group}">${g}</button>`).join('');
  $('ohsCount').textContent = `${rows.length}개 대학`;
  $('ohsCompare').innerHTML = `<table><thead><tr>${['대학', '수능 없이 쓰는 전형', '수능최저가 있는 전형', '지원할 수 없는 전형'].map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${escapeHtml(r.univ)}</th>${[r.free, r.need, r.closed].map(v => `<td>${v ? escapeHtml(v) : '-'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  $('ohsCards').innerHTML = rows.map(card).join('');
}

$('ohsNote').textContent = data.note;
$('ohsUpdated').textContent = `${data.updated} 기준`;
$('ohsRoutes').innerHTML = data.routes.map((r, i) => `<a class="ohs-route" href="${escapeHtml(r.link)}"><span class="ohs-no">${i + 1}</span><b>${escapeHtml(r.name)}</b><p>${escapeHtml(r.who)}</p><small>${escapeHtml(r.how)}</small><em>${escapeHtml(r.label)} ›</em></a>`).join('');
$('ohsRules').innerHTML = data.rules.map(x => `<li><strong>${escapeHtml(x.title)}</strong> ${escapeHtml(x.body)}</li>`).join('');
$('ohsDocs').innerHTML = data.docs.map(x => `<div><dt>${escapeHtml(x.name)}</dt><dd>${escapeHtml(x.what)}</dd></div>`).join('');
$('ohsSteps').innerHTML = data.steps.map(x => `<li><b>${escapeHtml(x.when)}</b><span>${escapeHtml(x.what)}</span></li>`).join('');
$('ohsGrads').innerHTML = `<table><thead><tr>${['졸업한 학교', '일반 수시', '해외고 전용 전형', '3년 특례', '12년 특례'].map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${data.grads.map(g => `<tr><th scope="row">${escapeHtml(g.place)}</th>${[g.susi, g.only, g.three, g.twelve].map(v => `<td>${escapeHtml(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const people = n => `${Number(n).toLocaleString('ko-KR')}명`;
$('ohsResults').innerHTML = `<table><thead><tr>${['대학', '일반 수시', '어느 전형으로', '특례·외국인 전형'].map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${data.results.map(r => `<tr><th scope="row">${escapeHtml(r.univ)}</th><td>${Number(r.susi) ? `<strong class="ohs-must">${people(r.susi)}</strong>` : '0명'}</td><td>${escapeHtml(r.where)}</td><td>${people(r.special)}</td></tr>`).join('')}</tbody></table>`;
const sourced = list => list.map(x => `<li><strong>${escapeHtml(x.univ)}</strong> ${escapeHtml(x.what)} <a class="text-brand" href="${escapeHtml(x.url)}" target="_blank" rel="noopener">${escapeHtml(x.source)}</a></li>`).join('');
$('ohsNext').innerHTML = sourced(data.next);
$('ohsKorean').innerHTML = sourced(data.korean);
$('ohsFaqs').innerHTML = data.faqs.map(x => `<details><summary>${escapeHtml(x.q)}</summary><p>${escapeHtml(x.a)}</p></details>`).join('');
/* 대체 서식: 비교표 + 써 보기 */
$('ohsForms').innerHTML = `<table><thead><tr>${['대학', '제출', '활동 개수', '글자 수', '증빙', '알아 둘 점'].map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${data.forms.map(r => `<tr><th scope="row">${escapeHtml(r.univ)}</th><td>${r.need === '필수' ? '<strong class="ohs-must">필수</strong>' : escapeHtml(r.need)}</td>${[r.count, r.limit ? `활동마다 ${r.limit}자` : '', r.proof, r.memo].map(v => `<td>${v ? escapeHtml(v) : '-'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const LIMITS = [...new Set(data.forms.map(r => Number(r.limit)).filter(Boolean))].sort((a, b) => a - b);
let limit = LIMITS[0];
function drawCheck() {
  const { count, over, found } = checkActivity($('ohsText').value, limit);
  $('ohsLimit').innerHTML = LIMITS.map(n => `<button type="button" data-js data-limit="${n}" class="${n === limit ? 'active' : ''}" aria-pressed="${n === limit}">${n}자 (${escapeHtml(data.forms.filter(r => Number(r.limit) === n).map(r => r.univ.replace(/대학교.*$/, '대')).join(', '))})</button>`).join('');
  $('ohsCheck').innerHTML = `<b class="${over ? 'over' : ''}">${count} / ${limit}자${over ? ` · ${over}자 넘음` : ''}</b>${found.map(x => `<p>쓸 수 없는 내용일 수 있습니다 (${escapeHtml(x.label)}): ${escapeHtml(x.words.join(', '))}</p>`).join('')}`;
}
$('ohsText').addEventListener('input', drawCheck);
$('ohsLimit').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  limit = Number(b.dataset.limit);
  drawCheck();
  $('ohsLimit').querySelector('.active').focus();
});
drawCheck();

$('ohsFilter').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  group = b.dataset.group;
  drawRows();
  $('ohsFilter').querySelector('.active').focus();
});
drawRows();
