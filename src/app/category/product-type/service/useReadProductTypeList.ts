import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { productTypeKeys } from '@/app/category/product-type/constant/productTypeQueryKeys';
import type { ProductTypeGroup } from '@/app/category/product-type/interface/ProductTypeGroup';

/**
 * 종류 목록 조회 훅 (GET /api/template/product-type-group)
 * 서버 응답을 그대로 담는다. 결과는 키 하나로 보관되어 다시 들어오면 보관된 값이 먼저 보인다.
 */
const useReadProductTypeList = () => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: productTypeKeys.groupAll(),
    queryFn: async (): Promise<ApiResponse<ProductTypeGroup[] | null>> => {
      try {
        const res = await api.get<ApiResponse<ProductTypeGroup[] | null>>('/api/template/product-type-group');
        return res.data;
      } catch (err) {
        return toApiResponse<ProductTypeGroup[]>(err);
      }
    },
  });

  const fetchReadProductTypeList = async (): Promise<void> => {
    await refetch();
  };

  return { productTypeList: data, productTypeListLoading: isLoading, fetchReadProductTypeList };
};

export default useReadProductTypeList;
