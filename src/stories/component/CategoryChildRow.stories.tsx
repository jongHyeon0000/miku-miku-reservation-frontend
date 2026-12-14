import type { Meta, StoryObj } from '@storybook/react-vite'
import CategoryChildRow from '@/app/category/common/component/CategoryChildRow'

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 하위 줄을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta<typeof CategoryChildRow> = {
  title: '분류/분류 하위 줄 [CategoryChildRow.tsx]',
  component: CategoryChildRow,
  /* 조작 패널(Controls)에 보이는 칸 이름 */
  argTypes: {
    item: { name: '하위 분류' },
    selectMode: { name: '선택 모드' },
    checked: { name: '체크됨' },
    /* 함수는 입력칸으로 바꿀 수 없어서 조작 칸을 끈다 */
    onToggle: { name: '체크칸 누르기', control: false },
    onDelete: { name: '삭제 누르기', control: false },
  },
  args: {
    item: { id: 11, name: '샘플 하위', description: '하위 설명 한 줄입니다', isDefault: false },
    selectMode: false,
    checked: false,
    onToggle: () => undefined,
    onDelete: () => undefined,
  },
}

export default meta

type Story = StoryObj<typeof CategoryChildRow>

/** 카테고리 화면(5개 축 공통) 오른쪽 단의 하위 한 줄. 오른쪽에 삭제 버튼 */
export const CategoryChildRowDefault: Story = {
  name: '카테고리 > 우측 > 하위 줄',
}

/** 일괄 삭제 선택 모드. 왼쪽에 체크칸이 생기고 삭제 버튼은 숨는다 */
export const CategoryChildRowSelectMode: Story = {
  name: '카테고리 > 우측 > 하위 줄 선택 모드',
  args: {
    selectMode: true,
    checked: true,
  },
}

/** 서버가 막아 둔 기본 항목(기타). 버튼 대신 기본 항목 표시를 두고, 선택 모드에서도 체크할 수 없다 */
export const CategoryChildRowProtected: Story = {
  name: '카테고리 > 우측 > 기본 항목 줄',
  args: {
    item: { id: 13, name: '샘플 그룹 기타', isDefault: true },
  },
}
