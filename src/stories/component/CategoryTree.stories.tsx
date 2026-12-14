import type { Meta, StoryObj } from '@storybook/react-vite'
import CategoryTree from '@/app/category/common/component/CategoryTree'
import { API_CODE } from '@/config/axios/constant/apiCode'

const SAMPLE_CHILDREN = [
  { id: 11, name: '샘플 하위 1', description: '하위 설명 한 줄입니다', isDefault: false },
  { id: 12, name: '샘플 하위 2', isDefault: false },
  { id: 13, name: '샘플 그룹 기타', isDefault: true },
]

const SAMPLE_GROUPS = [
  { id: 1, name: '샘플 그룹', description: '그룹 설명 한 줄입니다', isDefault: false, children: SAMPLE_CHILDREN },
  { id: 2, name: '기타', isDefault: true, children: [{ id: 21, name: '기타', isDefault: true }] },
]

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 분류 목록을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta<typeof CategoryTree> = {
  title: '분류/분류 목록 [CategoryTree.tsx]',
  component: CategoryTree,
  /* 조작 패널(Controls)에 보이는 칸 이름 */
  argTypes: {
    groups: { name: '상위 목록' },
    selectedGroupId: { name: '고른 상위 id' },
    childItems: { name: '하위 항목' },
    page: { name: '현재 쪽' },
    totalPages: { name: '전체 쪽 수' },
    deleteListLoading: { name: '일괄 삭제 요청 중' },
    /* 함수는 입력칸으로 바꿀 수 없어서 조작 칸을 끈다 */
    fetchDeleteList: { name: '일괄 삭제 요청', control: false },
    onSelectGroup: { name: '상위 고르기', control: false },
    onChangePage: { name: '쪽 바꾸기', control: false },
    onDelete: { name: '삭제 누르기', control: false },
  },
  args: {
    groups: SAMPLE_GROUPS,
    selectedGroupId: 1,
    childItems: SAMPLE_CHILDREN,
    page: 1,
    totalPages: 1,
    deleteListLoading: false,
    fetchDeleteList: async () => ({ code: API_CODE.OK, message: '', data: null }),
    onSelectGroup: () => undefined,
    onChangePage: () => undefined,
    onDelete: () => undefined,
  },
}

export default meta

type Story = StoryObj<typeof CategoryTree>

/** 카테고리 화면(판매처, 종류, 시리즈, 장르·캐릭터, 제조사 공통). 왼쪽 상위 목록, 오른쪽 고른 상위의 하위 목록과 그룹 삭제 버튼 */
export const CategoryTreeDefault: Story = {
  name: '카테고리 > 목록 > 상위와 하위',
}

/** 서버가 막아 둔 기본 상위(기타)를 골랐을 때. 그룹 삭제 버튼과 아래 일괄 삭제 칸이 없다 */
export const CategoryTreeProtectedGroup: Story = {
  name: '카테고리 > 목록 > 기본 항목 상위',
  args: {
    selectedGroupId: 2,
    childItems: [{ id: 21, name: '기타', isDefault: true }],
  },
}
