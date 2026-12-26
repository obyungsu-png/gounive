/* 입시뉴스 정리 · 9월 입학 접수 상태 테스트 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { plainText, cleanExcerpt, toArticle } from '../src/js/news-feed.js';
import { applyState, upcoming, kstToday } from '../src/js/dday.js';

const read = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));

test('기사 글자 정리: 태그·기호 변환, 소개글 앞머리 제거', () => {
  assert.equal(plainText('<b>연세대 &#8216;12특&#8217;</b> &amp; 3특'), '연세대 ‘12특’ & 3특');
  assert.equal(cleanExcerpt('<p>재외국민교육정보 | 기자 핵심 요약 원서접수: 3월 [&hellip;]</p>'), '원서접수: 3월…');
});

test('기사 주소가 eduinfo가 아니면 버리고, 다른 사이트 이미지는 쓰지 않음', () => {
  const p = { link: 'https://eduinfo.co.kr/a/', title: { rendered: 'A' }, date: '2026-12-26T10:00:00', _embedded: { 'wp:featuredmedia': [{ source_url: 'https://evil.example/x.png' }] } };
  assert.deepEqual(toArticle(p), { title: 'A', link: 'https://eduinfo.co.kr/a/', date: '2026-12-26', excerpt: '', thumb: '', image: '' });
  assert.equal(toArticle({ ...p, link: 'javascript:alert(1)' }), null);
  assert.equal(toArticle({ ...p, link: 'https://eduinfo.co.kr.evil.example/' }), null);
});

test('접수 상태: 시작 전 · 접수 중 · 마감일 · 마감 후, 한국 날짜', () => {
  const r = { start: '2027-03-09', end: '2027-03-11' };
  assert.equal(applyState(r, '2027-03-01').label, '접수 시작 D-8');
  assert.equal(applyState(r, '2027-03-09').label, '접수 중 · 마감 D-2');
  assert.equal(applyState(r, '2027-03-11').label, '접수 중 · 마감 D-DAY');
  assert.equal(applyState(r, '2027-03-12').state, 'closed');
  assert.equal(applyState({ start: '', end: '' }), null);
  assert.equal(kstToday(new Date('2026-12-31T16:00:00Z')), '2027-01-01');
});

test('9월 입학 데이터: 확정 행만 날짜가 있고 형식·주소가 올바름', () => {
  const { rows } = read('src/data/september-admissions.json');
  for (const r of rows) {
    assert.equal(!!(r.start && r.end), r.status === '2027 확정', r.univ);
    if (r.start) assert.ok(/^\d{4}-\d\d-\d\d$/.test(r.start) && r.start <= r.end, r.univ);
    assert.match(r.url, /^https:\/\//);
  }
  assert.deepEqual(upcoming(rows, '2027-03-12').map(r => r.univ + r.round), ['한국항공대학교1차', '한국항공대학교2차']);
});
