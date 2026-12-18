import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { adminPostTabKeys } from '@/app/admin/constant/adminQueryKeys';
import type { AdminPostTab } from '@/app/admin/interface/AdminPostTab';
import { postKeys } from '@/app/community/constant/postQueryKeys';
import { API_CODE } from '@/config/axios/constant/apiCode';

/**
 * 커뮤니티 탭 순서 변경 훅 (PUT /api/admin/post-tab/order). 관리자가 만든 탭 id 전부를 바꾼 순서대로 보낸다.
 * 관리자 탭 목록과 사용자 쪽 탭 전체(목록 탭 줄, 글 쓰기 탭 선택)를 울린다.
 */
const useUpdateAdminPostTabOrder = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);

  const fetchUpdateAdminPostTabOrder = async (postTabIds: number[]): Promise<ApiResponse<AdminPostTab[] | null>> => {
    setLoading(true);
    try {
      const res = await api.put<ApiResponse<AdminPostTab[] | null>>('/api/admin/post-tab/order', { postTabIds: postTabIds });

      if (res.data.code === API_CODE.OK) {
        await queryClient.invalidateQueries({ queryKey: adminPostTabKeys.all });
        await queryClient.invalidateQueries({ queryKey: postKeys.tabList() });
      }

      return res.data;
    } catch (err) {
      return toApiResponse<AdminPostTab[]>(err);
    } finally {
      setLoading(false);
    }
  };

  return { updateAdminPostTabOrderLoading: loading, fetchUpdateAdminPostTabOrder };
};

export default useUpdateAdminPostTabOrder;
