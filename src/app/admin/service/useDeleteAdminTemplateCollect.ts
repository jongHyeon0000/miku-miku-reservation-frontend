import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { adminTemplateKeys } from '@/app/admin/constant/adminQueryKeys';

/**
 * 받기 취소, 검토 취소 훅 (DELETE /api/admin/template-collect/{collectJobId}). 받는 중이거나 실패한 작업(받기 취소), 검토 대기 작업(검토 취소)과 받은 사진을 모두 지운다.
 * 템플릿은 다시 받기(완료)로 돌아간다. 지운 작업의 진행, 검토 키는 다시 읽으면 404 라서 목록 키만 울린다.
 */
const useDeleteAdminTemplateCollect = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);

  const fetchDeleteAdminTemplateCollect = async (collectJobId: number): Promise<ApiResponse<null>> => {
    setLoading(true);
    try {
      const res = await api.delete<ApiResponse<null>>(`/api/admin/template-collect/${collectJobId}`);

      if (res.data.code === API_CODE.OK) {
        await queryClient.invalidateQueries({ queryKey: adminTemplateKeys.listAll() });
      }

      return res.data;
    } catch (err) {
      return toApiResponse<null>(err);
    } finally {
      setLoading(false);
    }
  };

  return { deleteAdminTemplateCollectLoading: loading, fetchDeleteAdminTemplateCollect };
};

export default useDeleteAdminTemplateCollect;
