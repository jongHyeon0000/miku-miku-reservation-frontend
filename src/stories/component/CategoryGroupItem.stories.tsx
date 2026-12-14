import type { Meta, StoryObj } from '@storybook/react-vite'
import { List } from '@mui/material'
import CategoryGroupItem from '@/app/category/common/component/CategoryGroupItem'

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 상위 줄을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta<typeof CategoryGroupItem> = {
  title: '분류/분류 상위 줄 [CategoryGroupItem.tsx]',
  component: CategoryGroupItem,
  /* 앱에서는 왼쪽 패널의 목록 안에 놓인다 */
  decorators: [
    (Story) => (
      <List disablePadding>
        <Story />
      </List>
    ),
  ],
  /* 조작 패널(Controls)에 보이는 칸 이름 */
  argTypes: {
    group: { name: '상위 분류' },
    selected: { name: '고름' },
    /* 함수는 입력칸으로 바꿀 수 없어서 조작 칸을 끈다 */
    onSelect: { name: '누르기', control: false },
  },
  args: {
    group: {
      id: 1,
      name: '샘플 그룹',
      isDefault: false,
      children: [
        { id: 11, name: '샘플 하위 1', isDefault: false },
        { id: 12, name: '샘플 하위 2', isDefault: false },
        { id: 13, name: '샘플 그룹 기타', isDefault: true },
      ],
    },
    selected: false,
    onSelect: () => undefined,
  },
}

export default meta

type Story = StoryObj<typeof CategoryGroupItem>

/** 카테고리 화면(5개 축 공통) 왼쪽 상위 목록의 한 줄. 이름과 하위 개수 */
export const CategoryGroupItemDefault: Story = {
  name: '카테고리 > 좌측 > 상위 줄',
}

/** 오른쪽에 하위가 펼쳐진 상위. 포인트 색 글자와 한 단계 밝은 면 */
export const CategoryGroupItemSelected: Story = {
  name: '카테고리 > 좌측 > 고른 상위 줄',
  args: {
    selected: true,
  },
}
