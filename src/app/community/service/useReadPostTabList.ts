import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { postKeys } from '@/app/community/constant/postQueryKeys';
import type { PostTab } from '@/app/community/interface/PostTab';

/**
 * 커뮤니티 탭 전체 조회 훅 (GET /api/post-tab)
 * 목록의 탭 줄과 글 쓰기의 탭 선택이 같이 쓴다. 고정 탭 뒤에 관리자가 정한 순서로 오고, 쓸 수 있는지(writable)는 사용자마다 다르다.
 */
const useReadPostTabList = () => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: postKeys.tabList(),
    queryFn: async (): Promise<ApiResponse<PostTab[] | null>> => {
      try {
        const res = await api.get<ApiResponse<PostTab[] | null>>('/api/post-tab');
        return res.data;
      } catch (err) {
        return toApiResponse<PostTab[]>(err);
      }
    },
  });

  const fetchReadPostTabList = async (): Promise<void> => {
    await refetch();
  };

  return { postTabList: data, postTabListLoading: isLoading, fetchReadPostTabList };
};

export default useReadPostTabList;
