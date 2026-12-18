import type { Meta, StoryObj } from '@storybook/react-vite'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { Button, Chip, Link, Typography } from '@mui/material'
import { TonalButton, TonalDangerButton } from '@/app/common/style/CommonButton.style'
import { ColumnCard, MediaCard, SelectableCard, SpreadCard } from '@/app/common/style/CommonCard.style'
import { FieldStack } from '@/app/common/style/CommonForm.style'
import { ColumnStack, EndRow, GroupStack, Row, SideColumn, SpreadRow, SplitLayout, TripleGrid } from '@/app/common/style/CommonLayout.style'

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 배치 틀을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta = {
  title: '공통 스타일/배치 [CommonLayout.style.tsx]',
}

export default meta

type Story = StoryObj

/** 상품 상세 맨 위 버튼 줄(figure/page/FigureDetailPage.tsx). 같은 가로 줄 안에 버튼을 같은 간격으로 놓는다 */
export const RowButtons: Story = {
  name: '상품 > 상세 > 상단 버튼 줄',
  render: () => (
    <Row>
      <Button variant="outlined" color="inherit">
        목록
      </Button>
      <TonalButton>수정</TonalButton>
      <TonalDangerButton>삭제</TonalDangerButton>
    </Row>
  ),
}

/** 상품 등록, 수정 폼의 취소, 등록 버튼 묶음(figure/component/form/FigureFormActions.tsx) */
export const RowFormActions: Story = {
  name: '상품 > 폼 > 취소, 등록 버튼 묶음',
  render: () => (
    <Row>
      <Button variant="outlined" color="inherit">
        취소
      </Button>
      <Button variant="contained">등록</Button>
    </Row>
  ),
}

/** 이메일 인증 단계 맨 아래(auth/component/EmailCodeStep.tsx). 왼쪽은 처음으로 링크, 오른쪽은 코드 다시 받기 링크 */
export const SpreadLinks: Story = {
  name: '인증 > 이메일 코드 > 아래 링크 줄',
  render: () => (
    <SpreadRow>
      <Link component="button" type="button">
        이메일 다시 입력
      </Link>
      <Link component="button" type="button">
        코드 다시 받기
      </Link>
    </SpreadRow>
  ),
}

/** 상품 목록의 필터 줄(figure/component/filter/FigureFilterBar.tsx). 왼쪽에 분류 필터 묶음, 오른쪽에 배송월과 초기화 */
export const SpreadFilterBar: Story = {
  name: '상품 > 목록 > 필터 줄',
  render: () => (
    <SpreadRow>
      <Row>
        <Button variant="outlined" color="inherit">
          종류
        </Button>
        <Button variant="outlined" color="inherit">
          판매처
        </Button>
      </Row>
      <Row>
        <Button variant="outlined" color="inherit">
          배송월
        </Button>
        <Button>초기화</Button>
      </Row>
    </SpreadRow>
  ),
}

/** 상품 등록 폼(figure/page/FigureFormPage.tsx)과 글 쓰기 폼(community/page/PostFormPage.tsx)의 맨 아래 버튼 줄 */
export const EndFormActions: Story = {
  name: '상품, 커뮤니티 > 폼 > 맨 아래 버튼 줄',
  render: () => (
    <EndRow>
      <Row>
        <Button variant="outlined" color="inherit">
          취소
        </Button>
        <Button variant="contained">등록</Button>
      </Row>
    </EndRow>
  ),
}

/** 마이페이지 프로필 카드 맨 아래 저장 버튼(my-page/component/ProfileView.tsx) */
export const EndSaveButton: Story = {
  name: '마이페이지 > 내 정보 > 저장 버튼 줄',
  render: () => (
    <EndRow>
      <Button variant="contained">저장</Button>
    </EndRow>
  ),
}

/** 커뮤니티 목록(community/page/PostListPage.tsx) 아래 오른쪽의 글 쓰기 버튼 */
export const CommunityWriteButton: Story = {
  name: '커뮤니티 목록 > 목록 아래 > 글 쓰기 버튼',
  render: () => (
    <EndRow>
      <Button variant="contained">글 쓰기</Button>
    </EndRow>
  ),
}

