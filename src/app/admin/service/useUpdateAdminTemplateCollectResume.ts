import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { adminTemplateKeys } from '@/app/admin/constant/adminQueryKeys';
import type { AdminTemplateCollectJob } from '@/app/admin/interface/AdminTemplateCollectJob';

/**
 * 이어 받기 훅 (PATCH /api/admin/template-collect/{collectJobId}/resume). 받기 실패 작업을 받는 중으로 돌리고 실패 정보를 비운다. 남은 것부터 받는다.
 * 다른 템플릿을 받는 중이면 서버가 TEMPLATE_COLLECT_BUSY 로 거절한다. 실제로 받는 일은 확장 프로그램이 하므로 성공하면 받기 시작을 보낸다(TemplateCollectUtils).
 */
const useUpdateAdminTemplateCollectResume = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);

  const fetchUpdateAdminTemplateCollectResume = async (collectJobId: number): Promise<ApiResponse<AdminTemplateCollectJob | null>> => {
    setLoading(true);
    try {
      const res = await api.patch<ApiResponse<AdminTemplateCollectJob | null>>(`/api/admin/template-collect/${collectJobId}/resume`);

      if (res.data.code === API_CODE.OK) {
        await queryClient.invalidateQueries({ queryKey: adminTemplateKeys.all });
      }

      return res.data;
    } catch (err) {
      return toApiResponse<AdminTemplateCollectJob>(err);
    } finally {
      setLoading(false);
    }
  };

  return { updateAdminTemplateCollectResumeLoading: loading, fetchUpdateAdminTemplateCollectResume };
};

export default useUpdateAdminTemplateCollectResume;
