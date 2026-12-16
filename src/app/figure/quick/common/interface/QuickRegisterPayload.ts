import type { Dayjs } from 'dayjs';
import type { QuickRegisterSource } from '@/app/figure/quick/common/constant/quickRegister';
import type { NaverProduct } from '@/app/figure/quick/naver/interface/NaverProduct';

/** 확장이 받아 온 이미지 한 장 */
export interface QuickRegisterImage {
  /** 원래 주소 (사이트의 이미지 서버) */
  url: string;

  /** 받은 이미지(base64 data URL). 받기에 실패하면 null */
  dataUrl: string | null;
}

/** 확장이 상품 등록 화면에 보내는 값. data 는 사이트(source)마다 모양이 다르다 */
export interface QuickRegisterPayload {
  /** 우리 값인지 알아보는 표시 */
  kind: 'MIKU_QUICK_REGISTER';

  /** 어느 사이트 값인지 */
  source: QuickRegisterSource;

  /** 상품 주소 (구매 링크) */
  pageUrl: string;

  /** 사이트에서 뽑은 상품 값 */
  data: NaverProduct;
}

/** 사이트 값을 바꿔 놓은 공통 상품 값. 후보 찾기, 폼 채우기, 설명 넣기는 이 모양만 본다 */
export interface QuickRegisterProduct {
  /** 상품명 */
  name: string;

  /** 가격(원) */
  price: number;

  /** 구매 링크 */
  pageUrl: string;

  /** 판매처 이름 */
  storeName: string;

  /** 제조사 이름. 없으면 null */
  makerName: string | null;

  /** 예약 마감일 (한국 날짜). 없으면 null */
  deadline: Dayjs | null;

  /** 배송 예정월 (그달 1일). 없으면 null */
  deliveryMonth: Dayjs | null;

  /** 에디터 HTML (글, 굵게, 이미지, 그리드). 이미지는 원래 주소 */
  descriptionHtml: string;

  /** 대표 이미지 */
  thumbnail: QuickRegisterImage;

  /** 설명 안 이미지 */
  images: QuickRegisterImage[];
}
