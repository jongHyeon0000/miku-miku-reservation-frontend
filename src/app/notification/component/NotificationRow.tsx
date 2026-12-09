import type { KeyboardEvent } from 'react';
import { Box, Typography } from '@mui/material';
import { RowBox } from '@/app/common/style/CommonList.style';
import { BoldText, ClampText, ValueText } from '@/app/common/style/CommonText.style';
import { formatPostDate } from '@/app/community/utils/PostUtils';
import type { Notification } from '@/app/notification/interface/Notification';
import { toNotificationView } from '@/app/notification/utils/NotificationUtils';
import { styled } from '@mui/material/styles';

interface NotificationRowProps {
  /** 보여 줄 알림 */
  notification: Notification;

  /** 줄을 눌렀을 때 */
  onOpen: (notification: Notification) => void;
}

/**
 * 알림 한 줄. 마감 알림은 첫 줄에 상품 이름(한 줄, 길면 …), 다음 줄에 기한 문장. 그 밖의 알림은 문장만(두 줄까지, 길면 …).
 * 문장 안 동적 값은 굵게, 맨 아래에 알림 날짜. 읽은 알림은 글자가 흐리다. 줄 전체가 버튼이다.
 */
const NotificationRow = ({ notification, onOpen }: NotificationRowProps) => {
  const view = toNotificationView(notification);
  const read = notification.isRead;

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();
    onOpen(notification);
  };

  return (
    <ClickableRow role="button" tabIndex={0} onClick={() => onOpen(notification)} onKeyDown={handleKeyDown}>
      <TextStack>
        {view.name !== null && <NameText read={read}>{view.name}</NameText>}
        <MessageText variant="body2" read={read}>
          {view.lines.map((line, lineIndex) => (
            <Line key={lineIndex}>
              {line.map((part, partIndex) => {
                if (part.bold) {
                  return (
                    <BoldText key={partIndex} component="span" variant="inherit">
                      {part.text}
                    </BoldText>
                  );
                }

                return <span key={partIndex}>{part.text}</span>;
              })}
            </Line>
          ))}
        </MessageText>
        <Typography variant="caption" color="text.secondary">
          {formatPostDate(notification.createdAt)}
        </Typography>
      </TextStack>
    </ClickableRow>
  );
};

export default NotificationRow;

/** ───────── styles ───────── */

/** 누르는 줄. 마우스를 올리면 손가락 모양 (같은 모양이 ActivityRow, PostRow 에도 있어 알림 작업 뒤 공통으로 모은다) */
const ClickableRow = styled(RowBox)({
  cursor: 'pointer',
});

/** 상품 이름, 문장, 날짜를 줄 간격 없이 세로로 쌓는다 */
const TextStack = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  minWidth: 0,
});

/** 상품 이름. 한 줄, 길면 …, 굵게. 읽은 알림은 흐린 글자 */
const NameText = styled(ValueText, { shouldForwardProp: (prop) => prop !== 'read' })<{ read: boolean }>(({ theme, read }) => ({
  ...theme.typography.body2,
  display: 'block',
  fontWeight: 700,
  color: read ? theme.palette.text.secondary : theme.palette.text.primary,
}));

/** 문장. 두 줄까지, 길면 …. 한글은 낱말 단위로 줄을 바꾼다. 읽은 알림은 흐린 글자 */
const MessageText = styled(ClampText, { shouldForwardProp: (prop) => prop !== 'read' })<{ read: boolean }>(({ theme, read }) => ({
  wordBreak: 'keep-all',
  overflowWrap: 'anywhere',
  color: read ? theme.palette.text.secondary : theme.palette.text.primary,
}));

/** 문장 한 줄 (예산 알림은 두 줄로 나뉜다) */
const Line = styled('span')({
  display: 'block',
});
