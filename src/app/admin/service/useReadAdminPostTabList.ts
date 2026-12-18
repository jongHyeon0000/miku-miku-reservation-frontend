import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { adminPostTabKeys } from '@/app/admin/constant/adminQueryKeys';
import type { AdminPostTab } from '@/app/admin/interface/AdminPostTab';

/**
 * 관리자가 만든 커뮤니티 탭 목록 조회 훅 (GET /api/admin/post-tab). 고정 탭은 빠지고 순서대로 온다.
 */
const useReadAdminPostTabList = () => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: adminPostTabKeys.list(),
    queryFn: async (): Promise<ApiResponse<AdminPostTab[] | null>> => {
      try {
        const res = await api.get<ApiResponse<AdminPostTab[] | null>>('/api/admin/post-tab');
        return res.data;
      } catch (err) {
        return toApiResponse<AdminPostTab[]>(err);
      }
    },
  });

  const fetchReadAdminPostTabList = async (): Promise<void> => {
    await refetch();
  };

  return { adminPostTabList: data, adminPostTabListLoading: isLoading, fetchReadAdminPostTabList };
};

export default useReadAdminPostTabList;
