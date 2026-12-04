/* ===== 전체메뉴 · 알림/마이 아이콘 ===== */
import { openPage, navigate, showHome } from './router.js';
import { Store } from './store.js';

export function toggleMenu() {
  const overlay = document.getElementById('menuOverlay');
  const open = !overlay.classList.contains('open');
  overlay.classList.toggle('open', open);
  const btn = document.getElementById('menuBtn');
  btn.classList.toggle('active', open);
  btn.setAttribute('aria-expanded', String(open));
}

export function closeMenu() {
  document.getElementById('menuOverlay').classList.remove('open');
  const btn = document.getElementById('menuBtn');
  btn.classList.remove('active');
  btn.setAttribute('aria-expanded', 'false');
}

export function menuGo(id) {
  closeMenu();
  openPage(id);
}

export function openNotices() {
  showHome();
  const panel = document.querySelector('.notice-panel');
  setTimeout(() => {
    panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    panel.classList.add('flash');
    setTimeout(() => panel.classList.remove('flash'), 1600);
  }, 50);
}

export function openMyArea() {
  if (Store.getUser()) openPage('gradeOverlay');
  else navigate('#/login/signin');
}

/* ===== 상단 탭 드롭다운 (클릭·터치로 열고 닫기, 마우스는 hover로도 열림) ===== */
function closeNavTabs(except) {
  document.querySelectorAll('.nav-tab.open').forEach(t => {
    if (t === except) return;
    t.classList.remove('open');
    t.querySelector('.nav-tab-btn')?.setAttribute('aria-expanded', 'false');
  });
}

export function toggleNavTab(btn) {
  const tab = btn.closest('.nav-tab');
  const open = !tab.classList.contains('open');
  closeNavTabs(tab);
  tab.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', String(open));
}

document.addEventListener('click', e => {
  if (!e.target.closest('.nav-tab') || e.target.closest('.nav-dropdown button')) closeNavTabs();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNavTabs(); });
