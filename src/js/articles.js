/* ===== 입시뉴스 기사 — 데이터: src/data/news-articles.json (CMS에서 편집) =====
   대학·공공기관 원문을 직접 읽고 정리한 우리 기사. #/news/기사id 로 열린다. */
import articles from '../data/news-articles.json';
import { escapeHtml } from './ui.js';
import { onRouteEnter } from './router.js';
import { countView } from './article-views.js';

export { articles };
const $ = id => document.getElementById(id);
export const hashOf = a => `#/news/${a.id}`;
export const ownArticleFor = url => url && articles.find(a => (a.news || '').split('\n').includes(url));

/* 분류와 검색어로 고른 기사 (검색어의 모든 단어가 들어 있어야 함) */
export function findArticles(cat = '', search = '') {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return articles.filter(a => (!cat || a.cat === cat) && words.every(w => JSON.stringify(a).toLowerCase().includes(w)));
}

/* ---------- 네모 카드: 대학 이름과 핵심 숫자 (공식 엠블럼 대신 색으로 구분) ---------- */
const UNIV_COLORS = {
  '연세대': '#0b3b82', '연세대 미래': '#0b3b82', '고려대': '#8b1030', '서울대': '#1d3b78', '성균관대': '#1b5e3a', '한양대': '#15508a', '한양대 ERICA': '#22647f',
  '서강대': '#a01e2b', '중앙대': '#1b569c', '경희대': '#8a1d2d', '한국외대': '#1f4e5f', '이화여대': '#00563f', '건국대': '#1c5e34',
  '동국대': '#a34a16', '국민대': '#24478f', '숭실대': '#17607a', '숙명여대': '#1d4a9e', '세종대': '#a3222f', '홍익대': '#273f8a',
  'KAIST': '#10489e', '한국항공대': '#1b3f75', '서울시립대': '#1d5f9b'
};
const CAT_COLORS = { '해외고': '#2b6a8f', '경쟁률': '#b84a0b', '2028 변화': '#6a3f9c', '준비·서류': '#17756c', '해외대': '#2f5d8c' };
export function card(a, cls = '') {
  const [big, small] = (a.thumb || '').split('|');
  const len = big.length > 9 ? ' long' : '';
  return `<span class="nw-card${len} ${cls}" style="--c:${UNIV_COLORS[a.univ] || CAT_COLORS[a.cat] || '#17756c'}" aria-hidden="true"><em>${escapeHtml(a.univ)}</em><strong>${escapeHtml(big)}</strong><small>${escapeHtml(small || '')}</small></span>`;
}
export const day = a => `<time datetime="${escapeHtml(a.date)}">${escapeHtml(a.date.replace(/-/g, '.'))}</time>`;

