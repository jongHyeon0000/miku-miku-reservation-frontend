import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { adminTemplateKeys } from '@/app/admin/constant/adminQueryKeys';
import { TEMPLATE_COLLECT_POLL_INTERVAL } from '@/app/admin/constant/templateCollect';
import type { AdminTemplateCollectJob } from '@/app/admin/interface/AdminTemplateCollectJob';

/** 아직 받는 중인지 (받는 중이면 진행을 다시 읽는다) */
const isCollecting = (res: ApiResponse<AdminTemplateCollectJob | null> | undefined) => {
  if (!res || !res.data) {
    return false;
  }

  return res.data.status === 'COLLECTING';
};

/**
 * 받기 작업 진행 조회 훅 (GET /api/admin/template-collect/{collectJobId}). 진행 창과 검토 화면(종류, 확신 기준)에서 쓴다.
 * 받는 중이면 2초마다 다시 읽고, 검토 대기가 되면 멈춘다.
 * enabled 가 false 면 읽지 않는다(받기 작업이 없는 템플릿).
 */
const useReadAdminTemplateCollect = (collectJobId: number, enabled: boolean = true) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: adminTemplateKeys.collect(collectJobId),
    enabled: enabled,
    refetchInterval: (query) => (isCollecting(query.state.data) ? TEMPLATE_COLLECT_POLL_INTERVAL : false),
    queryFn: async (): Promise<ApiResponse<AdminTemplateCollectJob | null>> => {
      try {
        const res = await api.get<ApiResponse<AdminTemplateCollectJob | null>>(`/api/admin/template-collect/${collectJobId}`);
        return res.data;
      } catch (err) {
        return toApiResponse<AdminTemplateCollectJob>(err);
      }
    },
  });

  const fetchReadAdminTemplateCollect = async (): Promise<void> => {
    await refetch();
  };

  return { adminTemplateCollect: data, adminTemplateCollectLoading: isLoading, fetchReadAdminTemplateCollect };
};

export default useReadAdminTemplateCollect;
