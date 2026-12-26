/* ===== 접수 상태 계산 (한국 날짜 기준, 순수 함수 — tests/news.test.mjs에서 검증) ===== */
export function kstToday(now = new Date()) {
  return new Date(now.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}
const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
const dday = n => (n === 0 ? 'D-DAY' : `D-${n}`);

/* start·end: 'YYYY-MM-DD' → { state, label } / 날짜가 없으면 null */
export function applyState(row, today = kstToday()) {
  if (!row.start || !row.end) return null;
  if (today < row.start) return { state: 'soon', label: `접수 시작 ${dday(days(today, row.start))}` };
  if (today <= row.end) return { state: 'open', label: `접수 중 · 마감 ${dday(days(today, row.end))}` };
  return { state: 'closed', label: '접수 마감' };
}

/* 아직 마감되지 않은 확정 일정을 마감이 빠른 순으로 */
export function upcoming(rows, today = kstToday()) {
  return rows.filter(r => r.end && r.start && r.end >= today).sort((a, b) => a.end.localeCompare(b.end));
}
