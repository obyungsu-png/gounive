/* ===== 위챗 상담 신청 — ID·이름·QR은 src/data/site.json의 wechat, wechatName, wechatQr =====
   위챗은 웹에서 개인 대화창을 바로 여는 주소를 제공하지 않아, ID를 복사하고 앱을 여는 방법으로 안내한다 */
import site from '../data/site.json';
import { openConsultForm } from './consult.js';

const $ = id => document.getElementById(id);
$('wechatId').textContent = site.wechat;
$('wechatName').textContent = site.wechatName;
if (site.wechatQr) { $('wechatQr').src = site.wechatQr; $('wechatQr').hidden = false; }

export function openWechat() {
  if (!site.wechat) { openConsultForm(); return; }
  $('wechatStatus').textContent = '';
  $('wechatModal').classList.add('open');
}
export const closeWechat = () => $('wechatModal').classList.remove('open');

export async function copyWechat() {
  try {
    await navigator.clipboard.writeText(site.wechat);
    $('wechatStatus').textContent = '복사했습니다. 위챗에서 붙여넣어 검색하세요.';
  } catch {
    getSelection().selectAllChildren($('wechatId'));
    $('wechatStatus').textContent = '자동 복사가 되지 않았습니다. 선택된 ID를 길게 눌러 복사하세요.';
  }
}
