/* ===== 자주 묻는 질문 — 데이터: src/data/faq.json + 해외고 전형의 faqs =====
   입시상담 화면(전체)과 제도안내 화면(특례 자격)에서 함께 보여 준다 */
import data from '../data/faq.json';
import overseas from '../data/overseas-high.json';
import { escapeHtml } from './ui.js';
import { navigate } from './router.js';
import { runLink } from './links.js';
import { findFaqs } from './faq-search.js';

const $ = id => document.getElementById(id);
export const faqs = [
  ...data.items,
  ...overseas.faqs.map(x => ({ ...x, cat: '해외고·수시', link: '#/overseas-high', label: '해외고 전형 보기' }))
];
export const similarFaqs = text => findFaqs(faqs, text);

const more = x => {
  const href = x.link.startsWith('action:') ? '#' : x.link;
  return ` <a class="text-brand" href="${escapeHtml(href)}"${/^https/.test(href) ? ' target="_blank" rel="noopener"' : ''} data-link="${escapeHtml(x.link)}">${escapeHtml(x.label || '자세히 보기')}</a>`;
};
const row = (x, open) => `<details${open ? ' open' : ''}><summary>${escapeHtml(x.q)}</summary><p>${escapeHtml(x.a)}${x.link ? more(x) : ''}</p></details>`;

let cat = '전체';
function draw(openFirst) {
  const kw = $('faqKeyword').value.trim();
  const inCat = faqs.filter(x => cat === '전체' || x.cat === cat);
  const list = kw ? findFaqs(inCat, kw, 20) : inCat;
  $('faqCats').innerHTML = ['전체', ...data.cats].map(c => `<button type="button" data-js data-cat="${escapeHtml(c)}" class="${c === cat ? 'active' : ''}" aria-pressed="${c === cat}">${escapeHtml(c)}</button>`).join('');
  $('faqCount').textContent = `${list.length}개 질문`;
  $('faqList').innerHTML = list.map((x, i) => row(x, openFirst && !i)).join('') || '<p class="nw-msg">비슷한 질문이 없습니다. 아래에서 직접 질문해 보세요.</p>';
}

$('faqCats').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  cat = b.dataset.cat;
  draw();
  $('faqCats').querySelector('.active').focus();
});
$('faqKeyword').addEventListener('input', () => draw());

/* 안내창을 여는 링크(action:)만 직접 실행하고, 나머지는 보통 링크로 둔다 */
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-link^="action:"]');
  if (!a) return;
  e.preventDefault();
  runLink(a.dataset.link);
});

/* 사이트 검색에서 고른 질문을 펼쳐서 보여 줌 */
export function showFaq(question) {
  cat = '전체';
  $('faqKeyword').value = question;
  navigate('#/consult/faq');
  draw(true);
}

draw();
$('sysFaqs').innerHTML = faqs.filter(x => x.cat === '특례 자격').map(x => row(x)).join('');
