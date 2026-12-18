import type { PostStatus } from '@/app/community/interface/PostStatus';

/**
 * 알림 종류. 문구는 이 값과 종류별 보여 줄 값으로 프론트가 만든다.
 * COMMENT_MENTION 답글 멘션, POST_COMMENT 내 글에 달린 댓글, TEMPLATE_REQUEST_COMMENT 내 템플릿 신청 글에 달린 댓글
 */
export type NotificationType =
  | 'DEADLINE_UNPURCHASED'
  | 'DEADLINE_RESERVED'
  | 'COMMENT_MENTION'
  | 'POST_COMMENT'
  | 'TEMPLATE_REQUEST_COMMENT'
  | 'BUDGET_PERIOD';

/** 댓글 알림(답글 멘션, 내 글 댓글, 템플릿 신청 댓글)의 보여 줄 값 */
export interface NotificationComment {
  /** 보낸 사람 이름 */
  senderName: string;

  /** 댓글이 달린 글의 제목 */
  postTitle: string;

  /** 댓글(답글) 전문. 댓글이 정상이 아니거나 이미지만 있는 댓글이면 없다 */
  content?: string;

  /** 댓글이 달린 글의 상태 */
  postStatus: PostStatus;

  /** 댓글(답글)의 상태 */
  commentStatus: PostStatus;
}

/** 마감 임박 알림의 보여 줄 값 (알림을 만든 순간의 값) */
export interface NotificationFigure {
  /** 상품 이름 */
  figureName: string;

  /** 며칠 전 단계: 60, 30, 14, 7, 1 (1이면 내일) */
  daysBefore: number;
}

/** 예산 기간 초기화 알림의 보여 줄 값 */
export interface NotificationBudget {
  /** 기본 예산(원) */
  amount: number;
}

/** 알림 목록의 한 줄 */
export interface Notification {
  /** 알림 id */
  notificationId: number;

  /** 알림 종류 */
  notificationType: NotificationType;

  /** 누르면 이동할 화면 경로 (예: /community/5) */
  url: string;

  /** 이동한 뒤 추가 동작 대상 종류. 지금은 COMMENT(그 댓글이나 답글까지 내려감)뿐이고, 없으면 빠진다 */
  targetType?: 'COMMENT';

  /** 추가 동작 대상 id (COMMENT면 댓글이나 답글 id) */
  targetId?: number;

  /** 읽음 여부 */
  isRead: boolean;

  /** 만든 때 ("YYYY-MM-DDTHH:mm:ss") */
  createdAt: string;

  /** 댓글 알림(COMMENT_MENTION, POST_COMMENT, TEMPLATE_REQUEST_COMMENT)일 때만 */
  comment?: NotificationComment;

  /** 마감 임박(DEADLINE_UNPURCHASED, DEADLINE_RESERVED)일 때만 */
  figure?: NotificationFigure;

  /** 예산 기간 초기화(BUDGET_PERIOD)일 때만 */
  budget?: NotificationBudget;
}

/** 알림 문장의 한 조각. 동적 값(상품 이름 뒤 남은 기간, 보낸 사람, 글 제목, 댓글, 금액)은 굵게 그린다 */
export interface NotificationTextPart {
  /** 글자 */
  text: string;

  /** 굵게 그릴지 */
  bold: boolean;
}

/** 알림 한 줄에 보여 줄 글자 */
export interface NotificationView {
  /** 첫 줄에 한 줄로 따로 보여 줄 상품 이름 (마감 알림만, 없으면 null) */
  name: string | null;

  /** 문장 줄들. 한 줄은 조각 여러 개다 (예산 알림은 두 줄) */
  lines: NotificationTextPart[][];
}
