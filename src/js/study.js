/* ===== 시험 준비 — 데이터: src/data/study-sites.json, 영상: public/ads ===== */
import data from '../data/study-sites.json';
import { escapeHtml } from './ui.js';

const list = document.getElementById('studyList');
document.getElementById('studyNote').textContent = data.note;

list.innerHTML = data.sites.map(s => `
  <article class="st-card${s.video ? '' : ' no-video'}" id="study-${escapeHtml(s.id)}">
    ${s.video ? `<div class="st-video"><video controls playsinline preload="none" width="960" height="540" poster="${escapeHtml(s.poster)}" aria-label="${escapeHtml(s.site)} 소개 영상"><source src="${escapeHtml(s.video)}" type="video/mp4"></video><span>광고 · 소개 영상 ${escapeHtml(s.length)}</span></div>` : ''}
    <div class="st-body">
      <h2>${escapeHtml(s.name)}</h2>
      <p class="st-head">${escapeHtml(s.head)}</p>
      <ul class="ok-list">${s.points.split('\n').map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
      <div class="st-links"><a class="ok-btn" href="${escapeHtml(s.url)}" target="_blank" rel="noopener">${escapeHtml(s.site)} 열기 <i class="fas fa-external-link-alt" aria-hidden="true"></i></a><a class="ok-btn line" href="${escapeHtml(s.moreLink)}">${escapeHtml(s.more)}</a></div>
    </div>
  </article>`).join('');

/* 한 번에 하나만 재생하고, 다른 화면으로 가면 멈춘다 */
const pauseAll = except => list.querySelectorAll('video').forEach(v => { if (v !== except) v.pause(); });
list.addEventListener('play', e => pauseAll(e.target), true);
window.addEventListener('hashchange', () => pauseAll());
