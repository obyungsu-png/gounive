/* 입시뉴스 정리 · 9월 입학 접수 상태 테스트 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { isNewsUrl, pageNumbers, rankOwn, NEWS_CATS } from '../src/js/news-feed.js';
import { parsePopular } from '../server/popular.js';
import { checkActivity } from '../src/js/record-form.js';
import { findFaqs } from '../src/js/faq-search.js';
import { applyState, upcoming, kstToday } from '../src/js/dday.js';

const read = f => JSON.parse(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'));

test('쪽 번호: 7쪽까지는 모두, 많으면 지금 쪽 주변만', () => {
  assert.deepEqual(pageNumbers(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageNumbers(1, 19), [1, 2, 0, 19]);
  assert.deepEqual(pageNumbers(10, 19), [1, 0, 9, 10, 11, 0, 19]);
  assert.deepEqual(pageNumbers(19, 19), [1, 0, 18, 19]);
});

test('많이 본 순위를 우리 기사로 바꾸고 모자라면 채움, 겹치지 않음', () => {
  const list = [{ id: 'a', news: '' }, { id: 'b', news: 'https://eduinfo.co.kr/1/\nhttps://eduinfo.co.kr/2/' }, { id: 'c', news: 'https://eduinfo.co.kr/3/' }];
  const ids = links => rankOwn(links, list, 3).map(a => a.id);
  assert.deepEqual(ids(['https://eduinfo.co.kr/3/', 'https://eduinfo.co.kr/2/', 'https://eduinfo.co.kr/1/', 'https://eduinfo.co.kr/9/']), ['c', 'b', 'a']);
  assert.deepEqual(ids([]), ['a', 'b', 'c']);
  assert.ok(!isNewsUrl('https://eduinfo.co.kr.evil.example/'));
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
  const { rows, steps, campuses } = read('src/data/september-admissions.json');
  assert.ok(steps.length && steps.every(x => x.when && x.what));
  assert.equal(campuses.flatMap(c => c.univs.split(', ')).length, 49);
  for (const r of rows) {
    assert.equal(!!(r.start && r.end), r.status === '2027 확정', r.univ);
    if (r.start) assert.ok(/^\d{4}-\d\d-\d\d$/.test(r.start) && r.start <= r.end, r.univ);
    assert.match(r.url, /^https:\/\//);
  }
  assert.deepEqual(upcoming(rows, '2027-03-12').map(r => r.univ + r.round), ['한국항공대학교1차', '한국항공대학교2차', '경동대학교']);
});

test('해외고 전형 데이터: 분류·출처·기사 연결이 올바름', () => {
  const { rows, routes, rules, docs, steps, faqs, next } = read('src/data/overseas-high.json');
  const ids = read('src/data/news-articles.json').map(a => a.id);
  assert.equal(new Set(rows.map(r => r.univ)).size, rows.length);
  for (const r of rows) {
    assert.ok(['해외고 전용', '수시 종합', '과학기술 대학'].includes(r.group) && r.open && r.csat && /쪽/.test(r.source), r.univ);
    assert.match(r.url, /^https:\/\//);
    assert.ok(!r.article || ids.includes(r.article), r.univ + ' 기사');
  }
  assert.ok(routes.every(x => x.link.startsWith('#/') && (!x.link.startsWith('#/news/') || ids.includes(x.link.slice(7)))));
  assert.ok([rules, docs, steps, faqs, next].every(l => l.length && l.every(x => Object.values(x).every(Boolean))));
});

test('대체 서식: 띄어쓰기 포함 글자 수, 쓸 수 없는 말', () => {
  assert.deepEqual(checkActivity('환경 동아리\n활동', 50), { count: 8, over: 0, found: [] });
  assert.equal(checkActivity('가'.repeat(53), 50).over, 3);
  assert.deepEqual(checkActivity('TOEFL 110점, 수학 올림피아드 참가', 50).found.map(x => x.label), ['공인어학성적', '교외 대회·수상']);
  const { forms, rows } = read('src/data/overseas-high.json');
  assert.ok(forms.every(x => rows.some(r => r.univ === x.univ) && ['필수', '해당자', '선택'].includes(x.need) && x.count && Number.isInteger(x.limit)));
});

test('해외고 전형: 졸업한 학교별 표, 재외한국학교 규정, 수능 없는 전형', () => {
  const { grads, korean, rows } = read('src/data/overseas-high.json');
  assert.equal(grads.length, 3);
  assert.ok(grads.every(g => g.place && g.susi && g.only && g.three && g.twelve));
  assert.ok(korean.every(x => rows.some(r => r.univ === x.univ) && x.what && x.url.startsWith('https://') && x.source.includes('쪽')));
  assert.ok(rows.every(r => r.free && typeof r.need === 'string'));
});

test('자주 묻는 질문: 분류와 링크, 비슷한 질문 찾기', () => {
  const { cats, items } = read('src/data/faq.json');
  const ids = read('src/data/news-articles.json').map(a => a.id);
  assert.ok(items.every(x => cats.includes(x.cat) && /[?.]$/.test(x.q) && x.a));
  assert.ok(cats.every(c => items.some(x => x.cat === c)));
  assert.equal(new Set(items.map(x => x.q)).size, items.length);
  items.filter(x => x.link.startsWith('#/news/')).forEach(x => assert.ok(ids.includes(x.link.slice(7)), x.link));
  assert.match(findFaqs(items, '재외한국학교는 해외고인가요')[0].q, /재외한국학교/);
  assert.match(findFaqs(items, '필답고사 대학')[0].q, /필답고사/);
  assert.deepEqual(findFaqs(items, ' '), []);
});

test('해외고 입학 결과: 전형별 인원의 합이 전체와 같고 안내 문장의 숫자와 맞는다', () => {
  const { results, rows } = read('src/data/overseas-high.json');
  results.forEach(r => {
    assert.ok(rows.some(x => x.univ === r.univ), r.univ);
    assert.equal(r.susi + r.jeongsi + r.special, r.total, r.univ);
  });
  const susi = name => results.find(r => r.univ.startsWith(name)).susi;
  const rest = results.reduce((s, r) => s + r.susi, 0) - susi('연세') - susi('한동');
  const page = fs.readFileSync(new URL('../src/partials/pages/overseas-high.html', import.meta.url), 'utf8');
  const answer = read('src/data/faq.json').items.find(x => x.q.includes('실제 합격')).a;
  [`연세대 ${susi('연세')}명`, `한동대 ${susi('한동')}명`, `${results.length - 2}개 대학은 모두 합쳐 ${rest}명`].forEach(t => {
    assert.ok(page.includes(t), t);
    assert.ok(answer.includes(t), t);
  });
});

test('많이 본 뉴스: 순위 칸의 eduinfo 기사만 순서대로', () => {
  const html = '<ol><li><a href="https://eduinfo.co.kr/no/">밖</a></li></ol><section class="side-box side-popular"><ol><li><a href="https://eduinfo.co.kr/1/">첫째 &amp; <b>기사</b></a></li><li><a href="https://evil.example/">x</a></li><li><a href="https://eduinfo.co.kr/2/">둘째</a></li></ol></section>';
  assert.deepEqual(parsePopular(html), [{ title: '첫째 & 기사', link: 'https://eduinfo.co.kr/1/' }, { title: '둘째', link: 'https://eduinfo.co.kr/2/' }]);
  assert.deepEqual(parsePopular('<html></html>'), []);
});

test('입시뉴스 기사: 주소 이름이 겹치지 않고 출처·본문이 모두 있음', async () => {
  const fs = await import('node:fs');
  const list = JSON.parse(fs.readFileSync(new URL('../src/data/news-articles.json', import.meta.url), 'utf8'));
  assert.equal(new Set(list.map(a => a.id)).size, list.length);
  const news = list.flatMap(a => a.news.split('\n')).filter(Boolean);
  assert.equal(new Set(news).size, news.length, '바깥 기사 주소가 두 기사에 겹침');
  assert.ok(news.every(isNewsUrl));
  for (const a of list) {
    assert.match(a.id, /^[a-z0-9-]+$/);
    assert.match(a.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(a.title && a.lead && a.facts.length && a.sections.every(x => x.title && (x.text || x.table || x.body)), a.id);
    assert.ok(NEWS_CATS.includes(a.cat) && /^[^|]+\|[^|]+$/.test(a.thumb), a.id + ' 분류·카드');
    for (const s of a.sections) {
      assert.ok(new Set(s.table.split('\n').map(r => r.split('|').length)).size === 1, `${a.id} 표 칸 수: ${s.title}`);
      assert.ok(s.refs.split(',').filter(Boolean).every(n => a.sources[n - 1]), `${a.id} 출처 번호: ${s.title}`);
    }
    for (const c of a.charts) assert.ok(c.items.split('\n').every(l => Number(l.split('|')[1]) >= 0), a.id + ' 그래프');
    assert.ok(a.sources.length && a.sources.every(x => x.url.startsWith('https://') && x.pages), a.id + ' 출처');
    if (a.status === '작년 요강 기준') assert.ok(a.note, a.id + ' 주의 문구');
  }
});

test('시험 준비: 영상·표지 파일이 있고 연결된 기사가 실제로 있음', () => {
  const { sites } = read('src/data/study-sites.json');
  const ids = new Set(read('src/data/news-articles.json').map(a => a.id));
  for (const s of sites) {
    assert.match(s.url, /^https:\/\//, s.id);
    for (const f of [s.video, s.poster].filter(Boolean)) assert.ok(fs.existsSync(new URL('../public' + f, import.meta.url)), f);
    assert.equal(!s.video, !s.poster, s.id);
    const news = s.moreLink.match(/^#\/news\/(.+)$/);
    if (news) assert.ok(ids.has(news[1]), s.moreLink);
  }
});
