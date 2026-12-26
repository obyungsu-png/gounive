/* ===== 입시뉴스: 홈의 최신뉴스·많이 본 뉴스 + #/news 목록 (쪽 번호) ===== */
import { NEWS_CATS, PER_PAGE, pageNumbers, rankArticles } from './news-feed.js';
import { fetchViews } from './article-views.js';
import { articles, findArticles, hashOf, card, day } from './articles.js';
import { escapeHtml } from './ui.js';
import { onRouteEnter } from './router.js';

const $ = id => document.getElementById(id);
const link = a => `href="${escapeHtml(hashOf(a))}"`;
const catOf = i => (i ? NEWS_CATS[i] : '');
const badge = a => `<span class="notice-badge nw-cat">${escapeHtml(a.cat)}</span>`;
const tabs = active => NEWS_CATS.map((c, i) => `<button type="button" data-js data-cat="${i}" class="${i === active ? 'active' : ''}" aria-pressed="${i === active}">${c}</button>`).join('');

/* ---------- 많이 본 뉴스 · 추천 뉴스 (홈 · 뉴스 화면 공용) ---------- */
function drawPopular(rows) {
  const { title, list } = rankArticles(rows, articles);
  const html = list.map((a, i) => `<li${i < 3 ? ' class="top"' : ''}><a ${link(a)}><b>${i + 1}</b><span>${escapeHtml(a.title)}</span></a></li>`).join('');
  document.querySelectorAll('[data-popular-title]').forEach(el => { el.textContent = title; });
  document.querySelectorAll('[data-popular]').forEach(el => { el.innerHTML = html; });
}
drawPopular([]);
fetchViews().then(drawPopular).catch(() => { /* 추천 기사를 그대로 둠 */ });

/* ---------- 홈 ---------- */
function drawHome(cat) {
  const [lead, ...rest] = findArticles(catOf(cat));
  $('homeNewsTabs').innerHTML = tabs(cat);
  $('homeNews').innerHTML = !lead ? '<p class="nw-msg">표시할 기사가 없어요.</p>' : `
    <a class="nw-lead" ${link(lead)}>
      ${card(lead, 'big')}
      <span class="nw-lead-title">${escapeHtml(lead.title)}</span>
      <span class="nw-lead-text">${escapeHtml(lead.lead)}</span>
      ${day(lead)}</a>
    <div class="nw-side">${rest.slice(0, 7).map(a => `<a class="nw-row" ${link(a)}>${badge(a)}<b>${escapeHtml(a.title)}</b>${day(a)}</a>`).join('')}</div>`;
}
$('homeNewsTabs').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]');
  if (b) drawHome(Number(b.dataset.cat));
});
drawHome(0);

/* ---------- 목록 화면 (#/news) ---------- */
const st = { cat: 0, page: 1, search: '' };
const listItem = a => `<a class="nw-item" ${link(a)}><span class="nw-item-body"><span class="nw-item-head">${badge(a)}${day(a)}</span><b>${escapeHtml(a.title)}</b><span class="nw-item-text">${escapeHtml(a.lead)}</span></span>${card(a)}</a>`;

function drawPages(pages) {
  const step = (label, to) => `<button type="button" data-js data-page="${to}"${to < 1 || to > pages ? ' disabled' : ''}>${label}</button>`;
  $('newsPages').hidden = pages < 2;
  $('newsPages').innerHTML = step('이전', st.page - 1) + pageNumbers(st.page, pages).map(n => (n
    ? `<button type="button" data-js data-page="${n}" aria-label="${n}쪽"${n === st.page ? ' class="on" aria-current="page"' : ''}>${n}</button>`
    : '<span aria-hidden="true">…</span>')).join('') + step('다음', st.page + 1);
}
function drawList() {
  const found = findArticles(catOf(st.cat), st.search);
  const pages = Math.ceil(found.length / PER_PAGE);
  $('newsPageTabs').innerHTML = tabs(st.cat);
  $('newsPageList').innerHTML = found.slice((st.page - 1) * PER_PAGE, st.page * PER_PAGE).map(listItem).join('');
  $('newsMsg').textContent = found.length ? '' : '조건에 맞는 기사가 없어요. 다른 낱말로 찾아보세요.';
  drawPages(pages);
}

$('newsPageTabs').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]');
  if (b) { st.cat = Number(b.dataset.cat); st.page = 1; drawList(); }
});
$('newsSearch').addEventListener('submit', e => { e.preventDefault(); st.search = $('newsKeyword').value.trim(); st.page = 1; drawList(); });
$('newsPages').addEventListener('click', e => {
  const b = e.target.closest('[data-page]');
  if (!b) return;
  st.page = Number(b.dataset.page);
  drawList();
  $('newsPageTabs').scrollIntoView({ block: 'start' });
  const now = $('newsPages').querySelector('[aria-current]');
  if (now) now.focus({ preventScroll: true });
});
$('newsLatest').innerHTML = articles.slice(0, 6).map(a => `<li><a ${link(a)}><span>${escapeHtml(a.title)}</span></a></li>`).join('');
onRouteEnter('newsOverlay', drawList);
