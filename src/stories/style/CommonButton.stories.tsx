import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Typography } from '@mui/material'
import { MutedIconButton, TonalButton, TonalDangerButton } from '@/app/common/style/CommonButton.style'
import { Row } from '@/app/common/style/CommonLayout.style'
import { Highlight } from '@/app/common/style/CommonText.style'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined'

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 버튼을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta = {
  title: '공통 스타일/버튼 [CommonButton.style.tsx]',
}

export default meta

type Story = StoryObj

/** 상품 상세(figure/page/FigureDetailPage.tsx)와 글 상세(community/page/PostDetailPage.tsx)의 맨 위 버튼 줄. 목록은 윤곽 버튼, 나머지는 은은한 버튼 */
export const FigureDetailButtons: Story = {
  name: '상품 > 상세 > 상단 버튼 줄',
  render: () => (
    <Row>
      <Button variant="outlined" color="inherit">
        목록
      </Button>
      <TonalButton>상태 변경</TonalButton>
      <TonalButton>수정</TonalButton>
      <TonalDangerButton>삭제</TonalDangerButton>
    </Row>
  ),
}

/** 분류 화면 오른쪽 패널 머리글의 그룹 삭제 버튼(category/common/component/CategoryTree.tsx) */
export const CategoryGroupDeleteButton: Story = {
  name: '카테고리 > 우측 > 그룹 삭제 버튼',
  render: () => <TonalDangerButton size="small">그룹 삭제</TonalDangerButton>,
}

/** 관리자 커뮤니티 관리 탭 목록의 패널 머리글 순서 저장 버튼(admin/component/AdminPostTabPanel.tsx). 순서를 바꾸기 전에는 눌리지 않는다 */
export const AdminPostTabSaveOrderButton: Story = {
  name: '관리자 > 커뮤니티 관리 > 탭 목록 > 순서 저장 버튼',
  render: () => <TonalButton>순서 저장</TonalButton>,
}

/** 모든 창(템플릿 창, 상품 상태 창, 비밀번호 변경 창 등)의 아래쪽 닫기, 취소 버튼 */
export const DialogCloseButton: Story = {
  name: '창 > 하단 > 닫기 버튼',
  render: () => <TonalButton>닫기</TonalButton>,
}

/** 검색 줄(common/component/CommonSearchBar.tsx)의 검색 버튼. 커뮤니티 목록과 템플릿 창이 같이 쓴다. 검색어 칸 오른쪽 */
export const SearchBarSearchButton: Story = {
  name: '커뮤니티 목록, 템플릿 창 > 검색 줄 > 검색 버튼',
  render: () => <TonalButton type="submit">검색</TonalButton>,
}

/** 상단 메뉴 내 사진의 프로필 팝오버(common/component/CommonGnb.tsx) 맨 아래 버튼 줄. 반씩 나눈 내 프로필 보기와 로그아웃 */
export const GnbProfileButtons: Story = {
  name: '상단 메뉴 > 프로필 팝오버 > 내 프로필 보기, 로그아웃',
  render: () => (
    <Row>
      <TonalButton fullWidth>내 프로필 보기</TonalButton>
      <Button variant="outlined" color="inherit" fullWidth>
        로그아웃
      </Button>
    </Row>
  ),
}

/** 커뮤니티 글과 댓글 작성자의 프로필 팝오버(community/component/common/PostAuthorPopover.tsx) 맨 아래 버튼. 꽉 찬 폭, 내 프로필이면 글자가 내 프로필 보기 */
export const PostAuthorProfileButton: Story = {
  name: '커뮤니티 글 상세 > 프로필 팝오버 > 프로필 보기',
  render: () => <TonalButton fullWidth>프로필 보기</TonalButton>,
}

/** 템플릿 가져오기 창 목록 줄의 작은 가져오기 버튼(category/template/component/TemplateImportDialog.tsx)과 회원가입의 인증 코드 받기, 확인 버튼(auth/component/SignupForm.tsx) */
export const SmallActionButton: Story = {
  name: '템플릿 창, 회원가입 > 줄 안 > 작은 버튼',
  render: () => <TonalButton size="small">코드 받기</TonalButton>,
}

/** 소개 마지막 장면의 시작 버튼 줄(welcome-intro/component/WelcomeIntroStartScene.tsx). 로그인은 꽉 찬 버튼, 회원가입은 은은한 큰 버튼 */
export const IntroStartButtons: Story = {
  name: '소개 > 시작 장면 > 로그인, 회원가입 버튼',
  render: () => (
    <Row>
      <Button variant="contained" size="large">
        로그인
      </Button>
      <TonalButton size="large">회원가입</TonalButton>
    </Row>
  ),
}

/** 마이페이지 탈퇴 탭의 탈퇴 버튼(my-page/component/WithdrawForm.tsx) */
export const WithdrawButton: Story = {
  name: '마이페이지 > 탈퇴 > 탈퇴 버튼',
  render: () => <TonalDangerButton type="button">탈퇴하기</TonalDangerButton>,
}

