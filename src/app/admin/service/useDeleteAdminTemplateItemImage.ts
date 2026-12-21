import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { adminTemplateKeys } from '@/app/admin/constant/adminQueryKeys';
import type { CategoryAxisKey } from '@/app/category/common/constant/categoryAxes';
import { templateKeys } from '@/app/category/template/constant/templateQueryKeys';

/**
 * 템플릿 항목(하위) 사진 지우기 훅 (DELETE /api/admin/template/{type}/{groupId}/items/{itemId}/image). 사진이 없어도 서버는 성공으로 답하고, 성공해도 data 가 없다.
 * 사용자 쪽 템플릿 가져오기 목록에도 사진이 나오므로 관리자 템플릿 키와 템플릿 키를 울린다.
 */
const useDeleteAdminTemplateItemImage = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);

  const fetchDeleteAdminTemplateItemImage = async (type: CategoryAxisKey, groupId: number, itemId: number): Promise<ApiResponse<null>> => {
    setLoading(true);
    try {
      const res = await api.delete<ApiResponse<null>>(`/api/admin/template/${type}/${groupId}/items/${itemId}/image`);

      if (res.data.code === API_CODE.OK) {
        await queryClient.invalidateQueries({ queryKey: adminTemplateKeys.all });
        await queryClient.invalidateQueries({ queryKey: templateKeys.all });
      }

      return res.data;
    } catch (err) {
      return toApiResponse<null>(err);
    } finally {
      setLoading(false);
    }
  };

  return { deleteAdminTemplateItemImageLoading: loading, fetchDeleteAdminTemplateItemImage };
};

export default useDeleteAdminTemplateItemImage;
