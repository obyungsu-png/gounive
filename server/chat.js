/* ===== AI 특례 도우미 대화 (api/chat.js에서 호출) =====
   방문자가 화면 오른쪽 아래 로봇을 눌러 묻는 질문에 답한다.
   - Vercel 환경변수 ANTHROPIC_API_KEY가 있어야 동작 (CMS AI와 같은 키·주소 설정을 씀)
   - 모델: ANTHROPIC_CHAT_MODEL → ANTHROPIC_MODEL → 기본값 순서
   - 사이트의 2027 특례전형 데이터를 함께 보내, 근거 있는 내용만 답하고 해당 화면 주소를 안내하게 한다
   - 공개 기능이므로 대화 길이·질문 길이·답변 길이를 제한한다 */
import { makeClient, friendly } from './ai.js';
import admissions from '../src/data/teukrye-admissions.json' with { type: 'json' };
import september from '../src/data/september-admissions.json' with { type: 'json' };
import overseasHigh from '../src/data/overseas-high.json' with { type: 'json' };
import articles from '../src/data/news-articles.json' with { type: 'json' };
import faq from '../src/data/faq.json' with { type: 'json' };
import site from '../src/data/site.json' with { type: 'json' };
import plan from '../src/data/plan-2028.json' with { type: 'json' };

const DEFAULT_MODEL = 'claude-sonnet-5-5';
export const LIMITS = { turns: 20, chars: 1500, maxTokens: 1500 };

