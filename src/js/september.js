/* ===== 9월(가을) 입학 — 데이터: src/data/september-admissions.json (CMS에서 편집) ===== */
import september from '../data/september-admissions.json';
import { escapeHtml } from './ui.js';
import { applyState, upcoming } from './dday.js';
import { ownArticleFor, hashOf } from './articles.js';
import { onRouteEnter } from './router.js';

const $ = id => document.getElementById(id);
const badgeClass = s => ({ '2027 확정': 'ok', '작년 일정': 'ref' }[s] || 'none');
const link = (url, label) => (/^https:\/\//.test(url || '') ? `<a class="uc-doc" href="${escapeHtml(url)}" target="_blank" rel="noopener">${label} <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>` : '');
const articleLink = url => { const own = ownArticleFor(url); return own ? `<a class="uc-doc" href="${escapeHtml(hashOf(own))}">자세한 기사</a>` : ''; };
const title = r => `${r.univ}${r.round ? ` ${r.round}` : ''}`;

function card(r) {
  const st = applyState(r);
  const line = (k, v) => (v ? `<dt>${k}</dt><dd>${escapeHtml(v)}</dd>` : '');
  return `
    <article class="uc-card sep-card ${badgeClass(r.status)}">
      <div class="uc-head">
        <div class="univ-logo">${escapeHtml(r.univ.charAt(0))}</div>
        <h2 class="uc-name">${escapeHtml(title(r))} <small>${escapeHtml(r.name)}</small></h2>
        <span class="sep-badge ${badgeClass(r.status)}">${escapeHtml(r.status)}</span>
      </div>
      <div class="uc-track">
        ${st ? `<div class="sep-dday ${st.state}">${st.label}</div>` : ''}
        <dl>${line('원서접수', r.apply)}${line('서류', r.docs)}${line('발표', r.result)}${line('모집인원', r.quota)}${line('전형방법', r.method)}${line('어학 성적', r.lang)}${line('작년 지원자', r.applicants)}${line('참고', r.memo)}</dl>
        <div class="sep-links">${link(r.url, /\.pdf$/i.test(r.url) ? '모집요강' : '입학처')}${articleLink(r.article)}<span class="sep-source">출처: ${escapeHtml(r.source)}</span></div>
      </div>
    </article>`;
}

/* 한눈에 비교 표 */
function compare(rows) {
  const head = ['대학', '원서접수', '전형방법', '어학 성적', '작년 지원자'];
  const cell = v => `<td>${v ? escapeHtml(v) : '-'}</td>`;
  return `<table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${escapeHtml(title(r))}<span class="sep-badge ${badgeClass(r.status)}">${escapeHtml(r.status)}</span></th>${cell(r.apply)}${cell(r.method)}${cell(r.lang)}${cell(r.applicants)}</tr>`).join('')}</tbody></table>`;
}

function renderSeptember() {
  const fixed = september.rows.filter(r => r.start && r.end);
  const open = upcoming(fixed);
  const closed = fixed.filter(r => !open.includes(r));
  $('sepFixed').innerHTML = [...open, ...closed].map(card).join('');
  $('sepRef').innerHTML = september.rows.filter(r => !fixed.includes(r)).map(card).join('');
  $('sepCompare').innerHTML = compare([...open, ...september.rows.filter(r => !fixed.includes(r) && r.apply)]);
  $('sepSteps').innerHTML = september.steps.map(x => `<li><b>${escapeHtml(x.when)}</b><span>${escapeHtml(x.what)}</span></li>`).join('');
  $('sepCampuses').innerHTML = september.campuses.map(c => `<div><dt>${escapeHtml(c.region)}</dt><dd>${escapeHtml(c.univs)}</dd></div>`).join('');
  $('sepCampusNote').innerHTML = `${escapeHtml(september.campusNote)} ${link(september.campusUrl, '시행계획 원문')}`;
  $('sepNote').textContent = september.note;
  $('sepUpdated').textContent = `${september.updated} 기준`;

  /* 홈의 '9월 입학 접수' */
  $('homeDday').innerHTML = open.length
    ? open.slice(0, 4).map(r => {
      const st = applyState(r);
      return `<a class="step-card home-dday-item" href="#/september"><span class="sep-dday ${st.state}">${st.label}</span><span class="step-sub">${escapeHtml(r.name)}</span><b class="step-name">${escapeHtml(title(r))}</b><small>${escapeHtml(r.apply)}</small></a>`;
    }).join('')
    : '<p class="home-dday-empty">지금 예정된 확정 일정이 없어요.</p>';
}

renderSeptember();
onRouteEnter('sepOverlay', renderSeptember);
