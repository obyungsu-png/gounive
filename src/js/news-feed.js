/* ===== 입시뉴스 도구: 분류 · 쪽 나누기 · 많이 본 순위 =====
   기사는 모두 src/data/news-articles.json에 있는 우리 글이다. (articles.js)
   순위만 재외국민교육정보(eduinfo.co.kr)의 '많이 본 기사'를 참고해 같은 주제의 우리 기사로 바꿔 보여 준다. */
export const NEWS_CATS = ['전체', '9월 입학', '해외고', '3년 특례', '경쟁률', '2028 변화', '준비·서류', '해외대'];
export const PER_PAGE = 8;

export const isNewsUrl = url => typeof url === 'string' && url.startsWith('https://eduinfo.co.kr/');

/* 쪽 번호 줄: 7쪽까지는 모두, 그보다 많으면 지금 쪽 주변만 (0은 '…') */
export function pageNumbers(page, pages) {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const keep = [...new Set([1, page - 1, page, page + 1, pages])].filter(n => n >= 1 && n <= pages).sort((a, b) => a - b);
  return keep.flatMap((n, i) => (i && n - keep[i - 1] > 1 ? [0, n] : [n]));
}

/* 바깥 순위(주소 목록)를 우리 기사 순서로 바꾸고, 모자라면 목록 순서대로 채움 */
export function rankOwn(links, articles, count = 8) {
  const picked = links.map(link => articles.find(a => (a.news || '').split('\n').includes(link))).filter(Boolean);
  return [...new Set([...picked, ...articles])].slice(0, count);
}

const KEY = 'news3:popular';
const CACHE_MS = 10 * 60 * 1000;

/* 순위에 있는 주소들 (우리 서버의 /api/popular, 10분 저장) */
export async function fetchPopularLinks() {
  try {
    const c = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (c && Date.now() - c.at < CACHE_MS) return c.data;
  } catch (e) { /* 저장소를 못 쓰면 바로 요청 */ }
  const res = await fetch('/api/popular', { signal: AbortSignal.timeout(12000) });
  const body = res.ok ? await res.json() : null;
  const data = ((body && body.items) || []).map(a => a && a.link).filter(isNewsUrl);
  if (!data.length) throw new Error('순위 없음');
  try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data })); } catch (e) { /* 무시 */ }
  return data;
}
