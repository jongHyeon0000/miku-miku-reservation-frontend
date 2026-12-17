import { useState } from 'react';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';

interface ProductTypeGroupUsage {
  /** 이 분류를 쓰고 있는 상품 수 */
  count: number;
}

/**
 * 종류 상위 삭제 전 영향 상품 수 조회 훅 (GET /api/template/product-type-group/{id}/usage)
 * 결과를 화면에 담아 두지 않고, 삭제 확인창을 띄우는 핸들러가 바로 쓰도록 반환한다.
 */
const useReadProductTypeGroupUsage = () => {
  const [loading, setLoading] = useState<boolean>(false);

  const fetchReadProductTypeGroupUsage = async (id: number): Promise<ApiResponse<ProductTypeGroupUsage | null>> => {
    setLoading(true);
    try {
      const res = await api.get<ApiResponse<ProductTypeGroupUsage | null>>(`/api/template/product-type-group/${id}/usage`);
      return res.data;
    } catch (err) {
      return toApiResponse<ProductTypeGroupUsage>(err);
    } finally {
      setLoading(false);
    }
  };

  return { productTypeGroupUsageLoading: loading, fetchReadProductTypeGroupUsage };
};

export default useReadProductTypeGroupUsage;
