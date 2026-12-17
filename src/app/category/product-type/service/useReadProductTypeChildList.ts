import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { productTypeKeys } from '@/app/category/product-type/constant/productTypeQueryKeys';
import { CATEGORY_PAGE_SIZE } from '@/app/category/common/constant/categoryPage';
import type { ProductTypeItem } from '@/app/category/product-type/interface/ProductTypeItem';
import type { PageData } from '@/app/common/interface/PageData';

/**
 * 종류 하위 목록 조회 훅 (GET /api/template/product-type)
 * 상위(groupId)와 페이지 번호마다 결과가 따로 보관된다.
 * enabled 가 false 면 읽지 않는다(상위가 하나도 없을 때).
 */
const useReadProductTypeChildList = (groupId: number, page: number, enabled: boolean = true) => {
  const { data, isLoading, refetch } = useQuery({
    queryKey: productTypeKeys.page(groupId, page),
    enabled: enabled,
    queryFn: async (): Promise<ApiResponse<PageData<ProductTypeItem> | null>> => {
      try {
        const res = await api.get<ApiResponse<PageData<ProductTypeItem> | null>>('/api/template/product-type', {
          params: { groupId: groupId, page: page, size: CATEGORY_PAGE_SIZE },
        });
        return res.data;
      } catch (err) {
        return toApiResponse<PageData<ProductTypeItem>>(err);
      }
    },
  });

  const fetchReadProductTypeChildList = async (): Promise<void> => {
    await refetch();
  };

  return { productTypeChildPage: data, productTypeChildLoading: isLoading, fetchReadProductTypeChildList };
};

export default useReadProductTypeChildList;
