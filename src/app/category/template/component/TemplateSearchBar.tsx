import { Controller, useForm } from 'react-hook-form';
import SearchIcon from '@mui/icons-material/Search';
import CommonFlatFilter from '@/app/common/component/CommonFlatFilter';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { FilterResetButton, FilterSearchInput } from '@/app/common/style/CommonFilter.style';
import { TEMPLATE_SEARCH_TYPE_OPTIONS, type TemplateSearchType } from '@/app/category/template/constant/templateSearchTypes';
import type { TemplateSearchValues } from '@/app/category/template/interface/TemplateSearchValues';
import { styled } from '@mui/material/styles';

interface TemplateSearchBarProps {
  /** 지금 걸린 검색 조건 (칸의 처음 값) */
  value: TemplateSearchValues;

  /** 검색 버튼이나 Enter 를 눌렀을 때 */
  onSearch: (values: TemplateSearchValues) => void;

  /** 초기화 버튼을 눌렀을 때 */
  onReset: () => void;
}

/**
 * 템플릿 가져오기 창의 탭 아래 검색 줄. 검색 대상(템플릿+항목, 템플릿, 항목)을 고르고 검색어를 넣는다.
 * 대상을 바꾸는 것만으로는 검색하지 않고, 검색 버튼이나 Enter 를 눌러야 검색한다. 커뮤니티 검색 줄(PostSearchBar)과 같은 모양이다.
 */
const TemplateSearchBar = ({ value, onSearch, onReset }: TemplateSearchBarProps) => {
  const { control, register, handleSubmit } = useForm<TemplateSearchValues>({ defaultValues: value });

  return (
    <SearchForm noValidate onSubmit={handleSubmit(onSearch)}>
      <Controller
        name="searchType"
        control={control}
        render={({ field }) => (
          <CommonFlatFilter
            options={TEMPLATE_SEARCH_TYPE_OPTIONS}
            value={field.value}
            onChange={(next) => field.onChange(next as TemplateSearchType)}
          />
        )}
      />
      <FilterSearchInput
        placeholder="검색어를 입력하세요"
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

/** 검색 줄. 칸 사이는 Row 와 같은 간격이고, 아래 목록과는 탭 줄(UnderlineTabs)처럼 줄이 스스로 띄운다 */
const SearchForm = styled('form')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  marginBottom: theme.spacing(2),
}));

export default TemplateSearchBar;
