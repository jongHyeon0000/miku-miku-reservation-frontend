import type { CategoryAxisKey } from '@/app/category/common/constant/categoryAxes';

/** 템플릿 종류 (서버의 templateType 과 같은 값) */
export const TEMPLATE_TYPES = ['CHARACTER', 'SERIES', 'MAKER', 'SHOP', 'PRODUCT_TYPE'] as const;

export type TemplateType = (typeof TEMPLATE_TYPES)[number];

/** 템플릿 종류가 채우는 분류 축. 한글 이름은 CATEGORY_AXIS_NAMES 를 그대로 쓴다 */
export const TEMPLATE_TYPE_AXES: Record<TemplateType, CategoryAxisKey> = {
  CHARACTER: 'character',
  SERIES: 'series',
  MAKER: 'maker',
  SHOP: 'shop',
  PRODUCT_TYPE: 'product-type',
};

/** 분류 축이 쓰는 템플릿 종류 (TEMPLATE_TYPE_AXES 의 반대 방향, 관리자 받기 작업 만들기) */
export const AXIS_TEMPLATE_TYPES: Record<CategoryAxisKey, TemplateType> = {
  'character': 'CHARACTER',
  'series': 'SERIES',
  'maker': 'MAKER',
  'shop': 'SHOP',
  'product-type': 'PRODUCT_TYPE',
};
