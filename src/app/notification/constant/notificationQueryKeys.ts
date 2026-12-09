/** 알림 보관 키. all 은 알림 전부, unreadCount 는 종의 안 읽은 수, list 는 팝오버의 최신 99개 */
export const notificationKeys = {
  all: ['notification'] as const,
  unreadCount: () => [...notificationKeys.all, 'unread-count'] as const,
  list: () => [...notificationKeys.all, 'list'] as const,
};
