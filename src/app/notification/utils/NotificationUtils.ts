import type { PostHiddenStatus } from '@/app/community/interface/PostStatus';
import { formatPrice } from '@/app/common/utils/CommonUtils';
import type { Notification, NotificationComment, NotificationTextPart, NotificationType, NotificationView } from '@/app/notification/interface/Notification';

/** 마감 알림 문장의 앞부분 (상품 이름 다음 줄은 이 말로 시작한다) */
const DEADLINE_SUBJECT: Record<Extract<NotificationType, 'DEADLINE_UNPURCHASED' | 'DEADLINE_RESERVED'>, string> = {
  DEADLINE_UNPURCHASED: '예약마감이',
  DEADLINE_RESERVED: '잔금 결제 기한이',
};

/** 며칠 전 단계를 글자로 (14, 7 은 "N일") */
const DAYS_BEFORE_TEXT: Record<number, string> = {
  60: '두 달',
  30: '한 달',
};

/** 댓글 알림 종류 */
type CommentNotificationType = Extract<NotificationType, 'COMMENT_MENTION' | 'POST_COMMENT' | 'TEMPLATE_REQUEST_COMMENT'>;

/** 댓글이 달린 글이 정상이 아닐 때 문장 대신 보여 줄 글자 */
const POST_HIDDEN_TEXT: Record<PostHiddenStatus, string> = {
  DELETED: '삭제된 게시글입니다.',
  ADMIN_DELETED: '관리자에 의해 삭제된 게시글입니다.',
  WITHDRAWN: '탈퇴한 사용자의 게시글입니다.',
};

/** 답글 멘션 알림의 답글이 정상이 아닐 때 문장 대신 보여 줄 글자 */
const REPLY_HIDDEN_TEXT: Record<PostHiddenStatus, string> = {
  DELETED: '삭제된 답글입니다.',
  ADMIN_DELETED: '관리자에 의해 삭제된 답글입니다.',
  WITHDRAWN: '탈퇴한 사용자의 답글입니다.',
};

/** 내 글 댓글, 템플릿 신청 댓글 알림의 댓글이 정상이 아닐 때 문장 대신 보여 줄 글자 */
const COMMENT_HIDDEN_TEXT: Record<PostHiddenStatus, string> = {
  DELETED: '삭제된 댓글입니다.',
  ADMIN_DELETED: '관리자에 의해 삭제된 댓글입니다.',
  WITHDRAWN: '탈퇴한 사용자의 댓글입니다.',
};

/** 보통 글자 조각 */
const plain = (text: string): NotificationTextPart => ({ text, bold: false });

/** 굵은 글자 조각 */
const bold = (text: string): NotificationTextPart => ({ text, bold: true });

/**
 * 마감 알림 문장 (예: 예약마감이 [내일]이에요. / 잔금 결제 기한이 [7일] 남았어요.)
 */
const toDeadlineLine = (subject: string, daysBefore: number): NotificationTextPart[] => {
  if (daysBefore === 1) {
    return [plain(`${subject} `), bold('내일'), plain('이에요.')];
  }

  const periodText = DAYS_BEFORE_TEXT[daysBefore] ?? `${daysBefore}일`;
  return [plain(`${subject} `), bold(periodText), plain(' 남았어요.')];
};

/**
 * 댓글 알림 문장의 앞부분 (댓글 내용 앞까지, 끝 문장 부호 없이)
 * 답글 멘션: ○○님이 답글을 남겼어요 / 내 글 댓글: ○○님이 "글 제목"에 댓글을 남겼어요 / 템플릿 신청 댓글: ○○님이 템플릿 신청 "글 제목"에 답변을 남겼어요
 */
const toCommentHead = (notificationType: CommentNotificationType, comment: NotificationComment): NotificationTextPart[] => {
  if (notificationType === 'COMMENT_MENTION') {
    return [bold(comment.senderName), plain('님이 답글을 남겼어요')];
  }

  if (notificationType === 'POST_COMMENT') {
    return [bold(comment.senderName), plain('님이 "'), bold(comment.postTitle), plain('"에 댓글을 남겼어요')];
  }

  return [bold(comment.senderName), plain('님이 템플릿 신청 "'), bold(comment.postTitle), plain('"에 답변을 남겼어요')];
};

/**
 * 댓글 알림 문장. 글이나 댓글이 조금이라도 정상이 아니면 문장 없이 대체 글자만 (글 쪽이 먼저, 글이 없으면 댓글도 볼 수 없다)
 */
const toCommentLine = (notificationType: CommentNotificationType, comment: NotificationComment): NotificationTextPart[] => {
  if (comment.postStatus !== 'NORMAL') {
    return [plain(POST_HIDDEN_TEXT[comment.postStatus])];
  }

  if (comment.commentStatus !== 'NORMAL') {
    const hiddenText = notificationType === 'COMMENT_MENTION' ? REPLY_HIDDEN_TEXT : COMMENT_HIDDEN_TEXT;
    return [plain(hiddenText[comment.commentStatus])];
  }

  const headParts = toCommentHead(notificationType, comment);

  /* 이미지만 있는 댓글은 내용이 없어서 따옴표 부분을 빼고 문장을 끝낸다 */
  if (comment.content === undefined) {
    return [...headParts, plain('.')];
  }

  return [...headParts, plain(': "'), bold(comment.content), plain('"')];
};

/**
 * 알림 한 건을 화면에 보여 줄 글자로 바꾼다 (첫 줄 상품 이름, 문장 줄들)
 */
export const toNotificationView = (notification: Notification): NotificationView => {
  const { notificationType, figure, comment, budget } = notification;

  if (notificationType === 'DEADLINE_UNPURCHASED' || notificationType === 'DEADLINE_RESERVED') {
    if (figure === undefined) {
      return { name: null, lines: [] };
    }

    return { name: figure.figureName, lines: [toDeadlineLine(DEADLINE_SUBJECT[notificationType], figure.daysBefore)] };
  }

  if (notificationType === 'COMMENT_MENTION' || notificationType === 'POST_COMMENT' || notificationType === 'TEMPLATE_REQUEST_COMMENT') {
    if (comment === undefined) {
      return { name: null, lines: [] };
    }

    return { name: null, lines: [toCommentLine(notificationType, comment)] };
  }

  if (budget === undefined) {
    return { name: null, lines: [] };
  }

  return {
    name: null,
    lines: [[plain('새 예산 기간이 시작됐어요.')], [plain('이번 달 기본 예산은 '), bold(formatPrice(budget.amount)), plain('이에요.')]],
  };
};
