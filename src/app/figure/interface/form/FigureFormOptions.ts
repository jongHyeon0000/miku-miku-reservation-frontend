import type { FigureTypeGroup } from '@/app/category/figure-type/interface/FigureTypeGroup';
import type { GenreCharacterGroup } from '@/app/category/genre-character/interface/GenreCharacterGroup';
import type { MakerGroup } from '@/app/category/maker/interface/MakerGroup';
import type { SeriesGroup } from '@/app/category/series/interface/SeriesGroup';
import type { ShopGroup } from '@/app/category/shop/interface/ShopGroup';

/** 상품 폼과 상세가 쓰는 분류 선택지 묶음 (5개 축) */
export interface FigureFormOptions {
  /** 판매처 채널 > 스토어 */
  shops: ShopGroup[];

  /** 종류 > 하위 종류 */
  types: FigureTypeGroup[];

  /** 시리즈 그룹 > 시리즈 */
  series: SeriesGroup[];

  /** 장르 > 캐릭터 */
  genres: GenreCharacterGroup[];

  /** 제조사 상위 > 제조사 */
  makers: MakerGroup[];
}
