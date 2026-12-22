import { useState } from 'react';

/** useFilterMenu 가 돌려주는 값. CommonFilterMenu 에 그대로 넘긴다 */
export type FilterMenu = ReturnType<typeof useFilterMenu>;

/**
 * 버튼(칸)을 누르면 아래에 뜨는 필터 목록의 열림 상태 훅 (한 줄 목록 필터, 분류 필터, 글 쓰기 탭 선택이 같이 쓴다).
 * 열 때 버튼 폭을 한 번 재서 목록의 최소 폭으로 두고, 닫혀도 지우지 않는다(닫히는 효과 동안 목록 폭이 바뀌지 않게).
 * 화면은 그리지 않고, 목록 틀은 CommonFilterMenu 가 그린다.
 */
const useFilterMenu = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [listMinWidth, setListMinWidth] = useState<number | undefined>(undefined);

  const openMenu = (target: HTMLElement) => {
    setListMinWidth(target.getBoundingClientRect().width);
    setAnchorEl(target);
  };

  const closeMenu = () => {
    setAnchorEl(null);
  };

  return { anchorEl, listMinWidth, openMenu, closeMenu };
};

export default useFilterMenu;
