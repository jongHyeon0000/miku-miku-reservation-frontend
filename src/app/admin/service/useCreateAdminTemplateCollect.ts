import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { adminTemplateKeys } from '@/app/admin/constant/adminQueryKeys';
import type { AdminTemplateCollectJob } from '@/app/admin/interface/AdminTemplateCollectJob';
import type { AdminTemplateImportResult } from '@/app/admin/interface/AdminTemplateImportResult';

/**
 * 사진 받기 작업 만들기 훅 (POST /api/admin/template-collect). 템플릿마다 작업 하나가 생긴다. 넣기 직후와 다시 받기가 같은 API 다.
 * 실제로 받는 일은 확장 프로그램이 하므로 성공하면 확장 프로그램에 받기 시작을 보낸다(TemplateCollectUtils).
 */
const useCreateAdminTemplateCollect = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);

  const fetchCreateAdminTemplateCollect = async (request: AdminTemplateImportResult): Promise<ApiResponse<AdminTemplateCollectJob[] | null>> => {
    setLoading(true);
    try {
      const res = await api.post<ApiResponse<AdminTemplateCollectJob[] | null>>('/api/admin/template-collect', request);

      if (res.data.code === API_CODE.OK) {
        await queryClient.invalidateQueries({ queryKey: adminTemplateKeys.all });
      }

      return res.data;
    } catch (err) {
      return toApiResponse<AdminTemplateCollectJob[]>(err);
    } finally {
      setLoading(false);
    }
  };

  return { createAdminTemplateCollectLoading: loading, fetchCreateAdminTemplateCollect };
};

export default useCreateAdminTemplateCollect;
