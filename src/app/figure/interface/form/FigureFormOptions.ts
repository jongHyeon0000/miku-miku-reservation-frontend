import type { ProductTypeGroup } from '@/app/category/product-type/interface/ProductTypeGroup';
import type { CharacterGroup } from '@/app/category/character/interface/CharacterGroup';
import type { MakerGroup } from '@/app/category/maker/interface/MakerGroup';
import type { SeriesGroup } from '@/app/category/series/interface/SeriesGroup';
import type { ShopGroup } from '@/app/category/shop/interface/ShopGroup';

/** 상품 폼과 상세가 쓰는 분류 선택지 묶음 (5개 축) */
export interface FigureFormOptions {
  /** 판매처 그룹 > 판매처 */
  shopGroups: ShopGroup[];

  /** 종류 그룹 > 종류 */
  productTypeGroups: ProductTypeGroup[];

  /** 시리즈 그룹 > 시리즈 */
  seriesGroups: SeriesGroup[];

  /** 장르 > 캐릭터 */
  characterGroups: CharacterGroup[];

  /** 제조사 그룹 > 제조사 */
  makerGroups: MakerGroup[];
}
