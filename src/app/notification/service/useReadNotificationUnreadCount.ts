import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { notificationKeys } from '@/app/notification/constant/notificationQueryKeys';
import type { NotificationUnreadCountResponseData } from '@/app/notification/interface/NotificationUnreadCountResponseData';

/** 안 읽은 수를 다시 읽는 주기(ms). 탭이 가려져 있으면 멈춘다(react-query 기본) */
const UNREAD_COUNT_INTERVAL = 30_000;

/**
 * 안 읽은 알림 수 조회 훅 (GET /api/notification/unread-count)
 * 종 버튼의 빨간 숫자. 30초마다, 그리고 다른 탭에서 돌아올 때 다시 읽는다.
 */
const useReadNotificationUnreadCount = () => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: notificationKeys.unreadCount(),
    refetchInterval: UNREAD_COUNT_INTERVAL,
    queryFn: async (): Promise<ApiResponse<NotificationUnreadCountResponseData | null>> => {
      try {
        const res = await api.get<ApiResponse<NotificationUnreadCountResponseData | null>>('/api/notification/unread-count');
        return res.data;
      } catch (err) {
        return toApiResponse<NotificationUnreadCountResponseData>(err);
      }
    },
  });

  const fetchReadNotificationUnreadCount = async (): Promise<void> => {
    await refetch();
  };

  return { notificationUnreadCount: data, notificationUnreadCountLoading: isLoading, fetchReadNotificationUnreadCount };
};

export default useReadNotificationUnreadCount;
