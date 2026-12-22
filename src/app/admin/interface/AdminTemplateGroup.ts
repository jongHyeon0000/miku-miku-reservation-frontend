import type { AdminTemplateCollectPhase } from '@/app/admin/interface/AdminTemplateCollectPhase';
import type { AdminTemplateStatus } from '@/app/admin/interface/AdminTemplateStatus';

/** 템플릿(상위) 한 줄 (GET /api/admin/template/{type}) */
export interface AdminTemplateGroup {
  /** 템플릿(상위) id */
  id: number;

  /** 이름 */
  name: string;

  /** 대표 사진 주소 ('/uploads/...'). 없으면 필드가 빠져 있다 */
  thumbnailUrl?: string;

  /** 항목 수 (기본 기타 하위는 뺀다) */
  itemCount: number;

  /** 가장 최근 받기 작업의 상태 */
  status: AdminTemplateStatus;

  /** 가장 최근 받기 작업 id (진행 창, 검토 화면). 받기 작업이 없으면 필드가 빠져 있다 */
  collectJobId?: number;

  /** 받기가 끝난 항목 수. 받기 작업이 없으면 필드가 빠져 있다 */
  received?: number;

  /** 받기 작업의 전체 항목 수 (나무위키 주소가 있는 항목만). 받기 작업이 없으면 필드가 빠져 있다 */
  total?: number;

  /** 받기 작업의 지금 단계. 사진 받는 중일 때만 있다 */
  phase?: AdminTemplateCollectPhase;

  /** 받기 작업에서 받은 문서 수. 받기 작업이 없으면 필드가 빠져 있다 */
  documentReceived?: number;

  /** 받기 작업에서 마지막으로 문서나 사진을 받은 시각 (진행 멈춤 표시). 사진 받는 중일 때만 있다 */
  lastReceivedAt?: string;
}
