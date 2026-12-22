import type { CategoryAxisKey } from '@/app/category/common/constant/categoryAxes';

/** 관리자 커뮤니티 탭 보관 키. all 은 전부, list 는 관리자가 만든 탭 목록 */
export const adminPostTabKeys = {
  all: ['admin-post-tab'] as const,
  list: () => [...adminPostTabKeys.all, 'list'] as const,
};

/** 관리자 템플릿 관리 보관 키. all 은 전부, listAll 은 모든 종류의 템플릿 줄, list 는 종류별 템플릿 줄, items 는 펼친 칸 한 쪽, collect 는 받기 작업 진행, reviews 는 검토 카드 */
export const adminTemplateKeys = {
  all: ['admin-template'] as const,
  listAll: () => [...adminTemplateKeys.all, 'list'] as const,
  list: (type: CategoryAxisKey) => [...adminTemplateKeys.listAll(), type] as const,
  items: (type: CategoryAxisKey, groupId: number, page: number) => [...adminTemplateKeys.all, 'items', type, groupId, page] as const,
  collect: (collectJobId: number) => [...adminTemplateKeys.all, 'collect', collectJobId] as const,
  reviews: (collectJobId: number) => [...adminTemplateKeys.all, 'reviews', collectJobId] as const,
};
