# 사이트 자료 업데이트 안내

이 사이트의 내용은 아래 공식 자료로 만들었습니다. 새로 고칠 때도 같은 곳을 확인하세요.
CMS의 '참조 사이트 업데이트' 버튼은 `cms/sources.json`과 데이터 파일 안의 요강 주소를 확인합니다. 새 출처를 쓰면 이 문서와 `cms/sources.json`에 함께 적어 주세요.

마지막 업데이트: 2027-01-01

## 1. 공식 기관 (가장 먼저 확인)

| 기관 | 무엇을 보나 | 주소 | 고칠 파일 |
|---|---|---|---|
| 재외교육기관포털(교육부 OKEP) | 대학별 재외국민 모집요강 게시판. 요강 링크 모음, 시행계획 주요사항이 맨 위에 올라옴 | https://okep.moe.go.kr/board/list.do?board_manager_seq=16&menu_seq=22 | `library`, `teukrye-admissions`, `plan-2028` |
| 〃 | 2028학년도 시행계획 주요사항 (PDF, 전국 대학 전형방법) | https://okep.moe.go.kr/board/view.do?board_manager_seq=16&board_seq=42261&menu_seq=22 | `plan-2028` |
| 〃 | 공지·소식 | https://okep.moe.go.kr/root/index.do | `home` |
| 〃 | 한국학교 현황 / 검색 | https://okep.moe.go.kr/html/page.do?htmlId=17&menu_seq=60 · https://okep.moe.go.kr/koschl/orgInfo/orgSearch/search.do | `institutions` |
| 〃 | 한국교육원 검색 | https://okep.moe.go.kr/koacad/orgInfo/orgSearch/search.do | `institutions` |
| 한국대학교육협의회 | 대학입학전형기본사항(지원자격·공통 일정), 보도자료 | https://www.kcue.or.kr/news/sub02/sub01.php | `teukrye-admissions`(common), `prepare.html`, `eligibility.html`, `en.html` |
| 대입정보포털 어디가 | 대입 상담·정보 | https://www.adiga.kr | - |
| 재외동포청 | 재외국민 등록·아포스티유 | https://www.oka.go.kr/ | `library`, 서류 안내 |

## 2. 대학 입학처 (모집요강 원문)

| 대학 | 재외국민 요강·입학처 |
|---|---|
| 서울대 | https://admission.snu.ac.kr (글로벌 공지사항) |
| 연세대 | https://admission.yonsei.ac.kr/seoul/admission/html/abroad/guide.asp · 시행계획 https://www2.yonsei.ac.kr/entrance/plan/2028_plan.pdf |
| 고려대 | https://oku.korea.ac.kr |
| 성균관대 | https://admission.skku.edu/admission/html/abroad/guide.html |
| 한양대 | https://go.hanyang.ac.kr/web/mojib/mojib.do?m_type=JEOEGUK&m_year=202703 (`m_year`를 입학 연월로 바꿈) |
| 한양대 ERICA | https://goerica.hanyang.ac.kr/admission/html/rolling/guide.asp |
| 서강대 | https://admission.sogang.ac.kr (요강 PDF는 첫 화면을 먼저 연 뒤 받아야 열릴 때가 있음) |
| 중앙대 | https://admission.cau.ac.kr |
| 경희대 | https://iphak.khu.ac.kr |
| 한국외대 | https://adms.hufs.ac.kr/cms/FrCon/index.do?MENU_ID=280 |
| 이화여대 | https://admission.ewha.ac.kr/admission/html/abroad/guide.asp |
| 서울시립대 | https://admission.uos.ac.kr |
| 한국항공대 | https://ibhak.kau.ac.kr |
| KAIST | https://admission.kaist.ac.kr (외국고전형) |
| 연세대 미래캠퍼스 | https://admission.yonsei.ac.kr/mirae (9월 입학은 3월 하순에 요강, 4~5월 접수) |
| 안양대·경일대·경동대 | OKEP 게시판에 9월(후기) 요강을 올림 (1번의 첫 번째 주소) |
| POSTECH | https://adm-iu.postech.ac.kr (2027년 가을 요강은 1월 공개 예정) |
| 건국·국민·숭실·세종·숙명·홍익·아주·인하·단국·가천대 | OKEP 게시판의 2027 요강 (주소는 teukrye-admissions.json) |