/** 마이페이지 최근 글 탭(my-page/component/UserPostList.tsx) 목록 맨 아래 칸 오른쪽의 글 전체 보기 */
export const MyPagePostMoreButton: Story = {
  name: '마이페이지 > 최근 글 > 글 전체 보기',
  render: () => (
    <EndRow>
      <Button endIcon={<ArrowForwardIcon />}>글 전체 보기 (23)</Button>
    </EndRow>
  ),
}

/** 상품 상세(figure/page/FigureDetailPage.tsx)와 상품 폼(figure/page/FigureFormPage.tsx). 왼쪽 정보 카드, 오른쪽에 썸네일 카드와 일정 카드가 세로로 쌓인다 */
export const SplitWithSideColumn: Story = {
  name: '상품 > 상세, 폼 > 2열 배치와 오른쪽 열',
  render: () => (
    <SplitLayout>
      <ColumnCard>
        <Typography>상품 정보 구역</Typography>
      </ColumnCard>
      <SideColumn>
        <MediaCard>
          <Typography>썸네일 구역</Typography>
        </MediaCard>
        <SpreadCard>
          <Typography>일정 구역</Typography>
        </SpreadCard>
      </SideColumn>
    </SplitLayout>
  ),
}

/** 마이페이지 내 정보 탭(my-page/component/ProfileView.tsx). 왼쪽 정보 카드, 오른쪽 프로필 이미지 카드(오른쪽 열 틀은 쓰지 않는다) */
export const SplitProfile: Story = {
  name: '마이페이지 > 내 정보 > 2열 배치',
  render: () => (
    <SplitLayout>
      <ColumnCard>
        <Typography>내 정보 구역</Typography>
      </ColumnCard>
      <MediaCard>
        <Typography>프로필 이미지 구역</Typography>
      </MediaCard>
    </SplitLayout>
  ),
}

/** 예산 관리 화면(budget/page/BudgetStatusPage.tsx). 왼쪽 넓은 열에 증감과 지출 패널, 오른쪽 좁은 열에 이번 기간과 설정 카드를 각각 세로로 쌓는다 */
export const BudgetStatusSplit: Story = {
  name: '예산 관리 > 본문 > 넓은 열과 좁은 열',
  render: () => (
    <SplitLayout>
      <FieldStack>
        <ColumnCard>
          <Typography>증감 내역 자리</Typography>
        </ColumnCard>
        <ColumnCard>
          <Typography>지출 내역 자리</Typography>
        </ColumnCard>
      </FieldStack>
      <FieldStack>
        <ColumnCard>
          <Typography>이번 기간 자리</Typography>
        </ColumnCard>
        <ColumnCard>
          <Typography>예산 설정 자리</Typography>
        </ColumnCard>
      </FieldStack>
    </SplitLayout>
  ),
}

/** 예산 이번 기간 카드(budget/component/BudgetPeriodCard.tsx)의 남은 돈 묶음과 사용 묶음. 이름과 아래 요소가 좁은 간격으로 붙어 한 덩어리로 보이고, 카드의 다른 구역과는 넓은 간격으로 떨어진다 */
export const GroupedStack: Story = {
  name: '예산 관리 > 오른쪽 > 이번 기간 카드 > 이름과 큰 숫자, 이름과 막대 묶음',
  render: () => (
    <ColumnCard>
      <GroupStack>
        <Typography variant="body2">남은 돈</Typography>
        <Typography>220,000원</Typography>
      </GroupStack>
      <GroupStack>
        <Typography variant="caption">사용</Typography>
        <Typography>막대 자리</Typography>
      </GroupStack>
    </ColumnCard>
  ),
}

/** 예산 소개 > 첫 장면(budget/component/BudgetIntroHeroScene.tsx)의 핵심 세 가지 카드. 같은 폭의 카드 셋이 한 줄에 나란하고 좁은 화면에서는 한 줄에 하나씩 쌓인다 */
export const BudgetIntroKeyPoints: Story = {
  name: '예산 소개 > 첫 장면 > 핵심 세 가지 카드',
  render: () => (
    <TripleGrid>
      <ColumnCard>
        <Typography variant="h6" color="primary">내 기간으로</Typography>
        <Typography variant="body2" color="textSecondary">월급날 같은 시작일부터 한 달 기간이 자동으로 이어져요.</Typography>
      </ColumnCard>
      <ColumnCard>
        <Typography variant="h6" color="primary">남은 돈 한눈에</Typography>
        <Typography variant="body2" color="textSecondary">기본 예산, 보너스와 경조사, 지출을 합쳐 남은 돈을 보여 줘요.</Typography>
      </ColumnCard>
      <ColumnCard>
        <Typography variant="h6" color="primary">상품과 자동 연동</Typography>
        <Typography variant="body2" color="textSecondary">구매완료로 바꾸면 지출에 잡히고, 예산을 넘으면 미리 알려 줘요.</Typography>
      </ColumnCard>
    </TripleGrid>
  ),
}

