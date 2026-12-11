import type { MakerItem } from '@/app/category/maker/interface/MakerItem';

/** 제조사 상위 한 건 (하위 목록 포함) */
export interface MakerGroup extends MakerItem {
  /** 하위 분류 목록 (없으면 빈 배열) */
  children: MakerItem[];
}