지금 쓰는 요강 파일의 정확한 주소는 각 데이터 파일의 `url`에 있습니다.

시험 기관: SAT 해외 일정 https://international.collegeboard.org · SAT 안내서 https://satsuite.collegeboard.org · TOEFL 점수·구성 https://www.ets.org/toefl/institutions/ibt/score-scale-update.html

## 3. 참고 자료 (공식 아님)

- 재외국민교육정보 https://eduinfo.co.kr : 새 소식과 원문 주소를 찾는 곳. 날짜와 숫자는 대학 원문으로 다시 확인하고, 본문은 복사하지 않습니다.
- 재외국민교육정보 '국내대 입시' 목록 https://eduinfo.co.kr/category/%EA%B5%AD%EB%82%B4%EB%8C%80-%EC%9E%85%EC%8B%9C : **정기 확인 대상.** 여기 올라오는 2027학년도 입시 글은 모두 원문을 찾아 우리 기사로 만듭니다(6번).
- 니캉샘 컨설팅 https://nikangs.com (일정 캘린더·계산기) : 화면 구성 참고용. 내용은 복사하지 않습니다.

## 4. 언제 무엇을 확인하나

| 때 | 할 일 |
|---|---|
| 1~3월 | 대학별 9월 입학 요강 발표 → `september-admissions.json`에서 `작년 일정`을 `2027 확정`으로 바꾸고 `start`·`end`와 주소 입력 |
| 5월 말~6월 | 새 학년도 3월 입학 요강 발표 → `teukrye-admissions.json`, `library.json` |
| 6~8월 | 새 학년도 **수시** 요강 발표 → `overseas-high.json` (해외고 전형 화면). 8~9월에 고친 판이 다시 올라오니 접수 전에 한 번 더 확인 |
| 7월 | 원서접수 전 일정·주소 최종 확인 |
| 9~10월 | 요강 수정 공지, 9월 원서접수 대학 확인 |
| 12월 | OKEP에 다음 학년도 시행계획 주요사항 게시 → `plan-2028.json`을 다음 학년도용으로 |

## 5. 업데이트 순서

1. 1번과 2번의 주소에서 새 글·새 파일이 있는지 봅니다.
2. 원문 PDF에서 날짜와 비율을 확인합니다. 확인하지 못한 값은 비워 두거나 `작년 일정`으로 표시합니다.
3. 데이터 파일(`src/data/*.json`)과 `updated` 날짜를 고칩니다. `updated`는 표 전체를 다시 확인했을 때만 바꿉니다.
4. `npm test`와 `npm run build`를 통과한 뒤 한 번에 푸시합니다.
5. 이 문서의 '마지막 업데이트'와 아래 기록을 고칩니다.

시행계획 PDF의 표는 글자만 뽑으면 열이 밀립니다. 숫자의 가로 위치로 필답·면접·서류 열을 구분해야 합니다(pdfjs-dist의 좌표 사용).
대학 경계도 헷갈리기 쉽습니다. 대학 이름은 자기 칸의 세로 가운데에 있으니, 바로 아래 줄이 다음 대학의 것인지 학과 이름으로 확인하세요.

## 6. 입시뉴스 기사 (`src/data/news-articles.json`)

모든 뉴스는 우리 기사이고 사이트 안에서 열립니다. 바깥 뉴스 사이트로 보내지 않습니다. 새 기사는 자동으로 생기지 않으니 아래 순서로 씁니다.

