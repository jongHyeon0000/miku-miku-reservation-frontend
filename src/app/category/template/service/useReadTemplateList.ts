import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { templateKeys } from '@/app/category/template/constant/templateQueryKeys';
import type { Template } from '@/app/category/template/interface/Template';
import type { TemplateSearchValues } from '@/app/category/template/interface/TemplateSearchValues';

/**
 * 템플릿 목록 조회 훅 (GET /api/template)
 * 종류 전체를 한 번에 읽고, 종류별로 나누는 것은 화면이 한다. 검색 조건마다 결과가 따로 보관된다.
 * 검색어가 비어 있으면 서버가 검색 없이 전체 목록을 준다.
 */
const useReadTemplateList = (query: TemplateSearchValues) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: templateKeys.list(query),
    queryFn: async (): Promise<ApiResponse<Template[] | null>> => {
      try {
        const res = await api.get<ApiResponse<Template[] | null>>('/api/template', {
          params: {
            searchType: query.searchType,
            keyword: query.keyword,
          },
        });
        return res.data;
      } catch (err) {
        return toApiResponse<Template[]>(err);
      }
    },
  });

  const fetchReadTemplateList = async (): Promise<void> => {
    await refetch();
  };

  return { templateList: data, templateListLoading: isLoading, fetchReadTemplateList };
};

export default useReadTemplateList;
