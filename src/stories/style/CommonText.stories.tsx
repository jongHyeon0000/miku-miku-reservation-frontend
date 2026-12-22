import type { Meta, StoryObj } from '@storybook/react-vite'
import { Typography } from '@mui/material'
import { motion } from 'motion/react'
import { ColumnCard, SpreadCard } from '@/app/common/style/CommonCard.style'
import { blinkAnimate, blinkTransition } from '@/app/common/style/CommonMotion.style'
import {
  BoldText,
  ClampText,
  Highlight,
  LabelText,
  LabelValueGrid,
  LabelValueRow,
  MediumText,
  PriceColumn,
  PriceText,
  ValueText,
} from '@/app/common/style/CommonText.style'
import { TonalButton } from '@/app/common/style/CommonButton.style'

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 글자 스타일을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta = {
  title: '공통 스타일/글자 [CommonText.style.tsx]',
}

export default meta

type Story = StoryObj

/** 상품 목록 위 결과 요약(figure/component/list/FigureResultSummary.tsx). 개수와 금액을 포인트 색으로 */
export const ResultSummary: Story = {
  name: '상품 목록 > 위 > 결과 요약',
  render: () => (
    <Typography color="textSecondary" variant="body2">
      총 <Highlight>12</Highlight>개 표시 중 · 합계 <Highlight>1,234,000원</Highlight> · 구매액 <Highlight>560,000원</Highlight>
    </Typography>
  ),
}

/** 일괄 선택 도구줄(common/component/SelectBar.tsx)의 선택 개수. 소개 화면 장면 글(welcome-intro/component/*Scene.tsx)과 같은 모양으로 강조 */
export const SelectedCount: Story = {
  name: '목록 > 선택 도구줄 > 선택 개수',
  render: () => (
    <Typography color="textSecondary" variant="body2">
      <Highlight>3개</Highlight> 선택
    </Typography>
  ),
}

/** 커뮤니티 목록(community/component/list/PostListTable.tsx)의 제목 칸. 제목 앞 [탭 이름]은 흐린 글자, 공지 글은 [공지]와 제목을 함께 강조 */
export const PostTitleTabName: Story = {
  name: '커뮤니티 목록 > 글 줄 > 탭 이름과 공지 강조',
  render: () => (
    <Typography component="div">
      <Highlight>[공지] 12월 서버 점검 안내</Highlight>
      <br />
      <LabelText>[일반]</LabelText> 예약금 결제일 다들 어떻게 관리하세요?
    </Typography>
  ),
}

/** 아이디 찾기 결과(auth/component/FindIdResult.tsx). 흐린 이름표 아래 값을 강조 */
export const FindIdResult: Story = {
  name: '아이디 찾기 > 결과 > 이름표와 강조',
  render: () => (
    <Typography align="center">
      <LabelText>가입된 아이디는</LabelText>
      <br />
      <Highlight>miku39</Highlight>
    </Typography>
  ),
}

/** 상품 목록 카드(figure/component/list/FigureListComponent.tsx)의 이름 아래 장르, 종류 줄. 이름표와 값이 같은 세로선에서 시작한다 */
export const FigureCardInfo: Story = {
  name: '상품 목록 > 카드 > 장르, 종류',
  render: () => (
    <LabelValueGrid>
      <LabelText>장르</LabelText>
      <ValueText>보컬로이드 › 하츠네 미쿠</ValueText>
      <LabelText>종류</LabelText>
      <ValueText>스케일 › 1/7</ValueText>
    </LabelValueGrid>
  ),
}

/** 상품 목록 카드 오른쪽 칸(FigureListComponent.tsx, 마감 날짜는 figure/component/common/FigureDeadlineText.tsx). 예약마감일, 배송예정월 줄과 아래 가격. 마감이 임박하면 날짜가 깜빡인다 */
export const FigureCardStub: Story = {
  name: '상품 목록 > 카드 > 일정과 가격',
  render: () => (
    <>
      <LabelValueGrid>
        <LabelValueRow>
          <LabelText>예약마감일</LabelText>
          <motion.span animate={blinkAnimate} transition={blinkTransition}>
            2026.12.15
          </motion.span>
        </LabelValueRow>
        <LabelValueRow>
          <LabelText>배송예정월</LabelText>
          <ValueText>2027.03</ValueText>
        </LabelValueRow>
      </LabelValueGrid>
      <PriceColumn>
        <PriceText>180,000원</PriceText>
        <Typography variant="mono" color="textSecondary" noWrap>
          90,000원 × 2
        </Typography>
      </PriceColumn>
    </>
  ),
}

