import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { characterKeys } from '@/app/category/character/constant/characterQueryKeys';
import type { CharacterGroup } from '@/app/category/character/interface/CharacterGroup';

/**
 * 장르·캐릭터 목록 조회 훅 (GET /api/template/character-group)
 * 서버 응답을 그대로 담는다. 결과는 키 하나로 보관되어 다시 들어오면 보관된 값이 먼저 보인다.
 */
const useReadCharacterList = () => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: characterKeys.groupAll(),
    queryFn: async (): Promise<ApiResponse<CharacterGroup[] | null>> => {
      try {
        const res = await api.get<ApiResponse<CharacterGroup[] | null>>('/api/template/character-group');
        return res.data;
      } catch (err) {
        return toApiResponse<CharacterGroup[]>(err);
      }
    },
  });

  const fetchReadCharacterList = async (): Promise<void> => {
    await refetch();
  };

  return { characterList: data, characterListLoading: isLoading, fetchReadCharacterList };
};

export default useReadCharacterList;
