/** 검색 줄(CommonSearchBar)에 넣는 값. 검색 대상 값은 쓰는 곳마다 달라서 글자로 받고, 쓰는 쪽이 자기 타입으로 바꾼다 */
export interface CommonSearchValues {
  /** 검색 대상 (서버 searchType 값) */
  searchType: string;

  /** 검색어. 비어 있으면 검색 없이 전체 목록 */
  keyword: string;
}