/** 상품 상세 일정과 금액(figure/component/detail/FigureDetailSchedule.tsx). 왼쪽 날짜 줄, 오른쪽 큰 총액과 내역 */
export const FigureDetailSchedule: Story = {
  name: '상품 상세 > 일정과 금액 > 날짜와 총액',
  render: () => (
    <SpreadCard>
      <LabelValueGrid>
        <LabelValueRow>
          <LabelText>예약마감</LabelText>
          <span>2026.12.15</span>
        </LabelValueRow>
        <LabelValueRow>
          <LabelText>배송예정월</LabelText>
          <span>2027.03</span>
        </LabelValueRow>
      </LabelValueGrid>
      <PriceColumn>
        <PriceText size="lg">180,000원</PriceText>
        <Typography variant="mono" color="textSecondary">
          90,000원 × 2개 · 예약금 20,000원
        </Typography>
      </PriceColumn>
    </SpreadCard>
  ),
}

/** 상품 폼 맨 아래 총액(figure/component/form/FigureFormSchedule.tsx). 위 작은 안내 글자와 큰 총액 */
export const FigureFormTotal: Story = {
  name: '상품 폼 > 일정과 금액 > 총액',
  render: () => (
    <SpreadCard>
      <span />
      <PriceColumn>
        <Typography variant="caption" color="textSecondary">
          총액 (자동 계산)
        </Typography>
        <PriceText size="lg">180,000원</PriceText>
      </PriceColumn>
    </SpreadCard>
  ),
}

/** 마이페이지 내 정보(my-page/component/ProfileView.tsx). 이름표와 값 네 줄이 한 그리드를 같이 쓴다 */
export const ProfileInfo: Story = {
  name: '마이페이지 > 내 정보 > 이름표와 값',
  render: () => (
    <ColumnCard>
      <LabelValueGrid>
        <LabelValueRow>
          <LabelText>아이디</LabelText>
          <ValueText>miku39</ValueText>
        </LabelValueRow>
        <LabelValueRow>
          <LabelText>이메일</LabelText>
          <ValueText>miku@example.com</ValueText>
        </LabelValueRow>
        <LabelValueRow>
          <LabelText>닉네임</LabelText>
          <ValueText>미쿠팬</ValueText>
        </LabelValueRow>
        <LabelValueRow>
          <LabelText>가입일</LabelText>
          <ValueText>2026.10.15</ValueText>
        </LabelValueRow>
      </LabelValueGrid>
      <TonalButton>비밀번호 변경</TonalButton>
    </ColumnCard>
  ),
}

/** 상품 목록 카드의 이름(figure/component/list/FigureListComponent.tsx). 두 줄까지 보이고 길면 …로 줄인다. 글자 크기는 카드가 정한다 */
export const FigureCardName: Story = {
  name: '상품 목록 > 카드 > 이름',
  render: () => (
    <ClampText variant="h6" component="div">
      상태변경한바퀴둘러보기/빈썸네일테스트
    </ClampText>
  ),
}

/** 마이페이지 최근 댓글 탭(my-page/component/ActivityList.tsx)의 댓글 내용. 두 줄까지 보이고 길면 …로 줄인다 */
export const ActivityCommentContent: Story = {
  name: '마이페이지 > 최근 댓글 > 내용',
  render: () => (
    <ClampText>
      정리 감사합니다 덕분에 놓치지 않았어요. 다음 달 것도 부탁드려요. 마감일이 겹치는 게 많아서 정말 도움이 됩니다. 앞으로도 잘 부탁드립니다.
    </ClampText>
  ),
}

/** 프로필 팝오버(common/component/CommonProfilePopover.tsx)의 자기소개. 작은 글자로 두 줄까지 보이고 길면 …로 줄인다 */
export const ProfilePopoverBiography: Story = {
  name: '상단 메뉴, 커뮤니티 > 프로필 팝오버 > 자기소개',
  render: () => (
    <ClampText variant="body2">
      피규어 예약 장부 쓰는 사람입니다. 미쿠 위주로 모아요. 넨도, 피그마, 스케일 가리지 않습니다. 마감일이 겹치는 게 많아서 장부로 정리하고 있어요.
    </ClampText>
  ),
}

/** 분류 줄의 이름(category/common/component/CategoryRow.tsx)과 커뮤니티 작성자 이름(community/component/common/PostAuthorLine.tsx). 굵은 글자 */
export const BoldName: Story = {
  name: '카테고리, 커뮤니티 > 줄 > 굵은 이름',
  render: () => <BoldText>샘플 이름</BoldText>,
}

