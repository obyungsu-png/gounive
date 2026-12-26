/* ===== 기사 조회수 — 기사별 횟수만 서버(Supabase)에 저장. 이용자 정보는 보내지 않는다 ===== */
import { APP_CONFIG as cfg } from './config.js';

const on = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
const rpc = (name, body) => fetch(`${cfg.SUPABASE_URL}/rest/v1/rpc/${name}`, {
  method: 'POST',
  headers: { apikey: cfg.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
  signal: AbortSignal.timeout(10000)
});

/* 같은 창에서 같은 기사를 여러 번 열어도 한 번만 센다 */
export function countView(id) {
  if (!on) return;
  try {
    if (sessionStorage.getItem(`viewed:${id}`)) return;
    sessionStorage.setItem(`viewed:${id}`, '1');
  } catch (e) { /* 저장소를 못 쓰면 그대로 셈 */ }
  rpc('count_article_view', { p_id: id }).catch(() => { /* 못 세도 기사는 그대로 보임 */ });
}

/* 최근 30일 조회수 [{ article_id, views }] */
export async function fetchViews() {
  if (!on) return [];
  const res = await rpc('popular_articles', {});
  if (!res.ok) throw new Error(`조회수를 읽지 못함 (${res.status})`);
  return res.json();
}
