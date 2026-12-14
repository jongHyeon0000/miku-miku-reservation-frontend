import type { FigureTypeGroup } from '@/app/category/figure-type/interface/FigureTypeGroup';
import type { GenreCharacterGroup } from '@/app/category/genre-character/interface/GenreCharacterGroup';
import type { MakerGroup } from '@/app/category/maker/interface/MakerGroup';
import type { SeriesGroup } from '@/app/category/series/interface/SeriesGroup';
import type { ShopGroup } from '@/app/category/shop/interface/ShopGroup';
import type { FigurePickItem } from '@/app/figure/interface/form/FigurePickItem';
import { toPickItems } from '@/app/figure/utils/FigureUtils';
import { WELCOME_INTRO_FIGURE_SOURCES } from '@/app/welcome-intro/constant/welcomeIntroFigureSource';

/**
* 소개 화면 데모에 쓰는 분류 목데이터 (서버가 주는 모양 그대로).
* 종류, 판매처, 시리즈, 제조사는 원본 상품(welcomeIntroFigureSource)에 맞춰 정해 둔 것이고, 제조사도 원본에 맞춰 정해 두고, 장르·캐릭터는 원본에서 뽑는다.
* 상품 목데이터(welcomeIntroFigures)가 이 분류를 가리키므로 id 를 같이 쓴다.
* */

const item = (id: number, name: string, groupId: number) => ({ id, name, groupId, isDefault: false });

const group = (id: number, name: string, children: ReturnType<typeof item>[]) => ({ id, name, children, isDefault: false });

const unique = (values: string[]): string[] => [...new Set(values)];

/** 종류 (원본의 종류가 스케일이면 이름에 1/7 이 있는지로 나눈다) */
export const WELCOME_INTRO_FIGURE_TYPE_GROUPS: FigureTypeGroup[] = [
  group(1, '스케일', [item(11, '1/7 스케일', 1), item(14, '기타 스케일', 1)]),
  group(2, '넨도로이드', [item(21, '기본형', 2)]),
];

/** 판매처 */
export const WELCOME_INTRO_SHOP_GROUPS: ShopGroup[] = [group(4, '국내 스토어', [item(41, '네이버스토어', 4), item(42, '코믹스아트', 4)])];

/** 시리즈 (한정판 모음은 사용자가 직접 만든 분류의 예) */
export const WELCOME_INTRO_SERIES_GROUPS: SeriesGroup[] = [
  group(6, '한정판 모음', [item(61, '특전·한정', 6), item(62, '재판', 6)]),
  group(7, '정규 발매', [item(71, '일반 예약', 7)]),
];

/** 장르·캐릭터 (상품 카드의 장르 글자가 상위 이름을 쓴다). id 는 장르 8부터, 캐릭터는 장르마다 10 단위로 시작해 나온 순서대로 */
export const WELCOME_INTRO_CHARACTER_GROUPS: GenreCharacterGroup[] = unique(WELCOME_INTRO_FIGURE_SOURCES.map((source) => source.genre)).map(
  (genre, genreIndex) => {
    const groupId = 8 + genreIndex;
    const names = unique(WELCOME_INTRO_FIGURE_SOURCES.filter((source) => source.genre === genre).flatMap((source) => source.character.split(', ')));
    return group(
      groupId,
      genre,
      names.map((name, nameIndex) => item(100 + genreIndex * 10 + nameIndex, name, groupId)),
    );
  },
);

/** 제조사 (상위는 백엔드 기본 데이터의 묶음을 따른다) */
export const WELCOME_INTRO_MAKER_GROUPS: MakerGroup[] = [
  group(3, '경품', [item(31, '후류', 3)]),
  group(5, '피규어', [item(51, '굿스마일', 5), item(52, '노벨 스텔라', 5), item(53, 'Lucrea', 5)]),
];

/** 등록 데모의 분류 선택 칸이 쓰는 선택지 */
export const WELCOME_INTRO_PICK_POOLS: Record<'figureType' | 'shop' | 'series' | 'maker', FigurePickItem[]> = {
  figureType: toPickItems(WELCOME_INTRO_FIGURE_TYPE_GROUPS),
  shop: toPickItems(WELCOME_INTRO_SHOP_GROUPS),
  series: toPickItems(WELCOME_INTRO_SERIES_GROUPS),
  maker: toPickItems(WELCOME_INTRO_MAKER_GROUPS),
};