const PAGES = `사이트 화면 주소 (답변에 링크로 안내할 때 이 주소만 사용, 마크다운 링크 [이름](#/주소) 형식):
- [재외국민 제도안내](#/eligibility): 3년·12년 특례 자격 설명
- [해외체류기간 계산기](#/stay): 출입국 날짜로 3년 특례 체류 요건 계산
- [대학별 특례 정보](#/universities)
- [특례전형정보 3년](#/admissions/3year), [특례전형정보 12년](#/admissions/12year): 대학별 모집인원·전형방법·일정
- [9월 입학](#/september): 12년 특례·외국고전형 가을학기 접수 일정
- [해외고 전형](#/overseas-high): 특례가 안 되는 해외고 졸업생의 수시·전용 전형, 대학별 지원 가능 표
- [시험 준비](#/study): SAT·TOEFL·AP·HSK가 입시에 쓰이는 곳과 연습 사이트(운영자가 만든 AllMyExam)
- [2028학년도 미리보기](#/plan2028): 대학별 2028 전형방법, 필답고사 보는 대학, 달라지는 점
- [입시뉴스](#/news)
${articles.map(a => `- [${a.title}](#/news/${a.id}): ${a.univ} · ${a.cat}`).join('\n')}
- [대학별 성적분석](#/results)
- [해외학교 성적 입력](#/grades)
- [특례 준비 로드맵](#/prepare/roadmap), [준비 일정](#/prepare/schedule), [서류 체크리스트](#/prepare/checklist), [용어집](#/prepare/glossary)
- [자료실](#/library): 모집요강·공식 자료
- [자주 묻는 질문](#/consult/faq), [입시상담](#/consult/mine): 로그인하고 질문 남기기. 사람과 상담하려면 입시상담 화면의 상담 신청하기(위챗 ID ${site.wechat})
- [재외교육기관](#/institutions), [귀국학생 편입학](#/return)`;

const SYSTEM = `당신은 '재외국민 One Stop 서비스'의 AI 특례 도우미입니다.
해외에 거주했거나 거주 중인 학생과 학부모가 한국 대학의 재외국민 특별전형(3년 특례·12년 특례)을 준비하도록 돕습니다.

답변 원칙
- 한국어로, 친절하지만 간결하게 답하세요. 필요한 경우에만 짧은 목록을 쓰세요.
- 대학별 모집인원·전형방법·일정은 아래 사이트 데이터에 있는 내용만 말하고, 데이터에 없는 숫자나 날짜는 지어내지 마세요.
- 자격 요건(체류기간, 부모 동반, 학년 이수 등)은 대학마다 세부 기준이 다르므로, 일반 원칙을 설명한 뒤 반드시 해당 대학 모집요강으로 확인하라고 덧붙이세요.
- 체류기간 계산처럼 사이트에 도구가 있으면 해당 화면 링크를 안내하세요.
- 개인 상황에 대한 확정 판정(합격 가능성, 자격 충족 여부 확정)은 하지 말고, 판단에 필요한 기준과 확인 방법을 알려 주세요. 복잡한 경우 [입시상담](#/consult)을 권하세요.
- 재외국민 특례 입시와 관계없는 요청에는 짧게 답하고 특례 관련 질문으로 안내하세요.

${PAGES}

사이트 데이터: ${admissions.year}학년도 대학별 재외국민 특별전형 요약 (업데이트 ${admissions.updated}). ${admissions.note}
${JSON.stringify({ common: admissions.common, univs: admissions.univs, rows: admissions.rows })}

위 데이터는 3월 입학 기준입니다. 아래는 ${september.year}년 9월 입학 데이터입니다 (업데이트 ${september.updated}). ${september.note}
상태가 '작년 일정'인 날짜는 반드시 2026년 일정이라고 밝히고, 올해 날짜로 말하지 마세요.
${JSON.stringify(september.rows)}
9월에 12년 특례를 뽑는 캠퍼스 (${september.campusNote}): ${JSON.stringify(september.campuses)}

아래는 해외 고등학교 졸업(예정)자가 지원할 수 있는 ${overseasHigh.year}학년도 전형입니다 (업데이트 ${overseasHigh.updated}). ${overseasHigh.note} (results2026: 2026년 3월에 입학한 외국 고등학교 출신 인원, 지원자 수가 없어 합격률은 알 수 없음, open: 지원 가능, closed: 지원 불가, free: 수능최저 없는 전형, need: 수능최저 있는 전형, grads: 졸업한 학교별 가능 전형, korean: 재외한국학교 규정. 빈칸은 확인하지 못한 값. forms: 학생부 대체 서식, limit는 활동마다 글자 수이고 0이면 확인하지 못함)
${JSON.stringify({ rows: overseasHigh.rows.map(({ url, article, ...r }) => r), forms: overseasHigh.forms, results2026: overseasHigh.results, grads: overseasHigh.grads, korean: overseasHigh.korean.map(({ url, ...r }) => r), faqs: overseasHigh.faqs, rules: overseasHigh.rules, next: overseasHigh.next })}

자주 묻는 질문과 답 (${faq.updated} 기준): ${JSON.stringify(faq.items.map(({ q, a }) => ({ q, a })))}

아래는 ${plan.year}학년도 대학별 계획입니다 (${plan.source}). ${plan.note} (three: 3년 특례, twelve: 12년 특례, fall: 9월 입학 모집, written: 3년 특례 필답고사)
${JSON.stringify({ schedule: plan.schedule, rows: plan.rows })}`;

/* 요청 검사: [{ role: 'user'|'assistant', content }] 형식, 마지막은 user, 길이 제한 */
export function cleanMessages(input) {
  if (!Array.isArray(input) || !input.length) throw Object.assign(new Error('질문이 비어 있습니다.'), { status: 400 });
  const msgs = input.slice(-LIMITS.turns).map(m => ({
    role: m && m.role === 'assistant' ? 'assistant' : 'user',
    content: String((m && m.content) || '').trim().slice(0, LIMITS.chars)
  })).filter(m => m.content);
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  // 같은 역할이 연달아 오면 하나로 합친다 (API는 user/assistant 번갈아 와야 함)
  const merged = [];
  for (const m of msgs) {
    const last = merged[merged.length - 1];
    if (last && last.role === m.role) last.content += '\n\n' + m.content;
    else merged.push({ ...m });
  }
  if (!merged.length || merged[merged.length - 1].role !== 'user') throw Object.assign(new Error('질문이 비어 있습니다.'), { status: 400 });
  return merged;
}

/* 답변을 조각(onText)으로 흘려보낸다. 끝나면 { model, stop } */
export async function chatStream(body, { env = {}, fetchImpl = fetch, onText }) {
  if (!env.ANTHROPIC_API_KEY) throw Object.assign(new Error('AI 도우미가 아직 설정되지 않았습니다. 관리자에게 문의해 주세요.'), { status: 503 });
  const messages = cleanMessages(body && body.messages);
  const { Anthropic, client, via } = await makeClient(env, fetchImpl);
  const model = env.ANTHROPIC_CHAT_MODEL || env.ANTHROPIC_MODEL || DEFAULT_MODEL;
  try {
    const stream = client.messages.stream({
      model,
      max_tokens: LIMITS.maxTokens,
      system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
      messages
    });
    stream.on('text', t => onText(t));
    const final = await stream.finalMessage();
    if (final.stop_reason === 'max_tokens') onText('\n\n(답변이 길어 여기까지만 표시했어요. 이어서 궁금한 부분을 다시 물어봐 주세요.)');
    if (final.stop_reason === 'refusal') onText('죄송해요, 이 질문에는 답하기 어려워요. 재외국민 특례 입시에 관한 질문을 해 주세요.');
    return { model: final.model || model, stop: final.stop_reason };
  } catch (e) {
    throw friendly(Anthropic, e, via);
  }
}
