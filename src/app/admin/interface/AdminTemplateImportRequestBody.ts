import type { TemplateType } from '@/app/category/template/constant/templateType';

/** 템플릿 넣기 요청 (POST /api/admin/template). 넣을 것에 따라 다섯 모양 중 하나다 */
export type AdminTemplateImportRequestBody =
  | AdminTemplateCharacterImportRequestBody
  | AdminTemplateSeriesImportRequestBody
  | AdminTemplateMakerImportRequestBody
  | AdminTemplateShopImportRequestBody
  | AdminTemplateImageImportRequestBody;

/** 장르·캐릭터 넣기 요청 (POST /api/admin/template) */
export interface AdminTemplateCharacterImportRequestBody {
  /** 템플릿 이름 */
  template: string;

  /** 장르 이름 (템플릿 이름과 같다) */
  genre: string;

  /** 캐릭터 */
  characters: AdminTemplateImportEntry[];
}

/** 시리즈 넣기 요청 (POST /api/admin/template) */
export interface AdminTemplateSeriesImportRequestBody {
  /** 템플릿 이름 */
  template: string;

  /** 시리즈 */
  series: AdminTemplateImportEntry[];
}

/** 제조사 넣기 요청 (POST /api/admin/template) */
export interface AdminTemplateMakerImportRequestBody {
  /** 전체 묶음 이름 (예: 전체 제조사) */
  template: string;

  /** 제조사 */
  makers: AdminTemplateImportEntry[];

  /** 템플릿별 묶음 */
  groups: AdminTemplateMakerImportGroup[];
}

/** 판매처 넣기 요청 (POST /api/admin/template) */
export interface AdminTemplateShopImportRequestBody {
  /** 전체 묶음 이름 (예: 전체 판매처) */
  template: string;

  /** 판매처 */
  shops: AdminTemplateShopImportEntry[];

  /** 템플릿별 묶음 */
  groups: AdminTemplateShopImportGroup[];
}

/** 템플릿 사진만 넣기 요청 (POST /api/admin/template) */
export interface AdminTemplateImageImportRequestBody {
  /** 종류 */
  templateType: TemplateType;

  /** 사진을 받을 템플릿 (이미 있는 템플릿 이름과 로고 문서 주소) */
  templates: AdminTemplateImportEntry[];
}

/** 템플릿 넣기 JSON 의 항목 하나 (캐릭터, 시리즈, 제조사, 템플릿 사진만) */
export interface AdminTemplateImportEntry {
  /** 이름 */
  name: string;

  /** 나무위키 문서 주소. 없으면 빈 글자이거나 필드가 빠져 있다 */
  url?: string;
}

/** 판매처 JSON 의 항목 하나 (공식 사이트 주소가 더 있다) */
export interface AdminTemplateShopImportEntry extends AdminTemplateImportEntry {
  /** 공식 사이트 주소. 없으면 필드가 빠져 있다 */
  site?: string;
}

/** 제조사 JSON 의 묶음 하나 */
export interface AdminTemplateMakerImportGroup {
  /** 템플릿 이름 */
  template: string;

  /** 이 템플릿에 넣을 제조사 이름 (makers 의 name) */
  makers: string[];
}

/** 판매처 JSON 의 묶음 하나 */
export interface AdminTemplateShopImportGroup {
  /** 템플릿 이름 */
  template: string;

  /** 이 템플릿에 넣을 판매처 이름 (shops 의 name) */
  shops: string[];
}
