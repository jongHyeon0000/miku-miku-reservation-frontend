import type { QuickRegisterImage } from '@/app/figure/quick/common/interface/QuickRegisterPayload';

/** 네이버 스토어에서 뽑은 상품 값. 확장은 변환하지 않고 보낸다(날짜는 UTC, 설명은 네이버 SE HTML 그대로) */
export interface NaverProduct {
  /** 상품명 */
  name: string;

  /** 판매가(원) */
  salePrice: number;

  /** 스토어 이름 */
  storeName: string;

  /** 제조사 이름. 없으면 null */
  manufacturerName: string | null;

  /** 예약 마감 시각(UTC). 없으면 null */
  saleEndDate: string | null;

  /** 배송 예정 끝 시각(UTC). 예약 상품이 아니면 null */
  deliveryEndDate: string | null;

  /** 스토어 공지(배너 영역) HTML. 없으면 빈 글자 */
  noticeHtml: string;

  /** 상품 설명 HTML. 없으면 빈 글자 */
  descriptionHtml: string;

  /** 대표 이미지 */
  thumbnail: QuickRegisterImage;

  /** 공지와 설명 안 이미지 */
  images: QuickRegisterImage[];
}
