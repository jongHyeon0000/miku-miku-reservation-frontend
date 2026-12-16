import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '@mui/material'
import EmptyView from '@/app/common/component/EmptyView'

const handleNoop = () => {}

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 빈 화면을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta<typeof EmptyView> = {
  title: '공통 컴포넌트/빈 화면 [EmptyView.tsx]',
  component: EmptyView,
  /* 조작 패널(Controls)에 보이는 칸 이름 */
  argTypes: {
    message: { name: '문구' },
    description: { name: '설명 줄' },
    /* 화면 조각(JSX)은 입력칸으로 바꿀 수 없어서 조작 칸을 끈다 */
    action: { name: '동작 칸', control: false },
  },
  args: {
    message: '등록된 항목이 없어요.',
  },
}

export default meta

type Story = StoryObj<typeof EmptyView>

/** 상품 목록 화면(src/app/figure/page/FigureListPage.tsx)에 등록한 상품이 하나도 없을 때 */
export const FigureListEmpty: Story = {
  name: '상품 목록 > 본문 > 등록한 상품 없음',
  args: {
    message: '등록한 상품이 없어요.',
    action: (
      <Button variant="contained" onClick={handleNoop}>
        상품 등록
      </Button>
    ),
  },
}

/** 상품 목록 화면에서 필터에 맞는 상품이 없을 때. 필터 초기화 버튼 */
export const FigureListNoMatch: Story = {
  name: '상품 목록 > 본문 > 조건에 맞는 상품 없음',
  args: {
    message: '조건에 맞는 상품이 없어요.',
    action: <Button onClick={handleNoop}>필터 초기화</Button>,
  },
}

/** 커뮤니티 목록 화면(src/app/community/page/PostListPage.tsx)에 글이 하나도 없을 때. 글 쓰기 버튼은 목록 아래 오른쪽에 따로 있어서 동작 칸 없음 */
export const CommunityListEmpty: Story = {
  name: '커뮤니티 목록 > 본문 > 글 없음',
  args: {
    message: '아직 글이 없어요.',
  },
}

/** 커뮤니티 목록 화면에서 검색 결과가 없을 때. 동작 칸 없음 */
export const CommunitySearchEmpty: Story = {
  name: '커뮤니티 목록 > 본문 > 검색 결과 없음',
  args: {
    message: '검색 결과가 없어요.',
  },
}

/** 글 상세의 댓글 영역(src/app/community/component/comment/PostCommentSection.tsx)과 템플릿 가져오기 창(src/app/category/template/component/TemplateImportDialog.tsx). 동작 칸 없음 */
export const MessageOnly: Story = {
  name: '글 상세 > 댓글 > 댓글 없음',
  args: {
    message: '아직 댓글이 없어요.',
  },
}

/** 상단 메뉴 알림 팝오버(src/app/notification/component/NotificationPopover.tsx)에 받은 알림이 하나도 없을 때. 동작 칸 없음 */
export const NotificationEmpty: Story = {
  name: '상단 메뉴 > 알림 팝오버 > 알림 없음',
  args: {
    message: '아직 받은 알림이 없어요.',
  },
}

/** 빠른등록 후보 팝업(src/app/figure/quick/common/component/FigureQuickCandidateDialog.tsx)에서 그 축의 후보가 하나도 없을 때. 설명 줄과 템플릿 추가 요청 버튼(아직 동작 없음) */
export const QuickRegisterNoCandidate: Story = {
  name: '상품 등록 > 빠른등록 후보 팝업 > 후보 없음',
  args: {
    message: '현재 미쿠미쿠예약시스템에 등록된 장르·캐릭터가 없어요.',
    description: '아래 버튼으로 요청하면 검토 후 템플릿에 반영할 수 있어요.',
    action: <Button variant="outlined">템플릿 추가 요청하기</Button>,
  },
}
