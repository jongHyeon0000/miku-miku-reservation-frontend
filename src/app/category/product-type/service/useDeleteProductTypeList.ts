import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { productTypeKeys } from '@/app/category/product-type/constant/productTypeQueryKeys';
import { figureKeys } from '@/app/figure/constant/figureQueryKeys';
import { API_CODE } from '@/config/axios/constant/apiCode';

/**
 * 종류 하위 여러 개 삭제 훅 (DELETE /api/template/product-type, 본문 { productTypeIds })
 * 하나라도 지울 수 없으면 서버가 전부 취소한다. 지운 항목을 쓰던 상품은 서버가 '기타'로 옮긴다. 성공하면 종류 목록과 상품 쪽을 낡았다고 알린다.
 */
const useDeleteProductTypeList = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);

  const fetchDeleteProductTypeList = async (productTypeIds: number[]): Promise<ApiResponse<null>> => {
    setLoading(true);
    try {
      const res = await api.delete<ApiResponse<null>>('/api/template/product-type', { data: { productTypeIds: productTypeIds } });

      if (res.data.code === API_CODE.OK) {
        await queryClient.invalidateQueries({ queryKey: productTypeKeys.groupAll() });
        await queryClient.invalidateQueries({ queryKey: productTypeKeys.pageAll() });
        await queryClient.invalidateQueries({ queryKey: figureKeys.all });
      }

      return res.data;
    } catch (err) {
      return toApiResponse<null>(err);
    } finally {
      setLoading(false);
    }
  };

  return { deleteProductTypeListLoading: loading, fetchDeleteProductTypeList };
};

export default useDeleteProductTypeList;
