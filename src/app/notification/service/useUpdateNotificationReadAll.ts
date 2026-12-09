import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { notificationKeys } from '@/app/notification/constant/notificationQueryKeys';

/**
 * 알림 모두 읽음 처리 훅 (PATCH /api/notification/read-all)
 * 성공하면 안 읽은 수와 목록을 낡았다고 알린다.
 */
const useUpdateNotificationReadAll = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);

  const fetchUpdateNotificationReadAll = async (): Promise<ApiResponse<null>> => {
    setLoading(true);
    try {
      const res = await api.patch<ApiResponse<null>>('/api/notification/read-all');

      if (res.data.code === API_CODE.OK) {
        await queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      }

      return res.data;
    } catch (err) {
      return toApiResponse<null>(err);
    } finally {
      setLoading(false);
    }
  };

  return { updateNotificationReadAllLoading: loading, fetchUpdateNotificationReadAll };
};

export default useUpdateNotificationReadAll;
