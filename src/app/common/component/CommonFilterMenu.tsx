import type { ReactNode } from 'react';
import { FilterPopover } from '@/app/common/style/CommonFilter.style';
import type { FilterMenu } from '@/app/common/hook/useFilterMenu';

interface CommonFilterMenuProps {
  /** 열림 상태 (useFilterMenu 가 돌려준 값) */
  menu: FilterMenu;

  /** 목록 카드 (FilterColumn 등) */
  children: ReactNode;
}

/**
 * 필터 버튼 아래 왼쪽에 붙어 뜨는 목록 틀 (한 줄 목록 필터, 분류 필터, 글 쓰기 탭 선택).
 * 목록은 버튼과 같은 폭에서 시작하고, 글자가 더 길 때만 넓어진다. 닫히는 동안에도 폭이 그대로다.
 */
const CommonFilterMenu = ({ menu, children }: CommonFilterMenuProps) => {
  return (
    <FilterPopover
      open={menu.anchorEl !== null}
      anchorEl={menu.anchorEl}
      onClose={menu.closeMenu}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      slotProps={{ paper: { style: { minWidth: menu.listMinWidth } } }}
    >
      {children}
    </FilterPopover>
  );
};

export default CommonFilterMenu;