1. eduinfo.co.kr 새 글의 '출처 및 자료 확인'에서 대학 원문 주소와 쪽수를 찾습니다. 기사 문장은 옮기지 않습니다.
2. 원문을 직접 읽고 날짜·비율·자격을 확인해 우리 문장으로 씁니다. `sources`에 주소와 확인한 쪽수를 적습니다.
3. 구성: 핵심 요약(`facts`) → 질문형 소제목(`sections`: 설명 `body`, 표 `table`, 목록 `text`) → 마지막 점검(`kind: "check"`) → 출처. 함께 읽을 기사는 자동으로 나옵니다.
4. 표는 한 줄이 한 행이고 칸은 `|`로 나눕니다. 첫 줄은 제목입니다. `refs`에는 근거가 된 출처의 순서를 적습니다(예: `1,2`).
5. `thumb`는 오른쪽 네모 카드 문구입니다(`큰 글씨|작은 글씨`). 대학 색은 `src/js/articles.js`의 `UNIV_COLORS`에 있습니다. 대학 엠블럼은 허락 없이 쓰지 않습니다.
6. 목록 순서는 파일에 적힌 순서입니다. 새 기사는 맨 위에 넣습니다.
7. 새 요강이 나오기 전이면 `status`를 `작년 요강 기준`으로 두고 `note`를 꼭 씁니다.
8. `news`에는 같은 주제의 eduinfo 기사 주소를 한 줄에 하나씩 적습니다. 9월 입학 화면에서 우리 기사로 연결할 때 씁니다.

### 국내대 입시 목록과 맞춰 보기

1. 위 목록 1~3쪽을 열어 글 주소를 모으고, `news-articles.json`의 `news`에 없는 주소를 찾습니다.
2. 2027학년도 입시 글이면 대학 요강 원문을 받아 기사를 새로 쓰거나 기존 기사를 고치고, `news`에 주소를 넣습니다. 같은 주소를 두 기사에 넣지 않습니다.
3. 이미 있는 기사도 새 요강이 나오면 날짜·서류 발급일·시험 성적 마감을 새 값으로 바꾸고 `status`를 `2027 확정`으로 고칩니다.
4. 9월 입학 기사에는 지원 가능 여부, 모집 학과, 제출서류 표, 시험 성적, 아포스티유 시점, 평가 방법을 모두 넣습니다.
5. 대학 마감이 바뀌면 `docs-12y`, `sat-2027`, `toefl-2026-change`, `fall-compare`, `march-pass-september`의 비교표도 함께 고칩니다.

2026-12-26 확인: 목록 1~6쪽의 2027학년도 입시 글은 모두 기사로 있습니다. 넣지 않은 글은 국제학교 과목 안내(23250~23252), IB 분석(23241), 생기부 요령(23238), 수학 전략(23296), 2026학년도 9월 글(23242)입니다.

경쟁률: 3년 특례는 `모집인원 대비 지원자`로 계산합니다. 한양대 공식 화면은 최대모집 가능인원으로 나누므로 그대로 쓰면 안 됩니다. 한양대 ERICA 2026학년도 화면은 모집인원과 경쟁률이 서로 맞지 않습니다.
경쟁률 화면 주소는 기사 `sources`에 대학별·연도별로 모두 있습니다.

원문 받는 법: 서강대·중앙대는 입학처 화면을 먼저 연 뒤(쿠키) 받아야 하고, 중앙대는 모집요강 목록에 있는 전체 주소(`ofn` 포함)를 써야 합니다.
9월 요강 목록: 성균관대 https://grad.skku.edu · 중앙대 https://admission.cau.ac.kr/submenu.do?menuurl=L5lxuxmUEDkgWVTIHizLwQ%3D%3D · 경희대 https://iphak.khu.ac.kr (공지사항)

### 해외고 전형 (`src/data/overseas-high.json`, 화면 `#/overseas-high`)