/* ---------- 기사 본문 ---------- */
const lines = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
const outer = (url, label) => (/^https:\/\//.test(url || '') ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener">${escapeHtml(label)} <i class="fas fa-external-link-alt" aria-hidden="true"></i></a>` : escapeHtml(label));
const badge = s => (/작년/.test(s) ? 'ref' : /미발표/.test(s) ? 'none' : 'ok');

/* 표: 한 줄이 한 행, 칸은 | 로 나눔, 첫 줄은 제목 */
function table(text, title) {
  const [head, ...rows] = lines(text).map(l => l.split('|').map(c => escapeHtml(c.trim())));
  if (!head) return '';
  return `<div class="art-table" tabindex="0" role="region" aria-label="${escapeHtml(title)} 표"><table class="cols-${head.length}"><thead><tr>${head.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
}

/* 막대그래프: '이름|값|설명' */
function chart(c) {
  const rows = lines(c.items).map(l => l.split('|'));
  const max = Math.max(...rows.map(r => Number(r[1])), 0) || 1;
  return `<h2 class="art-title">${escapeHtml(c.title)}</h2><ul class="art-chart">${rows.map(([n, v, d]) => `
    <li><span class="art-chart-name">${escapeHtml(n)}</span><span class="art-chart-bar"><i style="width:${(Number(v) / max * 100).toFixed(1)}%"></i></span><b>${escapeHtml(Number(v) >= 1000 ? Number(v).toLocaleString('en-US') : v)}${escapeHtml(c.unit)}</b>${d ? `<small>${escapeHtml(d)}</small>` : ''}</li>`).join('')}</ul>`;
}

const refs = r => (r ? `<sup class="art-ref">[${escapeHtml(r)}]</sup>` : '');
function section(s) {
  const items = lines(s.text).map(l => `<li>${escapeHtml(l)}</li>`).join('');
  return `<h2 class="art-title">${escapeHtml(s.title)}${refs(s.refs)}</h2>
    ${lines(s.body).map(p => `<p class="art-p">${escapeHtml(p)}</p>`).join('')}
    ${table(s.table, s.title)}
    ${items ? `<ul class="${s.kind === 'check' ? 'art-check' : 'ok-list'}">${items}</ul>` : ''}`;
}

/* 함께 읽을 기사: 같은 대학 → 같은 분류 순서 */
const related = a => [...articles.filter(x => x !== a && x.univ === a.univ), ...articles.filter(x => x !== a && x.univ !== a.univ && x.cat === a.cat)].slice(0, 4);

function render(a) {
  return `
    <header class="art-head">
      <div class="art-head-text">
        <div class="art-meta"><span class="sep-badge ${badge(a.status)}">${escapeHtml(a.status)}</span><span>${escapeHtml(a.univ)}</span><span>${escapeHtml(a.cat)}</span></div>
        <h1>${escapeHtml(a.title)}</h1>
        <p>${escapeHtml(a.lead)}</p>
        <div class="art-by">재외국민 One Stop 서비스 · 자료 확인 ${day(a)}</div>
      </div>
      ${card(a, 'big')}
    </header>
    <section class="art-sum"><h2>핵심 요약</h2><ul>${a.facts.map(x => `<li><b>${escapeHtml(x.label)}</b>: ${escapeHtml(x.value)}</li>`).join('')}</ul></section>
    ${a.note ? `<div class="ok-note art-note">${escapeHtml(a.note)}</div>` : ''}
    ${a.charts.map(chart).join('')}
    ${a.sections.map(section).join('')}
    <h2 class="art-title">함께 읽을 기사</h2>
    <ul class="art-rel">${related(a).map(x => `<li><a href="${escapeHtml(hashOf(x))}">${escapeHtml(x.title)}</a></li>`).join('')}</ul>
    <section class="art-src">
      <h2 class="art-title">출처 및 자료 확인</h2>
      <p>대학과 공공기관이 공개한 자료를 직접 읽고 정리했습니다. 소제목 옆 번호는 아래 출처의 순서입니다. 지원하기 전에 원문을 꼭 확인하세요.</p>
      <ol>${a.sources.map(x => `<li>${outer(x.url, x.title)}<span>${escapeHtml(x.pages)}</span></li>`).join('')}</ol>
    </section>
    <div class="art-links"><a class="ok-btn" href="#/news">뉴스 목록</a>${a.cat === '해외고' ? '<a class="ok-btn line" href="#/overseas-high">해외고 전형 한눈에 보기</a>' : '<a class="ok-btn line" href="#/plan2028">2028 미리보기</a>'}${['SAT', 'TOEFL'].includes(a.univ) ? `<a class="ok-btn line" href="#/study">${escapeHtml(a.univ)} 준비하기</a>` : '<a class="ok-btn line" href="#/stay">해외체류기간 계산하기</a>'}</div>`;
}

onRouteEnter('articleOverlay', id => {
  const a = articles.find(x => x.id === id);
  $('artBody').innerHTML = a ? render(a) : '<p class="nw-msg">기사를 찾을 수 없어요. <a class="text-brand" href="#/news">뉴스 목록으로 가기</a></p>';
  $('artCrumb').textContent = a ? a.univ : '기사';
  $('artOthers').innerHTML = articles.filter(x => x !== a).slice(0, 8).map(x => `<li><a href="${escapeHtml(hashOf(x))}"><span>${escapeHtml(x.title)}</span></a></li>`).join('');
  window.scrollTo(0, 0);
  if (a) countView(a.id);
  return a && a.title;
});
