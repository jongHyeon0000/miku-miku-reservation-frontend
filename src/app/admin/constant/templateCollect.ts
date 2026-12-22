import type { AdminTemplateCollectFailReason } from '@/app/admin/interface/AdminTemplateCollectFailReason';
import type { AdminTemplateCollectPhase } from '@/app/admin/interface/AdminTemplateCollectPhase';
import type { AdminTemplateStatus } from '@/app/admin/interface/AdminTemplateStatus';
import type { TemplateCollectStartResult } from '@/app/admin/interface/TemplateCollectStartResult';

/** 화면 → 확장 프로그램(app-bridge.js): 받기 작업을 받아 오라는 메시지 종류 */
export const TEMPLATE_COLLECT_START_KIND = 'MIKU_TEMPLATE_COLLECT_START';

/** 확장 프로그램 → 화면: 받기 요청을 받았다는 메시지 종류 */
export const TEMPLATE_COLLECT_ACCEPTED_KIND = 'MIKU_TEMPLATE_COLLECT_ACCEPTED';

/** 확장 프로그램 답을 기다리는 시간(밀리초). 넘으면 확장 프로그램이 응답하지 않는다(없거나, 확장만 새로고침해 이 탭과 끊김) */
export const TEMPLATE_COLLECT_BRIDGE_TIMEOUT = 1500;

/** 받는 중일 때 진행(받은 수)을 다시 읽는 간격(밀리초, 서버 문서의 2초) */
export const TEMPLATE_COLLECT_POLL_INTERVAL = 2000;

/** 새로 받은 것 없이 이만큼 지나면 진행 멈춤으로 본다(밀리초). 요청 간격이 1.5초라 1분이면 40번 넘게 받았어야 한다 */
export const TEMPLATE_COLLECT_STALL_TIME = 60 * 1000;

/** 받기 시작을 보낸 뒤 하단 알림 (글자, 종류) */
export const TEMPLATE_COLLECT_START_MESSAGES: Record<TemplateCollectStartResult, { message: string; severity: 'success' | 'warning' }> = {
  'started': { message: '사진을 받기 시작했어요. 이 화면을 나가도 계속 받아요.', severity: 'success' },
  'needs-permission': { message: '확장 프로그램 창에서 나무위키 접근을 허용하면 사진을 받기 시작해요.', severity: 'warning' },
  'no-extension': { message: '확장 프로그램이 응답하지 않아요. 이 탭을 새로고침한 뒤 다시 눌러 주세요.', severity: 'warning' },
};

/** 다른 템플릿을 받는 중이라 서버가 거절했을 때(TEMPLATE_COLLECT_BUSY) 하단 알림 */
export const TEMPLATE_COLLECT_BUSY_MESSAGE = '나무위키는 한꺼번에 많이 요청하면 막기 때문에 템플릿은 한 번에 하나씩 받아요. 앞 템플릿이 끝난 뒤에 다시 받아 주세요.';

/** 상태 버튼 글자 (받는 중은 단계 글자와 받은 수를 쓴다) */
export const TEMPLATE_STATUS_LABELS: Record<AdminTemplateStatus, string> = {
  COLLECTING: '사진 받는 중',
  FAILED: '받기 실패',
  REVIEW: '검토 대기',
  DONE: '다시 받기',
};

/** 받는 중 단계별 상태 버튼 앞 글자와 진행 창 제목 */
export const TEMPLATE_COLLECT_PHASE_LABELS: Record<AdminTemplateCollectPhase, string> = {
  DOCUMENT: '문서 받는 중',
  SITE: '사이트에서 받는 중',
  IMAGE: '사진 받는 중',
};

/** 받는 중 단계별 진행 창의 지금 상태 글자 */
export const TEMPLATE_COLLECT_PHASE_STATES: Record<AdminTemplateCollectPhase, string> = {
  DOCUMENT: '나무위키에서 항목마다 문서를 받고 있어요. 문서를 다 받으면 이어서 사진을 받아요. 나무위키가 막지 않도록 요청을 1.5초씩 띄워 받아요. 창을 닫아도 계속 받아요.',
  SITE: '나무위키에서 로고를 찾지 못한 판매처는 판매처 사이트에서 한 번 더 받고 있어요. 다 받으면 이어서 사진을 받아요. 창을 닫아도 계속 받아요.',
  IMAGE: '문서를 다 받았고, 지금은 항목마다 사진을 받고 있어요. 나무위키가 막지 않도록 요청을 1.5초씩 띄워 받아요. 창을 닫아도 계속 받아요.',
};

/** 실패 종류별 실패 창의 실패 이유와 조치법 */
export const TEMPLATE_COLLECT_FAIL_TEXTS: Record<AdminTemplateCollectFailReason, { reason: string; action: string }> = {
  NAMU_BLOCKED: { reason: '나무위키가 요청을 잠시 막았어요.', action: '몇 분 기다린 뒤 [이어 받기]를 누르세요.' },
  LOOP: { reason: '같은 항목만 되풀이해서 받고 끝나지 않아요.', action: '[받기 취소]를 누른 뒤 처음부터 다시 받으세요.' },
  UNKNOWN: { reason: '알 수 없는 오류로 받기가 멈췄어요.', action: '[이어 받기]를 눌러 보고, 그래도 안 되면 [받기 취소]를 누른 뒤 처음부터 다시 받으세요.' },
};
