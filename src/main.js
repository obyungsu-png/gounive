/* ===== 앱 진입점 =====
   1) 스타일 로드 (순서 중요: responsive.css는 항상 마지막)
   2) 화면 모듈 로드 (각 모듈이 스스로 초기화하고 라우트를 등록)
   3) HTML의 onclick="…"에서 부르는 함수만 window에 노출
   4) 현재 주소의 화면 표시 */
import '@fontsource/noto-sans-kr/400.css';
import '@fontsource/noto-sans-kr/500.css';
import '@fontsource/noto-sans-kr/600.css';
import '@fontsource/noto-sans-kr/700.css';
import '@fontsource/noto-sans-kr/800.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './css/base.css';
import './css/info-pages.css';
import './css/admission-pages.css';
import './css/univ-grade.css';
import './css/ok-pages.css';
import './css/program.css';
import './css/overseas-grade.css';
import './css/login.css';
import './css/guide-modal.css';
import './css/novice-modal.css';
import './css/docs-modal.css';
import './css/ui.css';
import './css/stay-calc.css';
import './css/ai-tutor.css';
import './css/news.css';
import './css/utilities.css';
import './css/responsive.css';

import { openPage, showHome, startRouter } from './js/router.js';
import { toggleMenu, closeMenu, menuGo, openNotices, openMyArea, toggleNavTab } from './js/menu.js';
import { bannerGo, bannerNext, bannerPrev } from './js/banner.js';
import { openGuideModal, closeGuideModal, switchGuideTab, openNoviceGuide, closeNoviceGuide, openDocsGuide, closeDocsGuide } from './js/modals.js';
import { switchInstTab } from './js/ok-pages.js';
import { switchUnivGradeTab } from './js/univ-grade.js';
import { openProgram, switchProgramTab, resetChecklist } from './js/program.js';
import { resetOverseasGrades } from './js/overseas-grade.js';
import { setAdmType, renderAdmTable, resetAdmFilters } from './js/teukrye-adm.js';
import { loginUser, signupUser, requestPasswordReset, saveNewPassword, logoutUser, withdrawUser } from './js/auth.js';
import { switchPolicyTab } from './js/policy.js';
import './js/faq.js';
import { setConsultTab, openConsultForm, closeConsultForm, submitConsult } from './js/consult.js';
import { openWechat, closeWechat, copyWechat } from './js/wechat.js';
import './js/stay-calc.js';
import './js/univ-info.js';
import './js/cms-entry.js';
import './js/library.js';
import './js/articles.js';
import './js/news.js';
import './js/september.js';
import './js/overseas-high.js';
import './js/study.js';
import './js/plan-2028.js';
import './js/search.js';
import { openAiHelper } from './js/ai-tutor.js';
import { switchNewsTab, newsMore } from './js/home.js';

Object.assign(window, {
  openPage, showHome,
  toggleMenu, closeMenu, menuGo, openNotices, openMyArea, toggleNavTab,
  bannerGo, bannerNext, bannerPrev,
  openGuideModal, closeGuideModal, switchGuideTab, openNoviceGuide, closeNoviceGuide, openDocsGuide, closeDocsGuide,
  switchInstTab, switchUnivGradeTab,
  openProgram, switchProgramTab, resetChecklist, resetOverseasGrades,
  setAdmType, renderAdmTable, resetAdmFilters,
  loginUser, signupUser, requestPasswordReset, saveNewPassword, logoutUser, withdrawUser, switchPolicyTab,
  setConsultTab, openConsultForm, closeConsultForm, submitConsult, openWechat, closeWechat, copyWechat,
  switchNewsTab, newsMore, openAiHelper
});

startRouter();
