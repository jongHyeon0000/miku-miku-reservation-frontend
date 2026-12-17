import type { Meta, StoryObj } from '@storybook/react-vite'
import { List, ListItemText } from '@mui/material'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import CommonFilterMenu from '@/app/common/component/CommonFilterMenu'
import useFilterMenu from '@/app/common/hook/useFilterMenu'
import { FilterButton, FilterColumn, FilterItem } from '@/app/common/style/CommonFilter.style'

/** 견본 하나의 값: 버튼 글자와 목록 글자 */
interface FilterMenuSample {
  buttonLabel: string
  itemLabels: string[]
}

/** 버튼을 누르면 목록 틀이 버튼 아래에 버튼 폭으로 뜨는 견본 (열림 상태는 useFilterMenu) */
const FilterMenuDemo = ({ sample }: { sample: FilterMenuSample }) => {
  const menu = useFilterMenu()

  return (
    <>
      <FilterButton variant="outlined" color="inherit" endIcon={<ArrowDropDownIcon />} onClick={(e) => menu.openMenu(e.currentTarget)}>
        {sample.buttonLabel}
      </FilterButton>
      <CommonFilterMenu menu={menu}>
        <FilterColumn>
          <List disablePadding>
            {sample.itemLabels.map((itemLabel, index) => (
              <FilterItem key={itemLabel} selected={index === 0} onClick={menu.closeMenu}>
                <ListItemText primary={itemLabel} />
              </FilterItem>
            ))}
          </List>
        </FilterColumn>
      </CommonFilterMenu>
    </>
  )
}

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 필터 목록 틀을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta<typeof FilterMenuDemo> = {
  title: '공통 컴포넌트/필터 목록 틀 [CommonFilterMenu.tsx]',
  component: FilterMenuDemo,
  argTypes: {
    sample: { name: '버튼과 목록 글자' },
  },
}

export default meta

type Story = StoryObj<typeof FilterMenuDemo>

/** 한 줄 목록 필터(common/component/CommonFlatFilter.tsx)의 목록. 상품 배송월, 정렬, 검색 줄의 검색 대상이 같이 쓴다. 목록이 버튼 폭에 맞는다 */
export const FlatFilterMenu: Story = {
  name: '커뮤니티 목록 > 검색 줄 > 검색 대상 목록',
  args: {
    sample: { buttonLabel: '제목+내용', itemLabels: ['제목+내용', '제목', '내용', '작성자'] },
  },
}

/** 상품 목록 분류 필터(figure/component/filter/FigureCategoryFilter.tsx)의 상위 목록. 하위 목록은 앱에서만 옆에 뜬다 */
export const CategoryFilterMenu: Story = {
  name: '상품 목록 > 필터 줄 > 분류 상위 목록',
  args: {
    sample: { buttonLabel: '판매처 전체', itemLabels: ['판매처 전체', '국내 쇼핑몰', '해외 쇼핑몰'] },
  },
}

/** 글 쓰기 탭 선택(community/component/form/PostTabSelect.tsx)의 목록. 앱에서는 제목 칸과 같은 입력칸 아래에 그 칸 폭으로 뜬다 */
export const PostTabSelectMenu: Story = {
  name: '글 쓰기 > 제목 칸 왼쪽 > 탭 목록',
  args: {
    sample: { buttonLabel: '일반', itemLabels: ['일반', '공지', '템플릿 신청'] },
  },
}
