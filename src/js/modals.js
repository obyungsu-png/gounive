import { closeMenu } from './menu.js';

/* ===== 자격요건 가이드 모달 ===== */
export function openGuideModal() {
  document.getElementById('guideModalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
export function closeGuideModal() {
  document.getElementById('guideModalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

/* ===== 초보자 가이드 모달 ===== */
export function openNoviceGuide() {
  document.getElementById('noviceModalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
export function closeNoviceGuide() {
  document.getElementById('noviceModalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

/* ===== 서류준비 가이드 모달 ===== */
export function openDocsGuide() {
  document.getElementById('docsModalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
export function closeDocsGuide() {
  document.getElementById('docsModalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

/* ESC → 열린 메뉴·모달 닫기 */
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  closeMenu();
  document.querySelectorAll('.guide-modal-overlay.open, .novice-modal-overlay.open, .docs-modal-overlay.open, .ui-modal-overlay.open')
    .forEach(m => m.classList.remove('open'));
  document.body.style.overflow = '';
});
