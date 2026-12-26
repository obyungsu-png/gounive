/* ===== 학생부 대체 서식: 글자 수 세기 · 쓰면 안 되는 말 찾기 ===== */
const BANNED = [
  ['공인어학성적', /TOEFL|TOEIC|TEPS|IELTS|HSK|JLPT|JPT|DELF|DALF|DELE|TORFL|토플|토익|텝스|아이엘츠/gi],
  ['교외 대회·수상', /올림피아드|경시대회|표창장|감사장|공로상|수상|입상|[금은동]메달|\b(?:KMO|IMO|AMC|AIME)\b/gi],
  ['논문·출간·특허', /논문|학회지|학술지|출간|출판|특허|실용신안/g],
  ['부모·친척 직업', /아버지|어머니|아빠|엄마|부모님/g],
  ['특정 대학 이름', /[가-힣A-Za-z]+대학교|\bUniversity\b/gi],
  ['자격증·장학금', /자격증|장학금|장학생/g]
];

/* 글자 수는 띄어쓰기를 넣고 줄바꿈은 뺀다 */
export function checkActivity(text, limit) {
  const count = [...String(text).replace(/\r?\n/g, '')].length;
  const found = BANNED.map(([label, re]) => ({ label, words: [...new Set(String(text).match(re) || [])] })).filter(x => x.words.length);
  return { count, over: Math.max(0, count - limit), found };
}
