import type { AdminTemplateStatus } from '@/app/admin/interface/AdminTemplateStatus';
import type { TemplateCollectStartResult } from '@/app/admin/interface/TemplateCollectStartResult';

/** 화면 → 확장 프로그램(app-bridge.js): 받기 작업을 받아 오라는 메시지 종류 */
export const TEMPLATE_COLLECT_START_KIND = 'MIKU_TEMPLATE_COLLECT_START';

/** 확장 프로그램 → 화면: 받기 요청을 받았다는 메시지 종류 */
export const TEMPLATE_COLLECT_ACCEPTED_KIND = 'MIKU_TEMPLATE_COLLECT_ACCEPTED';

/** 확장 프로그램 답을 기다리는 시간(밀리초). 넘으면 확장 프로그램이 없거나 1.1.0 전 버전이다 */
export const TEMPLATE_COLLECT_BRIDGE_TIMEOUT = 1500;

/** 받는 중일 때 진행(받은 수)을 다시 읽는 간격(밀리초, 서버 문서의 2초) */
export const TEMPLATE_COLLECT_POLL_INTERVAL = 2000;

/** 받기 시작을 보낸 뒤 하단 알림 (글자, 종류) */
export const TEMPLATE_COLLECT_START_MESSAGES: Record<TemplateCollectStartResult, { message: string; severity: 'success' | 'warning' }> = {
  'started': { message: '사진을 받기 시작했어요. 이 화면을 나가도 계속 받아요.', severity: 'success' },
  'needs-permission': { message: '확장 프로그램 창에서 나무위키 접근을 허용하면 사진을 받기 시작해요.', severity: 'warning' },
  'no-extension': { message: '확장 프로그램 1.1.0 이상이 있어야 사진을 받아요. 설치한 뒤 사진 받는 중 버튼을 누르면 이어서 받아요.', severity: 'warning' },
};

/** 상태 버튼 글자 (받는 중은 받은 수를 붙인다) */
export const TEMPLATE_STATUS_LABELS: Record<AdminTemplateStatus, string> = {
  COLLECTING: '사진 받는 중',
  REVIEW: '검토 대기',
  DONE: '다시 받기',
};
