import type { QuickRegisterAxis } from '@/app/figure/quick/common/interface/QuickRegisterFlow';

export type QuickRegisterSource = (typeof QUICK_REGISTER_SOURCES)[number];

/** 빠른등록이 채우는 분류 축 */
export type QuickRegisterAxisKey = 'character' | 'productType' | 'shop' | 'maker' | 'series';

/** 확장이 앱으로 보내는 값의 kind */
export const QUICK_REGISTER_KIND = 'MIKU_QUICK_REGISTER';

/** 상품 등록 화면이 확장에 보내는 준비 신호의 kind */
export const QUICK_REGISTER_READY_KIND = 'MIKU_QUICK_REGISTER_READY';

/** 받는 사이트 (사이트 폴더가 늘면 하나씩 는다) */
export const QUICK_REGISTER_SOURCES = ['NAVER'] as const;

/** 분류 축 5개 (폼 줄 순서 = 후보 팝업 순서) */
export const QUICK_REGISTER_AXES: readonly QuickRegisterAxis[] = [
  { key: 'character', label: '장르·캐릭터', templateType: 'CHARACTER', multiple: true, optionsKey: 'characterGroups' },
  { key: 'productType', label: '종류', templateType: 'PRODUCT_TYPE', multiple: false, optionsKey: 'productTypeGroups' },
  { key: 'shop', label: '판매처', templateType: 'SHOP', multiple: false, optionsKey: 'shopGroups' },
  { key: 'maker', label: '제조사', templateType: 'MAKER', multiple: false, optionsKey: 'makerGroups' },
  { key: 'series', label: '시리즈', templateType: 'SERIES', multiple: true, optionsKey: 'seriesGroups' },
];

/** 후보로 찾는 낱말의 가장 짧은 글자 수 */
export const QUICK_REGISTER_MIN_WORD_LENGTH = 2;
