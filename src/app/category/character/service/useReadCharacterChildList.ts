import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { characterKeys } from '@/app/category/character/constant/characterQueryKeys';
import { CATEGORY_PAGE_SIZE } from '@/app/category/common/constant/categoryPage';
import type { CharacterItem } from '@/app/category/character/interface/CharacterItem';
import type { PageData } from '@/app/common/interface/PageData';

/**
 * 장르·캐릭터 하위 목록 조회 훅 (GET /api/category/character)
 * 상위(groupId)와 페이지 번호마다 결과가 따로 보관된다.
 * enabled 가 false 면 읽지 않는다(상위가 하나도 없을 때).
 */
const useReadCharacterChildList = (groupId: number, page: number, enabled: boolean = true) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: characterKeys.page(groupId, page),
    enabled: enabled,
    queryFn: async (): Promise<ApiResponse<PageData<CharacterItem> | null>> => {
      try {
        const res = await api.get<ApiResponse<PageData<CharacterItem> | null>>('/api/category/character', {
          params: { groupId: groupId, page: page, size: CATEGORY_PAGE_SIZE },
        });
        return res.data;
      } catch (err) {
        return toApiResponse<PageData<CharacterItem>>(err);
      }
    },
  });

  const fetchReadCharacterChildList = async (): Promise<void> => {
    await refetch();
  };

  return { characterChildPage: data, characterChildLoading: isLoading, fetchReadCharacterChildList };
};

export default useReadCharacterChildList;
