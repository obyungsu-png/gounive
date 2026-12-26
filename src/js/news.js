/* ===== 입시뉴스: 홈의 최신뉴스·많이 본 뉴스 + #/news 목록 =====
   처음에는 저장해 둔 목록(src/data/news-snapshot.json)을 바로 그리고, 최신 목록이 오면 바꿔 그린다. */
import snapshot from '../data/news-snapshot.json';
import { fetchNews, fetchPopularNews, NEWS_CATS } from './news-feed.js';
import { escapeHtml } from './ui.js';
import { onRouteEnter } from './router.js';

const $ = id => document.getElementById(id);
const attrs = a => `href="${escapeHtml(a.link)}" target="_blank" rel="noopener"`;
const date = a => `<time>${escapeHtml((a.date || '').replace(/-/g, '.'))}</time>`;
const badge = a => `<span class="notice-badge${{ '국내대': ' general', '칼럼': ' column' }[a.cat] || ''}">${escapeHtml(a.cat || '소식')}</span>`;
const tabs = active => NEWS_CATS.map((c, i) => `<button type="button" data-js data-cat="${i}" class="${i === active ? 'active' : ''}" aria-pressed="${i === active}">${c.label}</button>`).join('');

/* ---------- 많이 본 뉴스 (홈 · 뉴스 화면 공용) ---------- */
function drawPopular(items) {
  const html = items.map((a, i) => `<li${i < 3 ? ' class="top"' : ''}><a ${attrs(a)}><b>${i + 1}</b><span>${escapeHtml(a.title)}</span></a></li>`).join('');
  document.querySelectorAll('[data-popular]').forEach(el => { el.innerHTML = html; });
}
drawPopular(snapshot.popular);
fetchPopularNews().then(drawPopular).catch(() => { /* 저장해 둔 순위를 그대로 둠 */ });

/* ---------- 홈: 최신뉴스 ---------- */
let homeReq = 0;

function drawHome(items) {
  const [lead, ...rest] = items;
  $('homeNews').innerHTML = !lead ? '<p class="nw-msg">표시할 기사가 없어요.</p>' : `
    <a class="nw-lead" ${attrs(lead)}>
      <span class="nw-lead-tag">최신뉴스</span>
      <span class="nw-lead-title">${escapeHtml(lead.title)}</span>
      ${lead.excerpt ? `<span class="nw-lead-text">${escapeHtml(lead.excerpt)}</span>` : ''}
      ${date(lead)}<i class="fas fa-newspaper" aria-hidden="true"></i></a>
    <div class="nw-side">${rest.slice(0, 7).map(a => `<a class="nw-row" ${attrs(a)}>${badge(a)}<b>${escapeHtml(a.title)}</b>${date(a)}</a>`).join('')}</div>`;
}

async function loadHome(cat) {
  const req = ++homeReq;
  $('homeNewsTabs').innerHTML = tabs(cat);
  if (cat) $('homeNews').innerHTML = '<p class="nw-msg">기사를 불러오는 중이에요…</p>';
  try {
    const { items } = await fetchNews({ cat });
    if (req === homeReq) drawHome(items);
  } catch (e) {
    if (req !== homeReq) return;
    if (cat) $('homeNews').innerHTML = '<p class="nw-msg">기사를 불러오지 못했어요. 잠시 후 다시 눌러 주세요.</p>';
    else drawHome(snapshot.latest);
  }
}

$('homeNewsTabs').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]');
  if (b) loadHome(Number(b.dataset.cat));
});
drawHome(snapshot.latest);
loadHome(0);

/* ---------- 목록 화면 (#/news) ---------- */
const st = { cat: 0, page: 1, search: '', req: 0, loaded: false };

const listItem = a => `<a class="nw-item" ${attrs(a)}><span class="nw-item-head">${badge(a)}${date(a)}</span><b>${escapeHtml(a.title)}</b>${a.excerpt ? `<span class="nw-item-text">${escapeHtml(a.excerpt)}</span>` : ''}</a>`;
const drawLatest = items => { $('newsLatest').innerHTML = items.slice(0, 6).map(a => `<li><a ${attrs(a)}><span>${escapeHtml(a.title)}</span>${date(a)}</a></li>`).join(''); };

async function loadList(more = false) {
  const req = ++st.req;
  st.page = more ? st.page + 1 : 1;
  const box = $('newsPageList'), btn = $('newsMoreBtn'), msg = $('newsMsg');
  $('newsPageTabs').innerHTML = tabs(st.cat);
  if (!more) box.innerHTML = '';
  btn.hidden = true;
  msg.textContent = '기사를 불러오는 중이에요…';
  try {
    const { items, pages } = await fetchNews({ cat: st.cat, page: st.page, search: st.search });
    if (req !== st.req) return;
    box.insertAdjacentHTML('beforeend', items.map(listItem).join(''));
    msg.textContent = box.children.length ? '' : '조건에 맞는 기사가 없어요.';
    btn.hidden = st.page >= pages;
    st.loaded = true;
  } catch (e) {
    if (req !== st.req) return;
    if (more) { st.page--; btn.hidden = false; msg.textContent = '기사를 더 불러오지 못했어요. 다시 눌러 주세요.'; return; }
    if (!st.cat && !st.search) {
      box.innerHTML = snapshot.latest.map(listItem).join('');
      msg.textContent = '최신 기사를 불러오지 못해 저장해 둔 목록을 보여 드려요.';
    } else msg.textContent = '기사를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';
  }
}

$('newsPageTabs').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]');
  if (b) { st.cat = Number(b.dataset.cat); loadList(); }
});
$('newsSearch').addEventListener('submit', e => { e.preventDefault(); st.search = $('newsKeyword').value.trim(); loadList(); });
$('newsMoreBtn').addEventListener('click', () => loadList(true));
drawLatest(snapshot.latest);
onRouteEnter('newsOverlay', () => {
  if (!st.loaded) loadList();
  fetchNews().then(r => drawLatest(r.items)).catch(() => { /* 저장해 둔 목록 유지 */ });
});
