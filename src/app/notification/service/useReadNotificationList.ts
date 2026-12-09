import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { notificationKeys } from '@/app/notification/constant/notificationQueryKeys';
import type { Notification } from '@/app/notification/interface/Notification';

/**
 * 알림 목록 조회 훅 (GET /api/notification)
 * 최신 99개(읽은 것과 안 읽은 것 모두, 최신순). 팝오버가 열려 있을 때만 읽고, 열 때마다 새로 읽는다.
 */
const useReadNotificationList = (enabled: boolean) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: notificationKeys.list(),
    enabled: enabled,
    queryFn: async (): Promise<ApiResponse<Notification[] | null>> => {
      try {
        const res = await api.get<ApiResponse<Notification[] | null>>('/api/notification');
        return res.data;
      } catch (err) {
        return toApiResponse<Notification[]>(err);
      }
    },
  });

  const fetchReadNotificationList = async (): Promise<void> => {
    await refetch();
  };

  return { notificationList: data, notificationListLoading: isLoading, fetchReadNotificationList };
};

export default useReadNotificationList;
