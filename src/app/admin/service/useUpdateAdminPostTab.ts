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
 * 커뮤니티 탭 이름 수정 훅 (PUT /api/admin/post-tab/{postTabId}). 순서는 바뀌지 않는다.
 * 글 목록과 상세에도 탭 이름이 나오므로 관리자 탭 목록과 커뮤니티 전부를 울린다.
 */
const useUpdateAdminPostTab = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);

  const fetchUpdateAdminPostTab = async (postTabId: number, name: string): Promise<ApiResponse<AdminPostTab | null>> => {
    setLoading(true);
    try {
      const res = await api.put<ApiResponse<AdminPostTab | null>>(`/api/admin/post-tab/${postTabId}`, { name: name });

      if (res.data.code === API_CODE.OK) {
        await queryClient.invalidateQueries({ queryKey: adminPostTabKeys.all });
        await queryClient.invalidateQueries({ queryKey: postKeys.all });
      }

      return res.data;
    } catch (err) {
      return toApiResponse<AdminPostTab>(err);
    } finally {
      setLoading(false);
    }
  };

  return { updateAdminPostTabLoading: loading, fetchUpdateAdminPostTab };
};

export default useUpdateAdminPostTab;
