import type { TemplateType } from '@/app/category/template/constant/templateType';

/** 가져오기 미리보기 */
export interface TemplateImportPreview {
  /** 템플릿 id. 종류 전체를 미리 보면 null */
  templateId: number | null;

  /** 템플릿 이름 */
  name: string;

  /** 새로 추가될 하위 항목 수 */
  addCount: number;

  /** 이미 있어서 제외될 항목 수 */
  skippedCount: number;

  /** 새로 추가될 항목 (상위 그룹별). 없으면 빈 배열 */
  added: TemplateImportGroup[];

  /** 제외될 항목 (상위 그룹별). 없으면 빈 배열 */
  skipped: TemplateImportGroup[];
}

/** 추가되거나 제외될 항목의 상위 그룹 */
export interface TemplateImportGroup {
  /** 상위 그룹 이름 */
  groupName: string;

  /** 그룹에 속한 항목 */
  items: TemplateImportItem[];
}

/** 추가되거나 제외될 항목 한 건 (템플릿에 있는 값) */
export interface TemplateImportItem {
  /** 항목의 마스터 id. 내 분류, 상품 등록이 쓰는 id 와 같고 항목 가져오기(import-items)에 보낸다 */
  id: number;

  /** 이름 */
  name: string;

  /** 설명. 없으면 필드가 빠져 있다 */
  description?: string;

  /** 썸네일 주소 ('/uploads/...' 상대 경로). 없으면 필드가 빠져 있다 */
  thumbnailUrl?: string;
}

/** 항목 가져오기(import-items)에 보내는 종류 하나와 그 종류에서 고른 항목 id */
export interface TemplateImportItemsTarget {
  /** 템플릿 종류 */
  templateType: TemplateType;

  /** 고른 항목의 마스터 id (미리보기 항목의 id) */
  ids: number[];
}