대학 20곳의 **수시 모집요강**이 출처입니다. 요강 앞쪽 '전형별 지원자격' 표에서 "외국고·국외고·해외고·외국 소재 고등학교" 칸의 O/X를 보고 `open`·`closed`에 적습니다. 쪽 번호는 `source`에 남깁니다.
값이 바뀌면 기사 `yonsei-overseas-high`, `overseas-high-susi`, `overseas-high-science`, `overseas-high-routes`, `record-substitute`도 함께 고칩니다.
비교표는 `rows`의 `free`(수능최저 없는 전형)와 `need`(있는 전형), 졸업한 학교별 표는 `grads`, 재외한국학교 규정은 `korean`입니다.
대체 서식 기준은 같은 파일의 `forms`에 있고, 기사 `record-substitute`의 첫 표와 내용이 같아야 합니다. 쓸 수 없는 말을 찾는 목록은 `src/js/record-form.js`입니다.
요강이 그림으로만 된 곳: 서강대, GIST, DGIST. 서강대는 글자를 뽑을 수 있는 같은 요강의 사본으로 읽었으므로 새 요강에서는 화면으로 대조하세요.

#### 입학 결과 (`overseas-high.json`의 `results`)

매년 6월 말 대학알리미(academyinfo.go.kr) → 대학 검색 → 공시정보 → 학생 → `신입생의 출신 고등학교 유형별 현황`에서 '외국 고등학교' 칸을 전형별로 옮깁니다. `susi`(정원내 수시), `jeongsi`(수능위주), `special`(재외국민·외국인)의 합이 `total`과 같아야 합니다. 화면과 질문 답변의 합계 문장도 함께 고칩니다. KAIST 경쟁률은 입학처 `전형별 경쟁률`에 있습니다. 고려대 전형별 표는 2026-12-26에 열리지 않았습니다.

### 자주 묻는 질문 (`src/data/faq.json`, 화면 `#/consult/faq`)

답은 이미 확인한 기사와 데이터에서만 씁니다. 해외고 질문 일부는 `overseas-high.json`의 `faqs`에서 자동으로 합쳐지니 같은 질문을 두 번 넣지 않습니다. 기사 내용이 바뀌면 연결된 답도 함께 고칩니다.
방문자가 같은 것을 자주 물으면 이름과 개인 사정을 빼고 여기에 옮깁니다.

## 7. 아직 확인하지 못한 것

- 해외고 전형: GIST·DGIST·KENTECH의 해외고 지원자격(요강이 그림이거나 받지 못함), 서강대·동국대·국민대·POSTECH의 서류 마감, 서울시립대의 해외고 지원 불가 전형

- 경희대 2027년 9월 입학 요강: 아직 발표 전 (기사 내용은 3월 입학 요강 기준)
- 고려대·중앙대: 3월 합격자의 9월 지원 가능 여부를 요강에서 찾지 못함
- 국민대·이화여대·경희대 수시 대체서식의 활동 개수와 글자 수는 요강이 아니라 별도 서식에 있어 확인하지 못함
- 아주대·인하대의 2028 모집인원 (서울시립대는 인원 제한 없이 12년 특례만)
- 국민대 2026학년도 경쟁률
- 동국대 2027학년도 합격 발표일(요강 PDF의 날짜가 그림이라 글자로 뽑히지 않음), 한국항공대 3년 특례 전체 모집인원, 세종대 12년 특례 전형방법
- 9월에 12년 특례를 뽑는 49곳은 2028 시행계획 17~24쪽 기준. 2027년 목록은 OKEP에 따로 없음
- 경성대 9월 요강은 외국인 유학생 요강에 함께 있어 한국 국적 지원 가능 여부를 확인하지 못해 넣지 않음
- UNIST·DGIST는 한국 국적 대상 가을 전형을 확인하지 못했고, GIST 2027 가을 요강은 한국 국적자 지원 불가

## 8. 기록

