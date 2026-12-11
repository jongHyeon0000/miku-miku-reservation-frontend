import type { QueryKey } from '@tanstack/react-query';
import { figureTypeKeys } from '@/app/category/figure-type/constant/figureTypeQueryKeys';
import { genreCharacterKeys } from '@/app/category/genre-character/constant/genreCharacterQueryKeys';
import { makerKeys } from '@/app/category/maker/constant/makerQueryKeys';
import { seriesKeys } from '@/app/category/series/constant/seriesQueryKeys';
import { shopKeys } from '@/app/category/shop/constant/shopQueryKeys';
import type { TemplateType } from '@/app/category/template/constant/templateType';
import type { TemplateSearchValues } from '@/app/category/template/interface/TemplateSearchValues';
import { figureKeys } from '@/app/figure/constant/figureQueryKeys';

/** 템플릿 보관 키. all 은 템플릿 관련 전부, list 는 목록(검색 조건 포함) */
export const templateKeys = {
  all: ['template'] as const,
  list: (query: TemplateSearchValues) => [...templateKeys.all, 'list', query] as const,
};

/** 가져오기가 성공하면 낡아지는 키. 분류 생성과 같은 규칙이다(해당 축 목록(하위 목록 포함)과 상품 폼의 선택지). 템플릿은 바뀌지 않으므로 템플릿 목록 키는 울리지 않는다 */
export const TEMPLATE_IMPORT_QUERY_KEYS: Record<TemplateType, QueryKey[]> = {
  GENRE_CHARACTER: [genreCharacterKeys.groupAll(), genreCharacterKeys.pageAll(), figureKeys.formOptions()],
  SERIES: [seriesKeys.groupAll(), seriesKeys.pageAll(), figureKeys.formOptions()],
  MAKER: [makerKeys.groupAll(), makerKeys.pageAll(), figureKeys.formOptions()],
  SHOP: [shopKeys.groupAll(), shopKeys.pageAll(), figureKeys.formOptions()],
  FIGURE_TYPE: [figureTypeKeys.groupAll(), figureTypeKeys.pageAll(), figureKeys.formOptions()],
};
