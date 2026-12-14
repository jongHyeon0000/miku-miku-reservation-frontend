import type { ProductTypeItem } from '@/app/category/product-type/interface/ProductTypeItem';

/** 종류 상위 한 건 (하위 목록 포함) */
export interface ProductTypeGroup extends ProductTypeItem {
  /** 하위 분류 목록 (없으면 빈 배열) */
  children: ProductTypeItem[];
}