/** 선택 모드 도구줄(common/component/SelectBar.tsx). 동작 버튼이 삭제처럼 위험한 동작이면 붉은 버튼, 아니면 은은한 버튼 */
export const SelectBarButtons: Story = {
  name: '상품, 카테고리 > 선택 모드 > 도구줄 동작 버튼',
  render: () => (
    <Row>
      <Typography color="textSecondary" variant="body2">
        <Highlight>3개</Highlight> 선택
      </Typography>
      <Button>전체 선택</Button>
      <TonalDangerButton>삭제</TonalDangerButton>
      <TonalButton>상태 변경</TonalButton>
      <Button>취소</Button>
    </Row>
  ),
}

/** 예산관리 > 제목 줄 > 기능끄기 버튼 (확인창을 거쳐 끈다) */
export const BudgetDisableButtonStory: Story = {
  name: '예산관리 > 제목 줄 > 기능끄기 버튼',
  render: () => <TonalDangerButton>예산관리 기능끄기</TonalDangerButton>,
}

/** 상단 메뉴 알림 팝오버 머리(notification/component/NotificationPopover.tsx)의 모두 읽음 처리. 작은 은은한 버튼이고, 안 읽은 알림이 없으면 막힌다 */
export const NotificationReadAllButton: Story = {
  name: '상단 메뉴 > 알림 팝오버 > 모두 읽음 처리',
  render: () => (
    <Row>
      <TonalButton size="small">모두 읽음 처리</TonalButton>
      <TonalButton size="small" disabled>
        모두 읽음 처리
      </TonalButton>
    </Row>
  ),
}

/** 글 상세 댓글 줄 오른쪽 ⋮ 메뉴 버튼(community/component/comment/PostCommentMenu.tsx). 회색 아이콘 버튼 */
export const CommentMenuButton: Story = {
  name: '커뮤니티 > 글 상세 > 댓글 ⋮ 메뉴 버튼',
  render: () => (
    <MutedIconButton size="small" aria-label="댓글 메뉴">
      <MoreVertIcon fontSize="inherit" />
    </MutedIconButton>
  ),
}

/** 관리자 커뮤니티 관리 탭 목록의 이름 수정 버튼(admin/component/AdminPostTabPanel.tsx). 옆 삭제 버튼(빨강)보다 약한 회색 */
export const AdminPostTabEditButton: Story = {
  name: '관리자 > 커뮤니티 관리 > 탭 목록 > 이름 수정 버튼',
  render: () => (
    <MutedIconButton size="small" aria-label="이름 수정">
      <EditOutlinedIcon fontSize="small" />
    </MutedIconButton>
  ),
}

/** 글 상세(community/page/PostDetailPage.tsx)에서 관리자가 남의 글을 볼 때 맨 위 버튼 줄 오른쪽의 관리자 삭제 버튼. 내 글의 삭제 버튼과 같은 자리 */
export const PostAdminDeleteButton: Story = {
  name: '커뮤니티 > 글 상세 > 관리자 삭제 버튼',
  render: () => <TonalDangerButton startIcon={<AdminPanelSettingsOutlinedIcon />}>관리자 삭제</TonalDangerButton>,
}

/** 관리자 템플릿 관리 목록 줄 오른쪽 상태 버튼(admin/component/AdminTemplateGroupRow.tsx). 받기 실패만 붉은 작은 버튼, 나머지(받는 중, 진행 멈춤, 검토 대기, 다시 받기)는 은은한 작은 버튼 */
export const AdminTemplateStatusButtons: Story = {
  name: '관리자 > 템플릿 관리 > 목록 > 상태 버튼',
  render: () => (
    <Row>
      <TonalButton size="small">진행 멈춤 40/135</TonalButton>
      <TonalDangerButton size="small">받기 실패</TonalDangerButton>
    </Row>
  ),
}

/** 관리자 템플릿 관리 진행 창(admin/component/AdminTemplateProgressDialog.tsx) 아래 버튼 줄. 진행 멈춤이면 닫기, 받기 취소, 다시 시도(받기 실패면 다시 시도 자리에 이어 받기) */
export const AdminTemplateProgressButtons: Story = {
  name: '관리자 > 템플릿 관리 > 진행 창 > 버튼 줄',
  render: () => (
    <Row>
      <TonalButton>닫기</TonalButton>
      <TonalDangerButton>받기 취소</TonalDangerButton>
      <Button variant="contained">다시 시도</Button>
    </Row>
  ),
}

/** 관리자 사진 검토 화면(admin/page/AdminTemplateReviewPage.tsx) 제목 줄 오른쪽 버튼. 점수 기준, 검토 취소, 저장 */
export const AdminTemplateReviewButtons: Story = {
  name: '관리자 > 템플릿 관리 > 사진 검토 > 제목 줄 버튼',
  render: () => (
    <Row>
      <TonalButton>점수 기준</TonalButton>
      <TonalDangerButton>검토 취소</TonalDangerButton>
      <Button variant="contained">18개 저장</Button>
    </Row>
  ),
}
