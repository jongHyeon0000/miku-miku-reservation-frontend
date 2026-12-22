import type { AdminTemplateCollectFailReason } from '@/app/admin/interface/AdminTemplateCollectFailReason';
import type { AdminTemplateCollectPhase } from '@/app/admin/interface/AdminTemplateCollectPhase';
import type { AdminTemplateCollectScope } from '@/app/admin/interface/AdminTemplateCollectScope';
import type { AdminTemplateStatus } from '@/app/admin/interface/AdminTemplateStatus';
import type { TemplateType } from '@/app/category/template/constant/templateType';

/** 받기 작업 (POST /api/admin/template-collect 응답, GET /api/admin/template-collect/{collectJobId}) */
export interface AdminTemplateCollectJob {
  /** 받기 작업 id */
  collectJobId: number;

  /** 종류 */
  templateType: TemplateType;

  /** 받을 대상 */
  scope: AdminTemplateCollectScope;

  /** 상태 */
  status: AdminTemplateStatus;

  /** 전체 항목 수 */
  total: number;

  /** 받기가 끝난 항목 수 */
  received: number;

  /** 지금 받는 항목 이름. 다 받았으면 필드가 빠져 있다 */
  currentName?: string;

  /** 지금 단계. 사진 받는 중일 때만 있다 */
  phase?: AdminTemplateCollectPhase;

  /** 받은 문서 수 (판매처 사이트에서 한 번 더 받을 문서는 빠진다) */
  documentReceived?: number;

  /** 마지막으로 문서나 사진을 받은 시각. 사진 받는 중일 때만 있고, 아직 없으면 작업을 시작하거나 이어 받은 시각이다 */
  lastReceivedAt?: string;

  /** 실패 종류. 받기 실패일 때만 있다 */
  failReason?: AdminTemplateCollectFailReason;

  /** 확장 프로그램이 올린 오류 원문. 받기 실패일 때만 있다 */
  failDetail?: string;

  /** 실패 시각. 받기 실패일 때만 있다 */
  failedAt?: string;
}
