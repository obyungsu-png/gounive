# 사이트 자료 업데이트 안내

이 사이트의 내용은 아래 공식 자료로 만들었습니다. 새로 고칠 때도 같은 곳을 확인하세요.
CMS의 '참조 사이트 업데이트' 버튼은 `cms/sources.json`과 데이터 파일 안의 요강 주소를 확인합니다. 새 출처를 쓰면 이 문서와 `cms/sources.json`에 함께 적어 주세요.

마지막 업데이트: 2026-12-26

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

지금 쓰는 요강 파일의 정확한 주소는 각 데이터 파일의 `url`에 있습니다.

## 3. 참고 자료 (공식 아님)

- 재외국민교육정보 https://eduinfo.co.kr : 입시뉴스가 자동으로 가져오는 곳. 기사로 알게 된 날짜는 대학 요강으로 다시 확인합니다. 본문은 복사하지 않습니다.
- 니캉샘 컨설팅 https://nikangs.com (일정 캘린더·계산기) : 화면 구성 참고용. 내용은 복사하지 않습니다.

## 4. 언제 무엇을 확인하나

| 때 | 할 일 |
|---|---|
| 1~3월 | 대학별 9월 입학 요강 발표 → `september-admissions.json`에서 `작년 일정`을 `2027 확정`으로 바꾸고 `start`·`end`와 주소 입력 |
| 5월 말~6월 | 새 학년도 3월 입학 요강 발표 → `teukrye-admissions.json`, `library.json` |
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

## 6. 아직 확인하지 못한 것

- 성균관대·중앙대·경희대의 2026/2027년 9월 입학 정보: 요강 원문을 못 찾아 기사 기준
- 서울시립대·아주대·인하대의 2028 모집인원

## 7. 기록

- 2026-12-26: 2027년 9월 입학, 2028 시행계획, 서강대 2027 접수 일정, 입시뉴스·많이 본 뉴스 추가. 자료실 링크가 모두 열리는 것을 확인.
- 2026-10-07: 2027학년도 대학별 특례전형 표 작성.