/** 임박 상품 알림 창의 부제목(figure/component/list/FigureUrgentModal.tsx). 굵은 글자를 흐린 색으로 */
export const UrgentSubtitle: Story = {
  name: '임박 알림 창 > 위 > 부제목',
  render: () => <BoldText color="textSecondary">예약마감이 한 달 안으로 남은 상품이에요.</BoldText>,
}

/** 예산 관리 이번 기간 카드(budget/component/BudgetPeriodCard.tsx)의 남은 돈. 지출이 총 예산을 넘어 음수가 되면 빨간색이다 */
export const BudgetRemainNegative: Story = {
  name: '예산 관리 > 이번 기간 > 남은 돈(음수)',
  render: () => (
    <PriceText size="lg" negative>
      -19,000원
    </PriceText>
  ),
}

/** 예산 관리 이번 기간 카드(budget/component/BudgetPeriodCard.tsx)의 증감 합계, 지출 값. 이름표 옆 값이 음수 금액이면 negative 로 빨갛게 한다 */
export const NegativeValue: Story = {
  name: '예산 관리 > 오른쪽 > 이번 기간 카드 > 음수 금액',
  render: () => (
    <LabelValueGrid>
      <LabelText>증감 합계</LabelText>
      <ValueText negative>-604,000원</ValueText>
      <LabelText>기본 예산</LabelText>
      <ValueText>550,000원</ValueText>
    </LabelValueGrid>
  ),
}

/** 상단 메뉴 알림 팝오버(notification/component/NotificationRow.tsx)의 마감 알림. 상품 이름은 한 줄 값 글자(길면 …), 문장은 두 줄까지(길면 …), 문장 안 동적 값은 굵게. 앱에서는 이름을 굵게 하고 읽은 알림은 흐린 글자로 바꾼다 */
export const NotificationDeadlineText: Story = {
  name: '상단 메뉴 > 알림 팝오버 > 상품 이름과 기한 문장',
  render: () => (
    <ColumnCard>
      <ValueText>[예약][특전] 넨도로이드 서프라이즈 피아프로 캐릭터즈 유키 미쿠 컬러 (6종세트)</ValueText>
      <ClampText variant="body2">
        예약마감이{' '}
        <BoldText component="span" variant="inherit">
          내일
        </BoldText>
        이에요.
      </ClampText>
    </ColumnCard>
  ),
}

/** 관리자 커뮤니티 관리 탭 목록의 고정 탭 이름(admin/component/AdminPostTabPanel.tsx). 굵은 관리자 탭 이름보다 한 단계 약한 중간 굵기, 흐린 글자 */
export const AdminFixedTabName: Story = {
  name: '관리자 > 커뮤니티 관리 > 탭 목록 > 고정 탭 이름',
  render: () => <MediumText color="textSecondary">템플릿 신청</MediumText>,
}

/** 관리자 템플릿 관리 진행 창(admin/component/AdminTemplateProgressDialog.tsx)의 이름표 줄. 창 본문 글자(body2) 크기이고, 값은 줄이 바뀌는 문장이라 상태 색 글자(지금 상태 초록·주황, 조치법 빨강)로 쓴다 */
export const AdminTemplateProgressRows: Story = {
  name: '관리자 > 템플릿 관리 > 진행 창 > 이름표 줄',
  render: () => (
    <Typography variant="body2" component="div">
      <LabelValueGrid>
        <LabelValueRow>
          <LabelText>지금 상태</LabelText>
          <Typography variant="body2" color="warning">
            1분 20초째 새로 받은 항목이 없어요.
          </Typography>
        </LabelValueRow>
        <LabelValueRow>
          <LabelText>조치법</LabelText>
          <Typography variant="body2" color="error">
            [다시 시도]를 누르세요. 나무위키 허용 창이 뜨면 [허용]을 누르고, 그래도 멈춰 있으면 이 탭을 새로고침한 뒤 다시 누르세요.
          </Typography>
        </LabelValueRow>
        <LabelValueRow>
          <LabelText>지금 받는 항목</LabelText>
          <Typography variant="body2">
            아카네 리제{' '}
            <Typography variant="meta" color="textSecondary" component="span">
              (멈춤)
            </Typography>
          </Typography>
        </LabelValueRow>
      </LabelValueGrid>
    </Typography>
  ),
}
