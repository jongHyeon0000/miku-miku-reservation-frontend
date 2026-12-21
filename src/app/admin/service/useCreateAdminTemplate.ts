import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { adminTemplateKeys } from '@/app/admin/constant/adminQueryKeys';
import type { AdminTemplateImportRequestBody } from '@/app/admin/interface/AdminTemplateImportRequestBody';
import type { AdminTemplateImportResult } from '@/app/admin/interface/AdminTemplateImportResult';
import { templateKeys } from '@/app/category/template/constant/templateQueryKeys';

/**
 * JSON 으로 템플릿 넣기 훅 (POST /api/admin/template). 붙여넣은 JSON 을 검사(checkTemplateJson)를 통과한 모양 그대로 보내면 템플릿(상위), 기본 하위(기타), 항목, 나무위키 주소가 들어간다.
 * 사진은 받지 않으므로 응답을 받기 작업 만들기(useCreateAdminTemplateCollect)에 그대로 넘긴다. 검사에 걸리면 문구가 줄바꿈으로 여럿 온다.
 */
const useCreateAdminTemplate = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);

  const fetchCreateAdminTemplate = async (body: AdminTemplateImportRequestBody): Promise<ApiResponse<AdminTemplateImportResult | null>> => {
    setLoading(true);
    try {
      const res = await api.post<ApiResponse<AdminTemplateImportResult | null>>('/api/admin/template', body);

      if (res.data.code === API_CODE.OK) {
        await queryClient.invalidateQueries({ queryKey: adminTemplateKeys.all });
        await queryClient.invalidateQueries({ queryKey: templateKeys.all });
      }

      return res.data;
    } catch (err) {
      return toApiResponse<AdminTemplateImportResult>(err);
    } finally {
      setLoading(false);
    }
  };

  return { createAdminTemplateLoading: loading, fetchCreateAdminTemplate };
};

export default useCreateAdminTemplate;
