/* ===== 많이 본 뉴스 =====
   재외국민교육정보(eduinfo.co.kr) 첫 화면의 '많이 본 기사' 순위에서 제목·주소만 읽는다.
   (공개 API에는 순위가 없고, 첫 화면은 브라우저에서 바로 읽을 수 없어 서버가 대신 읽음) */
const SITE = 'https://eduinfo.co.kr/';
const decode = s => s.replace(/<[^>]*>/g, '')
  .replace(/&#(\d+);/g, (m, d) => (Number(d) <= 0x10ffff ? String.fromCodePoint(Number(d)) : ''))
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();

export function parsePopular(html) {
  const box = /<section[^>]*side-popular[\s\S]*?<\/section>/.exec(html);
  if (!box) return [];
  return [...box[0].matchAll(/<li[^>]*>\s*<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
    .map(m => ({ title: decode(m[2]), link: m[1] }))
    .filter(a => a.title && a.link.startsWith(SITE))
    .slice(0, 8);
}

export async function fetchPopular(fetchImpl = fetch) {
  const res = await fetchImpl(SITE, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; gounive/1.0; +https://gounive.vercel.app)' }, signal: AbortSignal.timeout(9000) });
  if (!res.ok) throw new Error(`접속 실패 (${res.status})`);
  const items = parsePopular(await res.text());
  if (!items.length) throw new Error('순위를 찾지 못했습니다.');
  return items;
}
