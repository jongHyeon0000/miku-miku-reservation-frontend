import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { adminTemplateKeys } from '@/app/admin/constant/adminQueryKeys';
import type { AdminTemplateSavePick } from '@/app/admin/interface/AdminTemplateSavePick';
import type { AdminTemplateSaveResult } from '@/app/admin/interface/AdminTemplateSaveResult';
import { templateKeys } from '@/app/category/template/constant/templateQueryKeys';

/**
 * 검토 저장 훅 (PUT /api/admin/template-collect/{collectJobId}). 제외하지 않은 항목의 고른 후보를 PNG 로 바꿔 공식 이미지로 넣고, 작업은 완료가 된다.
 * 사용자 쪽 템플릿 가져오기 목록의 사진도 바뀌므로 관리자 템플릿 키와 템플릿 키를 울린다.
 */
const useUpdateAdminTemplateCollect = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);

  const fetchUpdateAdminTemplateCollect = async (
    collectJobId: number,
    picks: AdminTemplateSavePick[],
  ): Promise<ApiResponse<AdminTemplateSaveResult[] | null>> => {
    setLoading(true);
    try {
      const res = await api.put<ApiResponse<AdminTemplateSaveResult[] | null>>(`/api/admin/template-collect/${collectJobId}`, { picks: picks });

      if (res.data.code === API_CODE.OK) {
        await queryClient.invalidateQueries({ queryKey: adminTemplateKeys.all });
        await queryClient.invalidateQueries({ queryKey: templateKeys.all });
      }

      return res.data;
    } catch (err) {
      return toApiResponse<AdminTemplateSaveResult[]>(err);
    } finally {
      setLoading(false);
    }
  };

  return { updateAdminTemplateCollectLoading: loading, fetchUpdateAdminTemplateCollect };
};

export default useUpdateAdminTemplateCollect;
