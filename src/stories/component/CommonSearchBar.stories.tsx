import type { Meta, StoryObj } from '@storybook/react-vite'
import CommonSearchBar from '@/app/common/component/CommonSearchBar'

const handleNoop = () => {}

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 검색 줄을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta<typeof CommonSearchBar> = {
  title: '공통 컴포넌트/검색 줄 [CommonSearchBar.tsx]',
  component: CommonSearchBar,
  /* 조작 패널(Controls)에 보이는 칸 이름 */
  argTypes: {
    options: { name: '검색 대상' },
    value: { name: '처음 값' },
    onSearch: { name: '검색했을 때' },
    onReset: { name: '초기화했을 때' },
  },
  args: {
    onSearch: handleNoop,
    onReset: handleNoop,
  },
}

export default meta

type Story = StoryObj<typeof CommonSearchBar>

/** 커뮤니티 목록(community/page/PostListPage.tsx) 제목 줄 오른쪽의 검색 줄. 초기화는 작성자, 검색 조건을 모두 떼고 전체 목록으로 */
export const CommunitySearchBar: Story = {
  name: '커뮤니티 목록 > 제목 줄 > 검색 줄',
  args: {
    options: [
      { value: 'TITLE_CONTENT', label: '제목+내용' },
      { value: 'TITLE', label: '제목' },
      { value: 'CONTENT', label: '내용' },
      { value: 'AUTHOR', label: '작성자' },
    ],
    value: { searchType: 'TITLE_CONTENT', keyword: '' },
  },
}

/** 템플릿 가져오기 창(category/template/component/TemplateImportDialog.tsx) 탭 아래의 검색 줄. 템플릿 이름이나 그 안의 항목 이름으로 찾는다 */
export const TemplateSearchBar: Story = {
  name: '템플릿 창 > 탭 아래 > 검색 줄',
  args: {
    options: [
      { value: 'NAME_ITEM', label: '템플릿+항목' },
      { value: 'NAME', label: '템플릿' },
      { value: 'ITEM', label: '항목' },
    ],
    value: { searchType: 'NAME_ITEM', keyword: '마시' },
  },
}
