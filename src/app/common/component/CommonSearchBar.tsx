import { Controller, useForm } from 'react-hook-form';
import SearchIcon from '@mui/icons-material/Search';
import CommonFlatFilter from '@/app/common/component/CommonFlatFilter';
import type { CommonSearchValues } from '@/app/common/interface/CommonSearchValues';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { FilterResetButton, FilterSearchInput } from '@/app/common/style/CommonFilter.style';
import { styled } from '@mui/material/styles';

/** 검색 대상 하나 */
interface CommonSearchTypeOption {
  value: string;
  label: string;
}

interface CommonSearchBarProps {
  /** 고를 수 있는 검색 대상 (예: 제목+내용, 제목) */
  options: readonly CommonSearchTypeOption[];

  /** 지금 걸린 검색 조건 (칸의 처음 값) */
  value: CommonSearchValues;

  /** 검색 버튼이나 Enter 를 눌렀을 때 */
  onSearch: (values: CommonSearchValues) => void;

  /** 초기화 버튼을 눌렀을 때 */
  onReset: () => void;
}

/**
 * 검색 줄 (커뮤니티 목록 제목 줄 오른쪽, 템플릿 가져오기 창 탭 아래). 검색 대상을 고르고 검색어를 넣는다.
 * 대상을 바꾸는 것만으로는 검색하지 않고, 검색 버튼이나 Enter 를 눌러야 검색한다. 맨 오른쪽 초기화는 상품 목록의 필터 초기화와 같은 모양이다.
 * 줄 바깥 여백은 갖지 않는다(놓이는 곳이 정한다).
 */
const CommonSearchBar = ({ options, value, onSearch, onReset }: CommonSearchBarProps) => {
  const { control, register, handleSubmit } = useForm<CommonSearchValues>({ defaultValues: value });

  return (
    <SearchForm noValidate onSubmit={handleSubmit(onSearch)}>
      <Controller
        name="searchType"
        control={control}
        render={({ field }) => <CommonFlatFilter options={options} value={field.value} onChange={(next) => field.onChange(next)} />}
      />
      <FilterSearchInput
        placeholder="검색어를 입력하세요."
        endAdornment={<SearchIcon />}
        inputRef={register('keyword').ref}
        {...register('keyword')}
      />
      <TonalButton type="submit">검색</TonalButton>
      <FilterResetButton variant="outlined" color="inherit" onClick={onReset}>
        초기화
      </FilterResetButton>
    </SearchForm>
  );
};

export default CommonSearchBar;

/** ───────── styles ───────── */

/** 검색 줄. 칸 사이는 Row 와 같은 간격이다 */
const SearchForm = styled('form')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
}));
