import { List, ListItemText } from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import CommonFilterMenu from '@/app/common/component/CommonFilterMenu';
import useFilterMenu from '@/app/common/hook/useFilterMenu';
import { FilterButton, FilterColumn, FilterItem } from '@/app/common/style/CommonFilter.style';

interface CommonFlatFilterOption {
  value: string;
  label: string;
}

interface CommonFlatFilterProps {
  /** 맨 위 "전체" 항목의 이름 (예: "배송월 전체"). 없으면 전체 항목 없이 항상 하나가 선택된다(정렬) */
  allLabel?: string;

  /** 고를 수 있는 값 */
  options: readonly CommonFlatFilterOption[];

  /** 지금 고른 값. 전체이면 null */
  value: string | null;

  /** 값을 골랐을 때 (null 이면 "전체") */
  onChange: (value: string | null) => void;
}

/**
 * 한 줄 목록에서 하나를 고르는 필터 칸 (상품의 배송월, 정렬, 게시판 검색 대상).
 * 분류 필터(FigureCategoryFilter)와 같은 버튼과 목록 모양을 쓰고, 목록은 공통 목록 틀(CommonFilterMenu)로 띄운다.
 */
const CommonFlatFilter = ({ allLabel, options, value, onChange }: CommonFlatFilterProps) => {
  const menu = useFilterMenu();

  const handleFilterSelect = (next: string | null) => {
    onChange(next);
    menu.closeMenu();
  };

  return (
    <>
      <FilterButton
        variant="outlined"
        color="inherit"
        filled={allLabel !== undefined && value !== null}
        endIcon={<ArrowDropDownIcon />}
        onClick={(e) => menu.openMenu(e.currentTarget)}
      >
        {options.find((option) => option.value === value)?.label ?? allLabel}
      </FilterButton>

      <CommonFilterMenu menu={menu}>
        <FilterColumn>
          <List disablePadding>
            {allLabel !== undefined && (
              <FilterItem selected={value === null} onClick={() => handleFilterSelect(null)}>
                <ListItemText primary={allLabel} />
              </FilterItem>
            )}
            {options.map((option) => (
              <FilterItem key={option.value} selected={option.value === value} onClick={() => handleFilterSelect(option.value)}>
                <ListItemText primary={option.label} />
              </FilterItem>
            ))}
          </List>
        </FilterColumn>
      </CommonFilterMenu>
    </>
  );
};

export default CommonFlatFilter;