/** 템플릿 가져오기 확인 창(category/template/component/TemplateImportConfirmDialog.tsx)의 개수 카드 세 칸. 같은 폭 세 칸 안에 눌리는 카드(SelectableCard)를 놓는다 */
export const TemplateImportCountCards: Story = {
  name: '분류 > 템플릿 가져오기 > 확인 창 > 개수 카드 세 칸',
  render: () => (
    <TripleGrid>
      <SelectableCard selected>
        <Typography variant="body2" color="textSecondary">전체</Typography>
        <Typography variant="h5">10개</Typography>
      </SelectableCard>
      <SelectableCard>
        <Typography variant="body2" color="textSecondary">추가 항목</Typography>
        <Typography variant="h5" color="primary">6개</Typography>
      </SelectableCard>
      <SelectableCard>
        <Typography variant="body2" color="textSecondary">제외 항목</Typography>
        <Typography variant="h5">4개</Typography>
      </SelectableCard>
    </TripleGrid>
  ),
}

/** 상단 메뉴 알림 팝오버(notification/component/NotificationPopover.tsx)의 머리 줄. 왼쪽 제목, 오른쪽 모두 읽음 처리 */
export const NotificationPopoverHead: Story = {
  name: '상단 메뉴 > 알림 팝오버 > 머리 줄',
  render: () => (
    <SpreadRow>
      <Typography variant="h6" component="h2">
        알림
      </Typography>
      <TonalButton size="small">모두 읽음 처리</TonalButton>
    </SpreadRow>
  ),
}

/** 글 상세(community/page/PostDetailPage.tsx)의 세로 쌓기. 위 버튼 줄, 글 카드, 댓글 카드를 카드 사이 간격으로 쌓는다 */
export const PostDetailColumn: Story = {
  name: '커뮤니티 > 글 상세 > 버튼 줄, 글 카드, 댓글 카드 쌓기',
  render: () => (
    <ColumnStack>
      <SpreadRow>
        <Button variant="outlined" color="inherit">
          목록으로
        </Button>
      </SpreadRow>
      <ColumnCard>
        <Typography>샘플 글 카드</Typography>
      </ColumnCard>
      <ColumnCard>
        <Typography>샘플 댓글 카드</Typography>
      </ColumnCard>
    </ColumnStack>
  ),
}

/** 상품 분류 선택 창(figure/component/form/FigurePickDialog.tsx)의 그룹 칩 묶음. 가로 줄(Row)에 wrap 을 주면 넘칠 때 다음 줄로 넘어간다 */
export const PickDialogGroupChips: Story = {
  name: '상품 폼 > 분류 선택 창 > 그룹 칩 묶음',
  render: () => (
    <Row wrap>
      <Chip label="전체" color="primary" />
      <Chip label="보컬로이드" />
      <Chip label="블루 아카이브" />
      <Chip label="원신" />
    </Row>
  ),
}

/** 알림 줄(notification/component/NotificationRow.tsx)의 글자 묶음. 세로 쌓기(ColumnStack)에 space="none" 과 fill 을 주면 간격 없이 쌓이고 줄의 남는 폭을 채운다 */
export const NotificationTextStack: Story = {
  name: '상단 메뉴 > 알림 팝오버 > 알림 줄 > 글자 묶음',
  render: () => (
    <Row>
      <ColumnStack space="none" fill>
        <Typography variant="body2">타이토 보컬로이드 하츠네 미쿠 피규어</Typography>
        <Typography variant="body2">예약마감이 7일 남았어요.</Typography>
        <Typography variant="caption" color="textSecondary">
          2026.12.17
        </Typography>
      </ColumnStack>
    </Row>
  ),
}
