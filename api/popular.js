/* Vercel 서버 함수: GET /api/popular — 많이 본 뉴스 순위. 실제 처리는 server/popular.js
   30분 동안은 저장된 결과를 써서 eduinfo.co.kr에 부담을 주지 않는다. */
import { fetchPopular } from '../server/popular.js';

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const items = await fetchPopular();
    res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=86400');
    res.end(JSON.stringify({ ok: true, items }));
  } catch (e) {
    res.statusCode = 502;
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify({ ok: false, error: '많이 본 뉴스를 불러오지 못했습니다.' }));
  }
}
