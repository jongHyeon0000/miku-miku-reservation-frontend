/** 관리자 커뮤니티 탭 보관 키. all 은 전부, list 는 관리자가 만든 탭 목록 */
export const adminPostTabKeys = {
  all: ['admin-post-tab'] as const,
  list: () => [...adminPostTabKeys.all, 'list'] as const,
};
