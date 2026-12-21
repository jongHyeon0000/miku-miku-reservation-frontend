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
}