- 2027-01-01: 정기 확인. 9월 입학 새 요강은 아직 없음(서울대·고려대·성균관대·한양대·서강대·중앙대·이화여대·경희대·연세대 미래·POSTECH). eduinfo 목록 1~3쪽에도 새 글 없음. 경희대·건국대 2027 수시 요강을 원문으로 읽어 해외고 전형에 추가(비교표 20곳, 대체 서식 15곳, 재외한국학교 규정 12곳). 경희대 요강의 지원자격 표는 O가 글자로 뽑히지 않아 화면으로 확인해야 함. 건국대 요강은 https://admission.konkuk.ac.kr/admission/37859/subview.do 에서 받음.
- 2026-12-26: 오른쪽 가이드 네 개를 현재 기준으로 다시 씀. 없는 기능(OCR·엑셀 업로드) 설명 삭제. 날짜가 지나면 `src/partials/modals/*-guide.html`의 기준일과 `prepare.html`의 '지금 할 일'을 고친다.
- 2026-12-26: 많이 본 뉴스를 우리 사이트의 최근 30일 조회수로 변경(`article_views` 표). 다른 사이트 순위를 읽던 `/api/popular`는 삭제.
- 2026-12-26: 시험 준비 화면(`#/study`) 추가. 내용은 `src/data/study-sites.json`, 영상과 표지는 `public/ads` (1280px, 3MB 안팎으로 줄여서 넣는다). 시험 날짜가 지나면 `points`를 고친다.
- 2026-12-26: 상담 신청하기를 위챗으로 연결 (ID·이름·QR은 `src/data/site.json`의 `wechat`, `wechatName`, `wechatQr`. QR을 새로 만들면 `public/wechat-qr.png`를 바꾼다). 회원 서버용 Supabase 프로젝트 `gounive`(서울, 무료)를 만들고 `schema.sql` 실행.
- 2026-12-26: 해외고 전형에 2026년 외국고 출신 입학 결과(대학알리미 공시, 17개 대학) 추가. 자주 묻는 질문에 해외고 서류와 합격 사례 추가.
- 2026-12-26: 입시상담 화면을 자주 묻는 질문(32개)·내 질문·공개 질문으로 다시 만듦. 제도안내의 질문도 같은 데이터를 씀.
- 2026-12-26: 해외고 전형 화면에 졸업한 학교별 표와 재외한국학교 규정(10곳) 추가, 비교표를 수능최저 유무로 나눔, 자주 묻는 질문 4개 추가.
- 2026-12-26: 해외고 전형 화면에 대체 서식 비교(13곳)와 글자 수·금지어 확인 칸 추가. 대체 서식 기사에 서울대·연세대·한국외대·동국대·UNIST 추가.
- 2026-12-26: '해외고 전형' 화면 추가(지원 길 4가지, 대학 18곳 비교, 서류·시기·질문). 해외고 기사 4건 추가(모두 53건), 입시뉴스에 '해외고' 분류 추가.
- 2026-12-26: 9월 입학 기사 10건에 자격·학과·서류·시험 성적·평가 내용을 요강 원문으로 보강. 12년 특례 서류, SAT 일정, TOEFL 새 점수, 수시 대체서식 기사 4건 추가(모두 49건). KAIST 기사에 겹쳐 있던 출처 정리.
- 2026-12-26: 9월 입학 화면에 할 일·비교표·지역별 49곳 추가, 5개 대학 일정 추가. 특례전형 표에 12개 대학 추가(모두 23개). 9월 입학 기사 5건 추가(모두 45건), 경희대 2028 서류평가 공지·세종대·숭실대 2027 일정 반영. 뉴스 카드를 옅은 바탕으로 바꿈.
- 2026-12-26: 입시뉴스를 모두 우리 기사 40건으로 바꿈(17개 대학 3년 특례 경쟁률, 2028 변화, 서류 준비 등). 2028 미리보기에 건국대·동국대·국민대·숭실대 추가.
- 2026-12-26: 요강 요약 기사 11건 작성. 성균관대·중앙대 2026년 9월 요강 원문으로 일정 확인.
- 2026-12-26: 2027년 9월 입학, 2028 시행계획, 서강대 2027 접수 일정, 입시뉴스·많이 본 뉴스 추가. 자료실 링크가 모두 열리는 것을 확인.
- 2026-10-07: 2027학년도 대학별 특례전형 표 작성.
