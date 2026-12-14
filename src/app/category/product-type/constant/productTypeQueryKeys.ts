/** 종류 보관 키. all 은 전부, groupAll 은 왼쪽 그룹 목록, page 는 오른쪽 단 한 쪽(그룹과 쪽 번호별), pageAll 은 오른쪽 모든 쪽 */
export const productTypeKeys = {
  all: ['product-type'] as const,
  groupAll: () => [...productTypeKeys.all, 'list'] as const,
  page: (groupId: number, page: number) => [...productTypeKeys.pageAll(), groupId, page] as const,
  pageAll: () => [...productTypeKeys.all, 'child-list'] as const,
};
