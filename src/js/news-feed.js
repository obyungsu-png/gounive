/* ===== 입시뉴스 가져오기 (재외국민교육정보 eduinfo.co.kr의 공개 기사 목록) =====
   제목·날짜·짧은 소개·대표 이미지만 쓰고, 본문은 원문 링크로 연결한다. */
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

const own = url => (typeof url === 'string' && url.startsWith(`${NEWS_SITE}/`) ? url : '');

/* WordPress 응답 1건 → 화면에 쓸 값 (다른 사이트 주소가 섞이면 버림) */
export function toArticle(p) {
  const link = own(p && p.link);
  const title = plainText(p && p.title && p.title.rendered);
  if (!link || !title) return null;
  const media = p._embedded && p._embedded['wp:featuredmedia'] && p._embedded['wp:featuredmedia'][0];
  const sizes = (media && media.media_details && media.media_details.sizes) || {};
  const pick = (...names) => own(names.map(n => sizes[n] && sizes[n].source_url).find(Boolean) || (media && media.source_url));
  return { title, link, date: String(p.date || '').slice(0, 10), excerpt: cleanExcerpt(p.excerpt && p.excerpt.rendered), thumb: pick('medium', 'large'), image: pick('medium_large', 'large') };
}

export async function fetchNews({ cat = 0, page = 1, search = '', perPage = 12 } = {}) {
  const q = new URLSearchParams({ per_page: perPage, page, _embed: 'wp:featuredmedia', _fields: 'date,link,title,excerpt,_links,_embedded' });
  if (NEWS_CATS[cat] && NEWS_CATS[cat].ids) q.set('categories', NEWS_CATS[cat].ids);
  if (search) { q.set('search', search); q.set('orderby', 'relevance'); }
  const key = `news:${q}`;
  try {
    const c = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (c && Date.now() - c.at < CACHE_MS) return c.data;
  } catch (e) { /* 저장소를 못 쓰면 바로 요청 */ }
  const res = await fetch(`${API}?${q}`, { credentials: 'omit', signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`뉴스 응답 오류 (${res.status})`);
  const data = { items: (await res.json()).map(toArticle).filter(Boolean), pages: Number(res.headers.get('X-WP-TotalPages')) || 1 };
  try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch (e) { /* 무시 */ }
  return data;
}
