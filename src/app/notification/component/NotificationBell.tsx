import { useState, type MouseEvent } from 'react';
import { motion } from 'motion/react';
import { Badge, IconButton } from '@mui/material';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import { ringAnimate, ringTransition } from '@/app/common/style/CommonMotion.style';
import NotificationPopover from '@/app/notification/component/NotificationPopover';
import useReadNotificationUnreadCount from '@/app/notification/service/useReadNotificationUnreadCount';
import type { NotificationUnreadCountResponseData } from '@/app/notification/interface/NotificationUnreadCountResponseData';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { styled } from '@mui/material/styles';

/** 안 읽은 수 응답에서 숫자만 꺼낸다. 아직 읽는 중이거나 실패했으면 null */
const toUnreadCount = (response: ApiResponse<NotificationUnreadCountResponseData | null> | undefined): number | null => {
  if (response === undefined || response.code !== API_CODE.OK || response.data === null) {
    return null;
  }

  return response.data.unreadCount;
};

/**
 * GNB 프로필 사진 왼쪽의 알림 종. 안 읽은 수를 빨간 숫자로 보여 주고(100부터 99+, 0이면 숨김), 누르면 알림 팝오버가 열린다.
 * 30초마다 다시 읽은 숫자가 바로 전보다 늘었을 때만 종이 한 번 흔들린다(처음 읽을 때, 그대로, 줄었을 때는 흔들리지 않는다).
 */
const NotificationBell = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const { notificationUnreadCount } = useReadNotificationUnreadCount();
  const unreadCount = toUnreadCount(notificationUnreadCount);

  /* 바로 전 숫자와 비교해 늘었을 때만 흔들림 번호를 올린다. 번호가 바뀌면 종이 새로 그려지며 한 번 흔들린다 */
  const [prevCount, setPrevCount] = useState<number | null>(unreadCount);
  const [ringKey, setRingKey] = useState<number>(0);

  if (unreadCount !== prevCount) {
    const grew = prevCount !== null && unreadCount !== null && unreadCount > prevCount;

    if (grew) {
      setRingKey(ringKey + 1);
    }

    setPrevCount(unreadCount);
  }

  const handleOpen = (e: MouseEvent<HTMLElement>) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  return (
    <>
      <IconButton aria-label="알림" onClick={handleOpen}>
        <BellBadge badgeContent={unreadCount ?? 0} color="error" max={99}>
          <RingBox key={ringKey} animate={ringKey > 0 ? ringAnimate : undefined} transition={ringTransition}>
            <BellIcon />
          </RingBox>
        </BellBadge>
      </IconButton>
      <NotificationPopover anchorEl={anchorEl} onClose={handleClose} />
    </>
  );
};

export default NotificationBell;

/** ───────── styles ───────── */

/** 빨간 숫자 점. MUI 기본(높이 20, 글자 12)보다 한 단계 작게 높이 18, 글자 11 */
const BellBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    height: theme.spacing(2.25),
    minWidth: theme.spacing(2.25),
    padding: theme.spacing(0, 0.625),
    borderRadius: theme.spacing(1.125),
    fontSize: '0.6875rem',
  },
}));

/** 흔들리는 칸. 종 꼭대기(고리)를 축으로 돈다 */
const RingBox = styled(motion.span)({
  display: 'inline-flex',
  transformOrigin: '50% 8%',
});

/** 종 아이콘. 기본(24)보다 크게 28 */
const BellIcon = styled(NotificationsNoneOutlinedIcon)({
  fontSize: '1.75rem',
});
