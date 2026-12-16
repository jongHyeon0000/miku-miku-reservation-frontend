import type { Meta, StoryObj } from '@storybook/react-vite'
import { List, ListItemText } from '@mui/material'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import SearchIcon from '@mui/icons-material/Search'
import { FilterButton, FilterColumn, FilterDot, FilterItem, FilterResetButton, FilterSearchInput, FilterSubColumn } from '@/app/common/style/CommonFilter.style'
import { Row } from '@/app/common/style/CommonLayout.style'

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 필터 모양을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta = {
  title: '공통 스타일/필터 [CommonFilter.style.tsx]',
}

export default meta

type Story = StoryObj

/** 상품 목록 필터 줄의 분류 버튼(figure/component/filter/FigureCategoryFilter.tsx). 고른 값이 있으면 금색 테두리, 글자, 점 */
export const FigureFilterButtons: Story = {
  name: '상품 목록 > 필터 줄 > 분류 버튼',
  render: () => (
    <Row>
      <FilterButton variant="outlined" color="inherit" endIcon={<ArrowDropDownIcon />}>
        종류 전체
      </FilterButton>
      <FilterButton variant="outlined" color="inherit" filled endIcon={<ArrowDropDownIcon />}>
        판매처
        <FilterDot />
      </FilterButton>
    </Row>
  ),
}

/** 분류 버튼을 눌렀을 때 뜨는 상위 목록과, 상위에 마우스를 올리면 옆에 뜨는 하위 목록. 실제로는 팝오버(FilterPopover) 안에 뜬다. 프로필 팝오버 카드(CommonProfile.style)가 이 면과 팝오버를 이어받는다 */
export const FigureFilterColumns: Story = {
  name: '상품 목록 > 필터 줄 > 펼친 분류 목록',
  render: () => (
    <Row>
      <FilterColumn>
        <List disablePadding>
          <FilterItem>
            <ListItemText primary="판매처 전체" />
          </FilterItem>
          <FilterItem open>
            <ListItemText primary="국내 쇼핑몰" />
            <ChevronRightIcon fontSize="small" color="primary" />
          </FilterItem>
          <FilterItem>
            <ListItemText primary="해외 쇼핑몰" />
            <ChevronRightIcon fontSize="small" color="disabled" />
          </FilterItem>
        </List>
      </FilterColumn>
      <FilterSubColumn>
        <List disablePadding>
          <FilterItem selected>
            <ListItemText primary="애니메이트" />
          </FilterItem>
          <FilterItem>
            <ListItemText primary="게이머즈" />
          </FilterItem>
        </List>
      </FilterSubColumn>
    </Row>
  ),
}

/** 검색 줄(common/component/CommonSearchBar.tsx)의 검색어 칸. 커뮤니티 목록과 템플릿 창이 같이 쓴다. 누르고 있으면 금색 테두리 */
export const SearchBarSearchInput: Story = {
  name: '커뮤니티 목록, 템플릿 창 > 검색 줄 > 검색어 칸',
  render: () => <FilterSearchInput placeholder="검색어를 입력하세요." endAdornment={<SearchIcon />} />,
}

/** 템플릿 가져오기 창에서 검색된 항목 칩에 마우스를 올리면 뜨는 목록 카드(category/template/component/TemplateFoundItems.tsx). 카드와 항목 줄 바탕만 보인다 */
export const TemplateFoundList: Story = {
  name: '템플릿 창 > 검색된 항목 > 목록 카드',
  render: () => (
    <FilterColumn>
      <List disablePadding>
        <FilterItem>
          <ListItemText primary="네네코 마시로" />
        </FilterItem>
        <FilterItem>
          <ListItemText primary="시라유키 히나" />
        </FilterItem>
      </List>
    </FilterColumn>
  ),
}

/** 상품 목록 필터 줄 맨 오른쪽의 필터 초기화(figure/component/filter/FigureFilterBar.tsx). 흐린 글자와 선, 마우스를 올리면 금색 */
export const FigureFilterReset: Story = {
  name: '상품 목록 > 필터 줄 > 필터 초기화',
  render: () => (
    <FilterResetButton variant="outlined" color="inherit">
      필터 초기화
    </FilterResetButton>
  ),
}

/** 검색 줄(common/component/CommonSearchBar.tsx) 맨 오른쪽의 초기화. 커뮤니티 목록과 템플릿 창이 같이 쓴다. 검색 조건을 떼고 전체 목록으로 */
export const SearchBarReset: Story = {
  name: '커뮤니티 목록, 템플릿 창 > 검색 줄 > 초기화',
  render: () => (
    <FilterResetButton variant="outlined" color="inherit">
      초기화
    </FilterResetButton>
  ),
}

/** 상단 메뉴 알림 팝오버(notification/component/NotificationPopover.tsx)의 카드. 필터 목록 카드와 같은 보라색 면, 선, 모서리, 그림자(앱에서는 폭 360으로 넓히고 머리와 목록을 세로로 쌓는다) */
export const NotificationPopoverCard: Story = {
  name: '상단 메뉴 > 알림 팝오버 > 카드',
  render: () => (
    <FilterColumn>
      <List disablePadding>
        <FilterItem>
          <ListItemText primary="새 예산 기간이 시작됐어요." />
        </FilterItem>
      </List>
    </FilterColumn>
  ),
}
