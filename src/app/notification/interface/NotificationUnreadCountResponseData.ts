/** 안 읽은 알림 수 응답 */
export interface NotificationUnreadCountResponseData {
  /** 안 읽은 알림 수. 실제 수 그대로이고 99를 넘으면 화면이 99+로 보여 준다 */
  unreadCount: number;
}
