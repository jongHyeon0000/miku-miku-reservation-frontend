import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { adminPostTabKeys } from '@/app/admin/constant/adminQueryKeys';
import { postKeys } from '@/app/community/constant/postQueryKeys';
import { API_CODE } from '@/config/axios/constant/apiCode';

/**
 * 커뮤니티 탭 삭제 훅 (DELETE /api/admin/post-tab/{postTabId}). 그 탭의 글은 서버가 일반 탭으로 옮긴다.
 * 글의 탭이 바뀌므로 관리자 탭 목록과 커뮤니티 전부를 울린다.
 */
const useDeleteAdminPostTab = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);

  const fetchDeleteAdminPostTab = async (postTabId: number): Promise<ApiResponse<null>> => {
    setLoading(true);
    try {
      const res = await api.delete<ApiResponse<null>>(`/api/admin/post-tab/${postTabId}`);

      if (res.data.code === API_CODE.OK) {
        await queryClient.invalidateQueries({ queryKey: adminPostTabKeys.all });
        await queryClient.invalidateQueries({ queryKey: postKeys.all });
      }

      return res.data;
    } catch (err) {
      return toApiResponse<null>(err);
    } finally {
      setLoading(false);
    }
  };

  return { deleteAdminPostTabLoading: loading, fetchDeleteAdminPostTab };
};

export default useDeleteAdminPostTab;
