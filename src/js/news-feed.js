/* ===== 입시뉴스 가져오기 (재외국민교육정보 eduinfo.co.kr의 공개 기사 목록) =====
   제목·날짜·분류·짧은 소개만 쓰고, 본문은 원문 링크로 연결한다. */
export const NEWS_SITE = 'https://eduinfo.co.kr';
const API = `${NEWS_SITE}/wp-json/wp/v2/posts`;
export const NEWS_CATS = [
  { label: '전체', ids: '' },
  { label: '국내대 입시', ids: '3,8,12,13' },
  { label: '해외대 입시', ids: '4,9' },
  { label: '입시칼럼', ids: '6' }
];
const CACHE_MS = 10 * 60 * 1000;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…' };
export function plainText(html) {
  return String(html || '').replace(/<[^>]*>/g, '')
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (m, d, h, n) => {
      if (n) return ENTITIES[n.toLowerCase()] ?? m;
      const code = d ? Number(d) : parseInt(h, 16);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/\s+/g, ' ').trim();
}

/* 소개글 앞의 기자명·확인일 줄을 빼고 '핵심 요약' 뒤부터 보여 줌 */
export function cleanExcerpt(html) {
  let t = plainText(html).replace(/\s*\[…\]\s*$/, '…');
  const i = t.indexOf('핵심 요약');
  if (i >= 0) t = t.slice(i + 5);
  return t.replace(/^재외국민교육정보\s*\|.*?(자료 확인 [\d.]+|기자|연구소)\s*/, '').trim();
}

export const isNewsUrl = url => typeof url === 'string' && url.startsWith(`${NEWS_SITE}/`);

/* 분류 번호 → 말머리 */
function catLabel(ids) {
  const has = list => list.some(n => (ids || []).includes(n));
  if (has([4, 9])) return '해외대';
  if (has([6])) return '칼럼';
  if (has([3, 8, 12, 13])) return '국내대';
  return '소식';
}

/* WordPress 응답 1건 → 화면에 쓸 값 (다른 사이트 주소가 섞이면 버림) */
export function toArticle(p) {
  const title = plainText(p && p.title && p.title.rendered);
  if (!p || !isNewsUrl(p.link) || !title) return null;
  return { title, link: p.link, date: String(p.date || '').slice(0, 10), cat: catLabel(p.categories), excerpt: cleanExcerpt(p.excerpt && p.excerpt.rendered) };
}

/* 같은 요청은 10분 동안 저장해 둔 결과를 씀 */
async function cached(key, load) {
  try {
    const c = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (c && Date.now() - c.at < CACHE_MS) return c.data;
  } catch (e) { /* 저장소를 못 쓰면 바로 요청 */ }
  const data = await load();
  try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch (e) { /* 무시 */ }
  return data;
}

export function fetchNews({ cat = 0, page = 1, search = '', perPage = 12 } = {}) {
  const q = new URLSearchParams({ per_page: perPage, page, _fields: 'date,link,title,excerpt,categories' });
  if (NEWS_CATS[cat] && NEWS_CATS[cat].ids) q.set('categories', NEWS_CATS[cat].ids);
  if (search) { q.set('search', search); q.set('orderby', 'relevance'); }
  return cached(`news2:${q}`, async () => {
    const res = await fetch(`${API}?${q}`, { credentials: 'omit', signal: AbortSignal.timeout(12000) });
    if (!res.ok) throw new Error(`뉴스 응답 오류 (${res.status})`);
    return { items: (await res.json()).map(toArticle).filter(Boolean), pages: Number(res.headers.get('X-WP-TotalPages')) || 1 };
  });
}

/* 많이 본 뉴스 순위 (우리 서버의 /api/popular) */
export function fetchPopularNews() {
  return cached('news2:popular', async () => {
    const res = await fetch('/api/popular', { signal: AbortSignal.timeout(12000) });
    const body = res.ok ? await res.json() : null;
    const items = ((body && body.items) || []).filter(a => a && a.title && isNewsUrl(a.link));
    if (!items.length) throw new Error('순위 없음');
    return items;
  });
}
