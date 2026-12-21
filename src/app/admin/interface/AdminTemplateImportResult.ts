import type { AdminTemplateCollectScope } from '@/app/admin/interface/AdminTemplateCollectScope';
import type { TemplateType } from '@/app/category/template/constant/templateType';

/** JSON 넣기 결과 (POST /api/admin/template). 받기 작업 만들기에 그대로 넘긴다 */
export interface AdminTemplateImportResult {
  /** 종류 */
  templateType: TemplateType;

  /** 받을 대상 */
  scope: AdminTemplateCollectScope;

  /** 넣거나 찾은 템플릿(상위) id (제조사, 판매처는 여럿) */
  groupIds: number[];
}
