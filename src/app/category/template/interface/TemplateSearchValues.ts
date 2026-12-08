import type { TemplateSearchType } from '@/app/category/template/constant/templateSearchTypes';

/** 템플릿 검색 칸에 넣는 값 (템플릿 목록을 읽는 조건) */
export interface TemplateSearchValues {
  /** 검색 대상 */
  searchType: TemplateSearchType;

  /** 검색어. 비어 있으면 검색 없이 전체 목록 */
  keyword: string;
}
