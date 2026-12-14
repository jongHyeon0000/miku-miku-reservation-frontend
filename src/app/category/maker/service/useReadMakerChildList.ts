import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { makerKeys } from '@/app/category/maker/constant/makerQueryKeys';
import { CATEGORY_PAGE_SIZE } from '@/app/category/common/constant/categoryPage';
import type { MakerItem } from '@/app/category/maker/interface/MakerItem';
import type { PageData } from '@/app/common/interface/PageData';

/**
 * 제조사 하위 목록 조회 훅 (GET /api/category/maker)
 * 상위(groupId)와 페이지 번호마다 결과가 따로 보관된다.
 * enabled 가 false 면 읽지 않는다(상위가 하나도 없을 때).
 */
const useReadMakerChildList = (groupId: number, page: number, enabled: boolean = true) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: makerKeys.page(groupId, page),
    enabled: enabled,
    queryFn: async (): Promise<ApiResponse<PageData<MakerItem> | null>> => {
      try {
        const res = await api.get<ApiResponse<PageData<MakerItem> | null>>('/api/category/maker', {
          params: { groupId: groupId, page: page, size: CATEGORY_PAGE_SIZE },
        });
        return res.data;
      } catch (err) {
        return toApiResponse<PageData<MakerItem>>(err);
      }
    },
  });

  const fetchReadMakerChildList = async (): Promise<void> => {
    await refetch();
  };

  return { makerChildPage: data, makerChildLoading: isLoading, fetchReadMakerChildList };
};

export default useReadMakerChildList;
