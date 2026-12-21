import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { adminTemplateKeys } from '@/app/admin/constant/adminQueryKeys';
import type { AdminTemplateReview } from '@/app/admin/interface/AdminTemplateReview';

/**
 * 검토 카드 목록 조회 훅 (GET /api/admin/template-collect/{collectJobId}/items). 받기 항목마다 후보(점수순, 받은 사진만), 확신, 넘어간 문서, 실패 문구가 온다.
 */
const useReadAdminTemplateReviewList = (collectJobId: number) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: adminTemplateKeys.reviews(collectJobId),
    queryFn: async (): Promise<ApiResponse<AdminTemplateReview[] | null>> => {
      try {
        const res = await api.get<ApiResponse<AdminTemplateReview[] | null>>(`/api/admin/template-collect/${collectJobId}/items`);
        return res.data;
      } catch (err) {
        return toApiResponse<AdminTemplateReview[]>(err);
      }
    },
  });

  const fetchReadAdminTemplateReviewList = async (): Promise<void> => {
    await refetch();
  };

  return { adminTemplateReviewList: data, adminTemplateReviewListLoading: isLoading, fetchReadAdminTemplateReviewList };
};

export default useReadAdminTemplateReviewList;
