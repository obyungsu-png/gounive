/* ===== 입시뉴스 도구: 분류 · 쪽 나누기 · 많이 본 순위 =====
   기사는 모두 src/data/news-articles.json에 있는 우리 글이고, 순위는 우리 사이트의 최근 30일 조회수다. (article-views.js) */
export const NEWS_CATS = ['전체', '9월 입학', '해외고', '3년 특례', '경쟁률', '2028 변화', '준비·서류', '해외대'];
export const PER_PAGE = 8;

/* 쪽 번호 줄: 7쪽까지는 모두, 그보다 많으면 지금 쪽 주변만 (0은 '…') */
export function pageNumbers(page, pages) {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const keep = [...new Set([1, page - 1, page, page + 1, pages])].filter(n => n >= 1 && n <= pages).sort((a, b) => a - b);
  return keep.flatMap((n, i) => (i && n - keep[i - 1] > 1 ? [0, n] : [n]));
}

/* 조회수가 쌓이기 전에 보여 줄 추천 기사 */
export const RECOMMENDED = ['eligibility-rules', 'calendar-2027', 'docs-3y', 'fall-compare', 'changes-2028', 'written-exam-2028', 'six-applications', 'ratio-3y-2027'];
const MIN_VIEWS = 50;     // 모두 합쳐 이만큼 보고
const MIN_ARTICLES = 5;   // 이만큼의 기사가 읽혔을 때부터 '많이 본 뉴스'

/* 조회수 [{ article_id, views }] → { title, list }. 모자란 자리는 추천 기사로 채움 */
export function rankArticles(rows, articles, count = 8) {
  const find = id => articles.find(a => a.id === id);
  const read = rows.filter(r => r.views > 0 && find(r.article_id)).sort((a, b) => b.views - a.views);
  const ready = read.length >= MIN_ARTICLES && read.reduce((n, r) => n + Number(r.views), 0) >= MIN_VIEWS;
  const list = [...(ready ? read.map(r => find(r.article_id)) : []), ...RECOMMENDED.map(find).filter(Boolean), ...articles];
  return { title: ready ? '많이 본 뉴스' : '추천 뉴스', list: [...new Set(list)].slice(0, count) };
}
