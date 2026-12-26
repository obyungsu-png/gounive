import { openPage, navigate } from './router.js';
import { articles, hashOf } from './articles.js';
import { faqs, showFaq } from './faq.js';
import { openProgram } from './program.js';
import { openDocsGuide, openGuideModal } from './modals.js';
import { showUniversity } from './univ-info.js';
import admissions from '../data/teukrye-admissions.json';
import { renderAdmTable, admRows } from './teukrye-adm.js';

/* ===== 사이트 통합검색 (페이지 · 대학 · 특례전형 · 용어) ===== */
const SEARCH_PAGES = [
  ...articles.map(a => ({ title: a.title, desc: `입시뉴스 · ${a.cat}`, keys: `뉴스 ${a.cat} ${a.univ} ${a.lead}`, run: () => navigate(hashOf(a)) })),
  { title: '2028학년도 미리보기', desc: '대학별 2028 전형방법·필답고사 대학·일정', keys: '2028 시행계획 변경 달라지는 필답고사 지필 세종대 숙명여대 홍익대 아주대 인하대 한국항공대', run: () => openPage('planOverlay') },
  { title: '입시뉴스', desc: '재외국민 입시 최신 기사', keys: '뉴스 소식 기사 입시뉴스 경쟁률 칼럼', run: () => openPage('newsOverlay') },
  { title: '2027년 9월 입학', desc: '12년 특례·외국고전형 접수 일정', keys: '9월 가을 후기 입학 일정 원서접수 12년 KAIST 카이스트 항공대 경동대 안양대 경일대 연세대 미래 원주 포스텍 POSTECH TOPIK 어학 비교 지역별', run: () => openPage('sepOverlay') },
  { title: '해외고 전형', desc: '해외고 졸업생의 수시·전용 전형 비교', keys: '해외고 외국고 국외고 해외고전형 외국고전형 국제형 조기유학 유학생 수시 학생부종합 학종 논술 재외한국학교 한국국제학교 한국학교 졸업 전학 귀국 대체서식 대체 서식 활동보고서 비교과활동 확인서 글자수 수능최저 6회 연세대 국제형 KAIST UNIST POSTECH 과기원 국제학교 GED', run: () => openPage('ohsOverlay') },
  { title: '시험 준비', desc: 'SAT·TOEFL·AP·HSK 쓰임과 연습 사이트', keys: '시험 준비 SAT TOEFL 토플 AP IB A-level HSK 모의고사 연습 AllMyExam', run: () => openPage('studyOverlay') },
  { title: '재외국민 제도안내', desc: '3년·12년 특례 지원자격 비교', keys: '특례 자격 3년 12년 3특 12특 체류 부모 정원외 제도 지원자격 FAQ', run: () => openPage('systemOverlay') },
  { title: '해외체류기간 계산기', desc: '학생 3/4·부모 2/3 자동 판정', keys: '체류 체류기간 체류일수 계산 계산기 3/4 2/3 출입국 부모 해외체류', run: () => openPage('stayOverlay') },
  { title: '특례전형정보', desc: '대학별 특례 전형방법 비교', keys: '전형 전형정보 필답 면접 서류 경쟁률 모집단위', run: () => openPage('admOverlay') },
  { title: '특례 준비 로드맵', desc: '학년별 준비 단계', keys: '준비 로드맵 학년 G9 G10 G11 G12 귀국 전략 프로그램', run: () => openProgram(0) },
  { title: '전형요소별 준비', desc: '필답고사·면접·서류', keys: '필답고사 필답 면접 서류 자기소개서 SAT IB AP TOPIK 한국어', run: () => openProgram(1) },
  { title: '특례 일정', desc: '모집요강·원서접수 흐름', keys: '일정 원서접수 모집요강 발표 합격 등록 전형일정', run: () => openProgram(2) },
  { title: '준비 체크리스트', desc: '10개 항목 점검', keys: '체크리스트 점검 준비물', run: () => openProgram(3) },
  { title: '특례 용어사전', desc: '아포스티유·영사확인 등', keys: '용어 용어사전 아포스티유 영사확인 번역공증 정원외 자격심사 외국인전형', run: () => openProgram(4) },
  { title: '해외학교 성적 입력', desc: 'GPA·IB·백분율 평균 계산', keys: '성적 GPA 학점 IB 백분율 계산 환산 해외성적 SAT TOEFL', run: () => openPage('gradeOverlay') },
  { title: '재외국민 대학별성적분석', desc: '특례 운영 대학과 모집인원', keys: '성적분석 대학별 모집인원 운영 대학', run: () => openPage('univGradeOverlay') },
  { title: '재외국민 대입정보자료실', desc: '모집요강·자료집', keys: '자료실 자료 모집요강 시행계획 설명회 다운로드', run: () => openPage('dataOverlay') },
  { title: '입시상담', desc: '자주 묻는 질문 · 질문하기', keys: '상담 질문 문의 FAQ 자주 묻는 질문 위챗 wechat weixin 상담 신청', run: () => openPage('consultOverlay') },
  { title: '재외교육기관', desc: '한국학교·한국교육원', keys: '한국학교 한국교육원 재외교육기관 OKEP 교육원 국가', run: () => openPage('instOverlay') },
  { title: '귀국학생 편입학', desc: '학력인정·편입학 절차', keys: '귀국 편입 편입학 학력인정 학년 결정 재취학', run: () => openPage('returnOverlay') },
  { title: '서류준비 가이드', desc: '필수서류·인증·번역', keys: '서류 아포스티유 번역 출입국 재직증명 가족관계', run: () => openDocsGuide() },
  { title: '자격요건 입력 가이드', desc: '해외체류기간 입력 방법', keys: '자격요건 입력 체류기간 가이드', run: () => openGuideModal() },
  { title: 'English Guide', desc: '영어 안내 페이지', keys: 'english en 영어 guide overseas special admission', run: () => openPage('enOverlay') },
  { title: '대학별 특례 정보', desc: '대학마다 3년·12년 특례 비교', keys: '대학 대학정보 대학교 입학처 대학별', run: () => openPage('univOverlay') },
  { title: '개인정보처리방침', desc: '운영 정책', keys: '개인정보 처리방침 약관 이용약관 탈퇴 회원탈퇴 이메일 무단수집', run: () => openPage('policyOverlay', 0) },
  { title: '회원 탈퇴', desc: '계정과 기록 삭제', keys: '탈퇴 회원탈퇴 계정 삭제', run: () => openPage('loginOverlay', 'withdraw') },
  ...faqs.map(x => ({ title: x.q, desc: `자주 묻는 질문 · ${x.cat}`, keys: '', run: () => showFaq(x.q) }))
];

