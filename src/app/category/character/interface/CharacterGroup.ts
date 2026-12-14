import type { CharacterItem } from '@/app/category/character/interface/CharacterItem';

/** 장르·캐릭터 상위 한 건 (하위 목록 포함) */
export interface CharacterGroup extends CharacterItem {
  /** 하위 분류 목록 (없으면 빈 배열) */
  children: CharacterItem[];
}
