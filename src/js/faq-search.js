/* ===== 자주 묻는 질문 찾기 (화면과 테스트에서 함께 사용) ===== */
const words = text => [...new Set(String(text).toLowerCase().split(/[^0-9a-z가-힣]+/).filter(w => w.length > 1))];

/* 질문과 비슷한 순서로 돌려준다. 조사가 붙은 말('특례는')도 찾도록 끝 글자를 뺀 말도 견준다 */
export function findFaqs(items, text, max = 3) {
  const list = words(text);
  if (!list.length) return [];
  return items.map(item => {
    const q = item.q.toLowerCase();
    const a = item.a.toLowerCase();
    const score = list.reduce((sum, w) => {
      const stem = w.length > 2 ? w.slice(0, -1) : w;
      return sum + (q.includes(w) ? 3 : q.includes(stem) ? 2 : a.includes(w) ? 1 : 0);
    }, 0);
    return { item, score };
  }).filter(x => x.score > 1).sort((x, y) => y.score - x.score).slice(0, max).map(x => x.item);
}
