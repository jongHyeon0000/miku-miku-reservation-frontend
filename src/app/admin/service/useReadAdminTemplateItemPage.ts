import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { adminTemplateKeys } from '@/app/admin/constant/adminQueryKeys';
import type { AdminTemplateItem } from '@/app/admin/interface/AdminTemplateItem';
import type { CategoryAxisKey } from '@/app/category/common/constant/categoryAxes';
import type { PageData } from '@/app/common/interface/PageData';

/**
 * 템플릿 줄을 펼쳤을 때 항목 한 쪽 조회 훅 (GET /api/admin/template/{type}/{groupId}/items?page=). 기본(기타) 하위를 뺀 항목이 7개씩 온다.
 * enabled 가 false 면 읽지 않는다(줄을 펼치지 않았을 때).
 */
const useReadAdminTemplateItemPage = (type: CategoryAxisKey, groupId: number, page: number, enabled: boolean = true) => {
  const { data, refetch } = useQuery({
    queryKey: adminTemplateKeys.items(type, groupId, page),
    enabled: enabled,
    queryFn: async (): Promise<ApiResponse<PageData<AdminTemplateItem> | null>> => {
      try {
        const res = await api.get<ApiResponse<PageData<AdminTemplateItem> | null>>(`/api/admin/template/${type}/${groupId}/items`, {
          params: { page: page },
        });
        return res.data;
      } catch (err) {
        return toApiResponse<PageData<AdminTemplateItem>>(err);
      }
    },
  });

  const fetchReadAdminTemplateItemPage = async (): Promise<void> => {
    await refetch();
  };

  return { adminTemplateItemPage: data, fetchReadAdminTemplateItemPage };
};

export default useReadAdminTemplateItemPage;