function buildSearchResults(q) {
  const results = [];
  SEARCH_PAGES.forEach(p => {
    if (p.title.includes(q) || p.keys.toLowerCase().includes(q.toLowerCase())) results.push({ type: '메뉴', title: p.title, desc: p.desc, run: p.run });
  });
  const seen = new Set();
  admRows.forEach(d => {
    if ((d.univ.includes(q) || d.name.includes(q)) && !seen.has(d.univ + d.type)) {
      seen.add(d.univ + d.type);
      results.push({ type: '특례전형', title: d.univ, desc: `${d.type} 특례 · ${d.method.split(' (')[0]}`, run: () => { openPage('admOverlay', d.type === '12년' ? 1 : 0); document.getElementById('admKeyword').value = d.univ.replace(/\(.*\)/, ''); renderAdmTable(); } });
    }
  });
  admissions.univs.filter(u => u.univ.includes(q)).slice(0, 5).forEach(u => {
    results.push({ type: '대학', title: u.univ, desc: '3년·12년 특례 한눈에', run: () => showUniversity(u.univ.replace(/\(.*\)/, '')) });
  });
  return results.slice(0, 10);
}

let searchResults = [];
let searchActive = -1;

function renderSearchDropdown() {
  const box = document.getElementById('searchDropdown');
  const q = document.getElementById('siteSearch').value.trim();
  if (!q) { box.classList.remove('open'); return; }
  searchResults = buildSearchResults(q);
  searchActive = searchResults.length ? 0 : -1;
  box.innerHTML = searchResults.length
    ? searchResults.map((r, i) => `<button type="button" class="search-result${i === searchActive ? ' active' : ''}" data-js data-i="${i}"><span class="search-type">${r.type}</span><b>${r.title}</b><small>${r.desc}</small></button>`).join('')
    : `<div class="search-empty">'${q.replace(/[<>&"]/g, '')}'에 대한 검색 결과가 없어요.</div>`;
  box.classList.add('open');
}

function runSearchResult(i) {
  const r = searchResults[i];
  if (!r) return;
  document.getElementById('searchDropdown').classList.remove('open');
  document.getElementById('siteSearch').blur();
  r.run();
}

(function initSearch() {
  const input = document.getElementById('siteSearch');
  const box = document.getElementById('searchDropdown');
  input.addEventListener('input', renderSearchDropdown);
  input.addEventListener('focus', renderSearchDropdown);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); runSearchResult(Math.max(searchActive, 0)); }
    else if (e.key === 'Escape') { box.classList.remove('open'); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!searchResults.length) return;
      searchActive = (searchActive + (e.key === 'ArrowDown' ? 1 : -1) + searchResults.length) % searchResults.length;
      box.querySelectorAll('.search-result').forEach((b, i) => b.classList.toggle('active', i === searchActive));
    }
  });
  document.getElementById('searchBtn').addEventListener('click', () => { renderSearchDropdown(); runSearchResult(Math.max(searchActive, 0)); });
  box.addEventListener('mousedown', e => {
    const btn = e.target.closest('.search-result');
    if (btn) { e.preventDefault(); runSearchResult(Number(btn.dataset.i)); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.search-box')) box.classList.remove('open'); });
})();
