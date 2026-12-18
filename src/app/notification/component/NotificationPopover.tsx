import { useNavigate } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';
import EmptyView from '@/app/common/component/EmptyView';
import ErrorView from '@/app/common/component/ErrorView';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { FilterColumn, FilterPopover } from '@/app/common/style/CommonFilter.style';
import { SpreadRow } from '@/app/common/style/CommonLayout.style';
import { StateStack } from '@/app/common/style/CommonState.style';
import NotificationRow from '@/app/notification/component/NotificationRow';
import type { Notification } from '@/app/notification/interface/Notification';
import useReadNotificationList from '@/app/notification/service/useReadNotificationList';
import useUpdateNotificationRead from '@/app/notification/service/useUpdateNotificationRead';
import useUpdateNotificationReadAll from '@/app/notification/service/useUpdateNotificationReadAll';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';
import { styled } from '@mui/material/styles';

interface NotificationPopoverProps {
  /** 누른 종 버튼. null 이면 닫혀 있다 */
  anchorEl: HTMLElement | null;

  /** 바깥을 누르거나 Esc 를 눌렀을 때, 알림을 눌러 이동할 때 */
  onClose: () => void;
}

interface PopoverBodyProps {
  /** 알림 목록 조회 결과 (읽는 중이면 없다) */
  notificationList: ApiResponse<Notification[] | null> | undefined;

  /** 읽기 실패에서 다시 시도를 눌렀을 때 */
  onRetry: () => void;

  /** 알림 하나를 눌렀을 때 */
  onOpen: (notification: Notification) => void;
}

/** 팝오버 머리 아래: 읽는 중, 읽기 실패, 비었음, 목록 */
const PopoverBody = ({ notificationList, onRetry, onOpen }: PopoverBodyProps) => {
  if (notificationList === undefined) {
    return (
      <StateStack>
        <CircularProgress color="primary" />
      </StateStack>
    );
  }

  if (notificationList.code !== API_CODE.OK || notificationList.data === null) {
    return <ErrorView message={notificationList.message} onRetry={onRetry} />;
  }

  if (notificationList.data.length === 0) {
    return <EmptyView message="아직 받은 알림이 없어요." />;
  }

  return (
    <ListBox>
      {notificationList.data.map((notification) => (
        <NotificationRow key={notification.notificationId} notification={notification} onOpen={onOpen} />
      ))}
    </ListBox>
  );
};

/**
 * 알림 팝오버. 종 버튼 아래 오른쪽 끝에 맞춰 프로필 팝오버와 같은 보라색 카드가 뜬다.
 * 머리에 제목과 [모두 읽음 처리], 아래에 최신 99개 목록(넘치면 목록만 스크롤). 열려 있을 때만 목록을 읽고, 열 때마다 새로 읽는다.
 * 알림을 누르면 읽음 처리를 부르고, 실패해도 닫고 그 화면으로 이동한다.
 */
const NotificationPopover = ({ anchorEl, onClose }: NotificationPopoverProps) => {
  const navigate = useNavigate();
  const showResult = useUiStore((state) => state.showResult);
  const open = anchorEl !== null;
  const { notificationList, fetchReadNotificationList } = useReadNotificationList(open);
  const { fetchUpdateNotificationRead } = useUpdateNotificationRead();
  const { updateNotificationReadAllLoading, fetchUpdateNotificationReadAll } = useUpdateNotificationReadAll();

  const handleOpenNotification = async (notification: Notification) => {
    if (!notification.isRead) {
      await fetchUpdateNotificationRead(notification.notificationId);
    }

    /* 댓글 알림(답글 멘션, 내 글 댓글, 템플릿 신청 댓글)이면 그 댓글 id 를 같이 넘겨 글 상세가 그 위치로 바로 이동한다 */
    const commentId = notification.targetType === 'COMMENT' ? notification.targetId : undefined;
    onClose();
    navigate(notification.url, { state: { commentId } });
  };

  /* 실패했을 때만 서버 메시지를 띄운다 (성공은 목록이 모두 흐려지는 것으로 보인다) */
  const handleReadAll = async () => {
    const res = await fetchUpdateNotificationReadAll();

    if (res.code !== API_CODE.OK) {
      showResult(res);
    }
  };

  const notifications = notificationList?.code === API_CODE.OK ? notificationList.data : null;
  const hasUnread = notifications !== null && notifications.some((notification) => !notification.isRead);
  const showReadAll = notifications !== null && notifications.length > 0;

  return (
    <FilterPopover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
    >
      <PopoverCard>
        <PopoverHead>
          <Typography variant="h6" component="h2">
            알림
          </Typography>
          {showReadAll && (
            <TonalButton size="small" disabled={!hasUnread || updateNotificationReadAllLoading} onClick={handleReadAll}>
              모두 읽음 처리
            </TonalButton>
          )}
        </PopoverHead>
        <PopoverBody notificationList={notificationList} onRetry={fetchReadNotificationList} onOpen={handleOpenNotification} />
      </PopoverCard>
    </FilterPopover>
  );
};

export default NotificationPopover;

/** ───────── styles ───────── */

/** 프로필 팝오버와 같은 보라색 카드(FilterColumn)에 폭만 360. 머리는 고정하고 목록만 스크롤하므로 카드 자체는 넘치는 것을 자른다 */
const PopoverCard = styled(FilterColumn)(({ theme }) => ({
  width: theme.spacing(45),
  maxHeight: 'none',
  overflowY: 'hidden',
  display: 'flex',
  flexDirection: 'column',
}));

/** 머리 줄: 왼쪽 제목, 오른쪽 [모두 읽음 처리]. 안쪽 여백은 목록 줄(RowBox)과 같다 */
const PopoverHead = styled(SpreadRow)(({ theme }) => ({
  padding: theme.spacing(1.5, 2),
}));

/** 목록. 필터 목록 카드의 최대 높이(FilterColumn)를 넘으면 목록만 스크롤한다 */
const ListBox = styled(Box)(({ theme }) => ({
  maxHeight: theme.spacing(50),
  overflowY: 'auto',
}));
