/** 템플릿 검색 대상 (서버 searchType 값 그대로) */
export type TemplateSearchType = 'NAME_ITEM' | 'NAME' | 'ITEM';

interface TemplateSearchTypeOption {
  value: TemplateSearchType;
  label: string;
}

/** 검색 대상 3종 (첫 번째가 기본) */
export const TEMPLATE_SEARCH_TYPE_OPTIONS: readonly TemplateSearchTypeOption[] = [
  { value: 'NAME_ITEM', label: '템플릿+항목' },
  { value: 'NAME', label: '템플릿' },
  { value: 'ITEM', label: '항목' },
];

export const DEFAULT_TEMPLATE_SEARCH_TYPE: TemplateSearchType = 'NAME_ITEM';
