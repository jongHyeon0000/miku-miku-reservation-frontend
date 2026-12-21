import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { adminTemplateKeys } from '@/app/admin/constant/adminQueryKeys';
import type { AdminTemplateGroup } from '@/app/admin/interface/AdminTemplateGroup';
import type { CategoryAxisKey } from '@/app/category/common/constant/categoryAxes';
import { templateKeys } from '@/app/category/template/constant/templateQueryKeys';

/**
 * 템플릿(상위) 수정 훅 (PUT /api/admin/template/{type}/{groupId}, multipart). 이름과 사진 중 보낸 것만 바뀐다.
 * 사용자 쪽 템플릿 가져오기 목록에도 이름과 사진이 나오므로 관리자 템플릿 키와 템플릿 키를 울린다.
 */
const useUpdateAdminTemplateGroup = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);

  const fetchUpdateAdminTemplateGroup = async (
    type: CategoryAxisKey,
    groupId: number,
    name: string,
    file: File | null,
  ): Promise<ApiResponse<AdminTemplateGroup | null>> => {
    /* 이름은 늘 보내고, 사진은 새로 골랐을 때만 넣는다 */
    const formData = new FormData();
    formData.append('name', name);

    if (file !== null) {
      formData.append('file', file);
    }

    setLoading(true);
    try {
      const res = await api.put<ApiResponse<AdminTemplateGroup | null>>(`/api/admin/template/${type}/${groupId}`, formData);

      if (res.data.code === API_CODE.OK) {
        await queryClient.invalidateQueries({ queryKey: adminTemplateKeys.all });
        await queryClient.invalidateQueries({ queryKey: templateKeys.all });
      }

      return res.data;
    } catch (err) {
      return toApiResponse<AdminTemplateGroup>(err);
    } finally {
      setLoading(false);
    }
  };

  return { updateAdminTemplateGroupLoading: loading, fetchUpdateAdminTemplateGroup };
};

export default useUpdateAdminTemplateGroup;
