import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/config/axios/AxiosConfig';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { toApiResponse } from '@/config/axios/utils/toApiResponse';
import { TEMPLATE_IMPORT_QUERY_KEYS } from '@/app/category/template/constant/templateQueryKeys';
import type { TemplateImportItemsTarget } from '@/app/category/template/interface/TemplateImportPreview';
import type { TemplateImportResult } from '@/app/category/template/interface/TemplateImportResult';
import { API_CODE } from '@/config/axios/constant/apiCode';

/**
 * 템플릿 항목 가져오기 훅 (POST /api/template/import-items)
 * 템플릿을 통째로가 아니라 종류마다 고른 항목(ids)만 한 번에 내 분류에 가져온다. 한 트랜잭션이라 하나라도 실패하면 아무것도 들어가지 않는다.
 * 가져온 항목의 id 는 보낸 id 그대로다. 성공하면 보낸 종류들의 키(분류 목록, 상품 폼의 선택지)를 울리고, 다시 읽을 때까지 기다린다.
 */
const useImportTemplateItems = () => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState<boolean>(false);

  const fetchImportTemplateItems = async (items: TemplateImportItemsTarget[]): Promise<ApiResponse<TemplateImportResult | null>> => {
    setLoading(true);

    try {
      const res = await api.post<ApiResponse<TemplateImportResult | null>>('/api/template/import-items', { items: items });

      if (res.data.code === API_CODE.OK) {
        const keys = items.flatMap((item) => TEMPLATE_IMPORT_QUERY_KEYS[item.templateType]);
        await Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey: queryKey })));
      }

      return res.data;
    } catch (err) {
      return toApiResponse<TemplateImportResult>(err);
    } finally {
      setLoading(false);
    }
  };

  return { importTemplateItemsLoading: loading, fetchImportTemplateItems };
};

export default useImportTemplateItems;
