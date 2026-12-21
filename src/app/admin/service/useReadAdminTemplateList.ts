import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { adminTemplateKeys } from '@/app/admin/constant/adminQueryKeys';
import { TEMPLATE_COLLECT_POLL_INTERVAL } from '@/app/admin/constant/templateCollect';
import type { AdminTemplateGroup } from '@/app/admin/interface/AdminTemplateGroup';
import type { CategoryAxisKey } from '@/app/category/common/constant/categoryAxes';

/** 사진 받는 중인 템플릿이 있는지 (있으면 받은 수가 바뀌므로 다시 읽는다) */
const hasCollecting = (res: ApiResponse<AdminTemplateGroup[] | null> | undefined) => {
  if (!res || !res.data) {
    return false;
  }

  return res.data.some((group) => group.status === 'COLLECTING');
};

/**
 * 관리자 템플릿 줄 목록 조회 훅 (GET /api/admin/template/{type}). 기본(기타) 상위를 뺀 템플릿이 이름순으로 온다.
 * 사진 받는 중인 템플릿이 있으면 상태 버튼의 받은 수가 바뀌므로 2초마다 다시 읽는다.
 */
const useReadAdminTemplateList = (type: CategoryAxisKey) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: adminTemplateKeys.list(type),
    refetchInterval: (query) => (hasCollecting(query.state.data) ? TEMPLATE_COLLECT_POLL_INTERVAL : false),
    queryFn: async (): Promise<ApiResponse<AdminTemplateGroup[] | null>> => {
      try {
        const res = await api.get<ApiResponse<AdminTemplateGroup[] | null>>(`/api/admin/template/${type}`);
        return res.data;
      } catch (err) {
        return toApiResponse<AdminTemplateGroup[]>(err);
      }
    },
  });

  const fetchReadAdminTemplateList = async (): Promise<void> => {
    await refetch();
  };

  return { adminTemplateList: data, adminTemplateListLoading: isLoading, fetchReadAdminTemplateList };
};

export default useReadAdminTemplateList;
