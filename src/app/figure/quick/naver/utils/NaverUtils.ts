import type { QuickRegisterProduct } from '@/app/figure/quick/common/interface/QuickRegisterPayload';
import { toKstDay } from '@/app/figure/quick/common/utils/QuickRegisterUtils';
import type { NaverProduct } from '@/app/figure/quick/naver/interface/NaverProduct';
import { convertNaverHtml } from '@/app/figure/quick/naver/utils/NaverHtmlUtils';

/** 네이버 값 → 공통 상품 값 (날짜는 한국 날짜, 설명은 공지 + 설명을 에디터 HTML 로) */
export const toNaverQuickProduct = (pageUrl: string, data: NaverProduct): QuickRegisterProduct => {
  const deadline = data.saleEndDate ? toKstDay(data.saleEndDate) : null;
  const deliveryMonth = data.deliveryEndDate ? toKstDay(data.deliveryEndDate).startOf('month') : null;

  return {
    name: data.name,
    price: data.salePrice,
    pageUrl: pageUrl,
    storeName: data.storeName,
    makerName: data.manufacturerName,
    deadline: deadline,
    deliveryMonth: deliveryMonth,
    descriptionHtml: convertNaverHtml(data.noticeHtml) + convertNaverHtml(data.descriptionHtml),
    thumbnail: data.thumbnail,
    images: data.images,
  };
};
