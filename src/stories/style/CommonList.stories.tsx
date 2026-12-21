import type { Meta, StoryObj } from '@storybook/react-vite'
import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { Box, Button, Checkbox, Chip, TextField, Typography } from '@mui/material'
import PageNumbers from '@/app/common/component/PageNumbers'
import { TonalButton, TonalDangerButton } from '@/app/common/style/CommonButton.style'
import { FieldStack, FormBody } from '@/app/common/style/CommonForm.style'
import { EndRow, Row } from '@/app/common/style/CommonLayout.style'
import {
  AddButton,
  AddRow,
  ClickableCompactRowBox,
  ClickableRowBox,
  CompactRowBox,
  DragHandle,
  DragRowBox,
  NestedRowBox,
  NestedRowGroup,
  PagerRow,
  Panel,
  PanelBody,
  PanelHeader,
  PanelTop,
  RowBox,
  SelectAllLabel,
  SelectCheck,
} from '@/app/common/style/CommonList.style'
import { BoldText, LabelText, MediumText } from '@/app/common/style/CommonText.style'

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 목록 틀을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta = {
  title: '공통 스타일/목록 [CommonList.style.tsx]',
}

export default meta

type Story = StoryObj

/** 분류 화면 오른쪽 하위 목록(category/common/component/CategoryChildPanel.tsx). 패널 안에 줄들(줄무늬), 쪽 번호 칸, 아래 일괄 삭제 칸이 차례로 붙는다. 줄들은 줄만 담는 상자 안에 둔다 */
export const CategoryChildPanel: Story = {
  name: '카테고리 > 우측 > 하위 목록 패널',
  render: () => (
    <Panel>
      <Box>
        <RowBox>
          <Typography>샘플 분류 하나</Typography>
        </RowBox>
        <RowBox>
          <Typography>샘플 분류 둘</Typography>
        </RowBox>
        <RowBox>
          <Typography>샘플 분류 셋</Typography>
        </RowBox>
      </Box>
      <PagerRow>
        <PageNumbers page={1} totalPages={3} onChange={() => undefined} />
      </PagerRow>
      <AddRow>
        <Button variant="outlined" size="small" color="error">
          일괄 삭제
        </Button>
      </AddRow>
    </Panel>
  ),
}

/** 분류 화면 하위 목록의 일괄 삭제 선택 모드(category/common/component/CategoryChildRow.tsx). 줄 왼쪽에 체크칸이 생기고, 아래 칸이 선택 도구줄로 바뀐다 */
export const CategorySelectPanel: Story = {
  name: '카테고리 > 우측 > 선택 모드',
  render: () => (
    <Panel>
      <Box>
        <RowBox>
          <Row>
            <SelectCheck checked />
            <Typography>샘플 분류 하나</Typography>
          </Row>
        </RowBox>
        <RowBox>
          <Row>
            <SelectCheck />
            <Typography>샘플 분류 둘</Typography>
          </Row>
        </RowBox>
      </Box>
      <AddRow>
        <Row>
          <Typography color="textSecondary" variant="body2">
            1개 선택
          </Typography>
          <Button>전체 선택</Button>
          <TonalButton>삭제</TonalButton>
          <Button>취소</Button>
        </Row>
      </AddRow>
    </Panel>
  ),
}

/** 상품 목록의 선택 모드 체크칸(figure/component/list/FigureListComponent.tsx). 카드 옆에 체크칸이 세로 가운데로 붙는다 */
export const FigureSelectCheck: Story = {
  name: '상품 > 목록 > 선택 체크칸',
  render: () => (
    <Row>
      <SelectCheck />
      <Typography>샘플 상품 카드</Typography>
    </Row>
  ),
}

/** 선택 도구줄의 전체 선택 칸(common/component/SelectBar.tsx). 빈 칸, 일부 선택(줄), 전부 선택(체크) */
export const SelectAllLabelStates: Story = {
  name: '상품·분류 > 선택 도구줄 > 전체 선택 칸',
  render: () => (
    <Row>
      <SelectAllLabel label="전체 선택" control={<Checkbox />} />
      <SelectAllLabel label="전체 선택" control={<Checkbox indeterminate />} />
      <SelectAllLabel label="전체 선택" control={<Checkbox checked />} />
    </Row>
  ),
}

/** 템플릿 가져오기 창의 템플릿 목록(category/template/component/TemplateImportDialog.tsx). 패널 안에 줄들, 오른쪽에 개수와 가져오기 버튼 */
export const TemplatePanel: Story = {
  name: '템플릿 창 > 목록 > 템플릿 패널',
  render: () => (
    <Panel>
      <Box>
        <RowBox>
          <Typography>샘플 템플릿 하나</Typography>
          <Row>
            <Typography variant="mono" color="textSecondary" noWrap>
              12개
            </Typography>
            <TonalButton size="small">가져오기</TonalButton>
          </Row>
        </RowBox>
        <RowBox>
          <Typography>샘플 템플릿 둘</Typography>
          <Row>
            <Typography variant="mono" color="textSecondary" noWrap>
              8개
            </Typography>
            <TonalButton size="small">가져오기</TonalButton>
          </Row>
        </RowBox>
      </Box>
    </Panel>
  ),
}

/** 커뮤니티 글 목록(community/component/list/PostListTable.tsx). 패널 안에 글 줄들, 아래에 쪽 번호 칸 */
export const PostListPanel: Story = {
  name: '커뮤니티 > 목록 > 글 목록 패널',
  render: () => (
    <Panel>
      <Box>
        <ClickableRowBox>
          <Typography>샘플 글 제목 하나</Typography>
          <Typography variant="body2" color="textSecondary">
            샘플 작성자
          </Typography>
        </ClickableRowBox>
        <ClickableRowBox>
          <Typography>샘플 글 제목 둘</Typography>
          <Typography variant="body2" color="textSecondary">
            샘플 작성자
          </Typography>
        </ClickableRowBox>
      </Box>
      <PagerRow>
        <PageNumbers page={1} totalPages={3} onChange={() => undefined} />
      </PagerRow>
    </Panel>
  ),
}

/** 마이페이지 최근 글 탭(my-page/component/ActivityList.tsx, UserPostList.tsx). 줄마다 위에 제목, 아래에 정보 한 줄. 맨 아래 칸 오른쪽에 글 전체 보기 */
export const MyPagePostPanel: Story = {
  name: '마이페이지 > 최근 글 > 글 목록 패널',
  render: () => (
    <Panel>
      <ClickableRowBox>
        <Typography>샘플 글 제목 하나</Typography>
      </ClickableRowBox>
      <ClickableRowBox>
        <Typography>샘플 글 제목 둘</Typography>
      </ClickableRowBox>
      <PagerRow>
        <EndRow>
          <Button endIcon={<ArrowForwardIcon />}>글 전체 보기 (23)</Button>
        </EndRow>
      </PagerRow>
    </Panel>
  ),
}

/** 예산 관리 화면의 증감 내역 패널(budget/component/BudgetAdjustPanel.tsx). 금색 밑줄 제목 아래에 날짜, 메모, 금액 줄. 빼는 금액은 빨간 글자 */
export const BudgetAdjustPanel: Story = {
  name: '예산 관리 > 왼쪽 > 증감 내역 패널',
  render: () => (
    <Panel>
      <PanelTop>
        <PanelHeader>
          <Typography variant="h6">증감 내역</Typography>
        </PanelHeader>
      </PanelTop>
      <Box>
        <RowBox>
          <Row>
            <LabelText>10/20</LabelText>
            <BoldText>경조사</BoldText>
          </Row>
          <Typography variant="mono" color="error">
            -30,000원
          </Typography>
        </RowBox>
        <RowBox>
          <Row>
            <LabelText>10/18</LabelText>
            <BoldText>보너스</BoldText>
          </Row>
          <Typography variant="mono">+100,000원</Typography>
        </RowBox>
      </Box>
    </Panel>
  ),
}

/** 예산 관리 화면의 지출 내역 패널(budget/component/BudgetSpendingPanel.tsx). 제목 옆에 건수와 합계, 줄마다 날짜, 지출 종류, 상품명, 금액 */
export const BudgetSpendingPanel: Story = {
  name: '예산 관리 > 왼쪽 > 지출 내역 패널',
  render: () => (
    <Panel>
      <PanelTop>
        <PanelHeader>
          <Typography variant="h6">지출 내역</Typography>
        </PanelHeader>
      </PanelTop>
      <Box>
        <RowBox>
          <Row>
            <LabelText>11/02</LabelText>
            <LabelText>전액</LabelText>
            <Typography>하츠네 미쿠 1/7 스케일</Typography>
          </Row>
          <Typography variant="mono">220,000원</Typography>
        </RowBox>
        <RowBox>
          <Row>
            <LabelText>10/30</LabelText>
            <LabelText>예약금</LabelText>
            <Typography>카가미네 린 넨도로이드</Typography>
          </Row>
          <Typography variant="mono">80,000원</Typography>
        </RowBox>
      </Box>
    </Panel>
  ),
}

/** 예산 관리 화면의 증감 내역 패널(budget/component/BudgetAdjustPanel.tsx). 줄마다 [수정], [삭제]가 있고, [수정]을 누른 줄 바로 아래에 입력 줄이 열린다(form 요소라 줄무늬가 뒤바뀌지 않는다). 맨 아래는 "증감 추가" 점선 칸이다 */
export const BudgetAdjustPanelEditing: Story = {
  name: '예산 관리 > 왼쪽 > 증감 내역 패널(수정 중)',
  render: () => (
    <Panel>
      <PanelTop>
        <PanelHeader>
          <Typography variant="h6">증감 내역</Typography>
        </PanelHeader>
      </PanelTop>
      <Box>
        <RowBox>
          <Row>
            <LabelText>10/28</LabelText>
            <BoldText>용돈</BoldText>
          </Row>
          <Row>
            <Typography variant="mono">+50,000원</Typography>
            <TonalButton size="small">수정</TonalButton>
            <TonalDangerButton size="small">삭제</TonalDangerButton>
          </Row>
        </RowBox>
        <RowBox>
          <Row>
            <LabelText>10/20</LabelText>
            <BoldText>경조사</BoldText>
          </Row>
          <Row>
            <Typography variant="mono" color="error">
              -30,000원
            </Typography>
            <TonalButton size="small">수정</TonalButton>
            <TonalDangerButton size="small">삭제</TonalDangerButton>
          </Row>
        </RowBox>
        <FormBody>
          <AddRow>
          <FieldStack>
            <Row>
              <TextField fullWidth label="금액 (빼려면 앞에 - 를 붙여요)" defaultValue="-30000" />
              <TextField fullWidth label="메모 (선택)" defaultValue="경조사" />
            </Row>
            <EndRow>
              <Row>
                <TonalButton>취소</TonalButton>
                <Button variant="contained">저장</Button>
              </Row>
            </EndRow>
          </FieldStack>
          </AddRow>
        </FormBody>
        <RowBox>
          <Row>
            <LabelText>10/18</LabelText>
            <BoldText>보너스</BoldText>
          </Row>
          <Row>
            <Typography variant="mono">+100,000원</Typography>
            <TonalButton size="small">수정</TonalButton>
            <TonalDangerButton size="small">삭제</TonalDangerButton>
          </Row>
        </RowBox>
      </Box>
      <AddRow>
        <AddButton variant="outlined" size="small" startIcon={<AddOutlinedIcon />}>
          증감 추가
        </AddButton>
      </AddRow>
    </Panel>
  ),
}

/** 예산 관리 오른쪽 카드(budget/component/BudgetPeriodCard.tsx, BudgetSettingCard.tsx)의 머리 아래 본문. 머리 칸 아래에서 안쪽 여백을 두고 칸들을 같은 간격으로 쌓는다 */
export const BudgetCardBody: Story = {
  name: '예산 관리 > 오른쪽 > 카드 본문 묶음',
  render: () => (
    <Panel>
      <PanelTop>
        <PanelHeader>
          <Typography variant="h6">예산 설정</Typography>
          <TonalButton size="small">수정</TonalButton>
        </PanelHeader>
      </PanelTop>
      <PanelBody>
        <LabelText>첫째 칸</LabelText>
        <LabelText>둘째 칸</LabelText>
      </PanelBody>
    </Panel>
  ),
}

/** 상단 메뉴 알림 팝오버(notification/component/NotificationRow.tsx)의 알림 줄. 줄무늬 줄 안에 문장과 날짜를 세로로 쌓는다(앱에서는 알림 화면이 누르는 줄과 글자 모양을 더한다) */
export const NotificationRows: Story = {
  name: '상단 메뉴 > 알림 팝오버 > 알림 줄',
  render: () => (
    <Box>
      <ClickableRowBox>
        <Box>
          <Typography variant="body2">새 예산 기간이 시작됐어요.</Typography>
          <Typography variant="caption" color="textSecondary">
            2026.12.01
          </Typography>
        </Box>
      </ClickableRowBox>
      <ClickableRowBox>
        <Box>
          <Typography variant="body2">메인테스트님이 답글을 남겼어요: "감사합니다"</Typography>
          <Typography variant="caption" color="textSecondary">
            2026.11.28
          </Typography>
        </Box>
      </ClickableRowBox>
    </Box>
  ),
}

/** 관리자 커뮤니티 관리의 탭 목록(admin/component/AdminPostTabPanel.tsx). 고정 탭 줄(좁은 줄 + 칩)과 끌기 줄(아이콘 버튼)이 좁은 줄 최소 높이로 같은 높이다. 끌기 줄 둘째는 끄는 중(흐림), 셋째는 놓을 자리(아래 선). 아래 칸은 탭 추가 */
export const AdminPostTabPanel: Story = {
  name: '관리자 > 커뮤니티 관리 > 탭 목록',
  render: () => (
    <Panel>
      <PanelTop>
        <PanelHeader>
          <Typography variant="h6">탭 목록</Typography>
          <TonalButton disabled>순서 저장</TonalButton>
        </PanelHeader>
      </PanelTop>
      <Box>
        <CompactRowBox>
          <MediumText color="textSecondary">공지</MediumText>
          <Chip label="고정 탭" size="small" variant="outlined" />
        </CompactRowBox>
        <DragRowBox draggable dragging={false} dropEdge={null}>
          <Row>
            <DragHandle fontSize="small" />
            <BoldText>굿즈 후기</BoldText>
          </Row>
        </DragRowBox>
        <DragRowBox draggable dragging dropEdge={null}>
          <Row>
            <DragHandle fontSize="small" />
            <BoldText>중고 거래</BoldText>
          </Row>
        </DragRowBox>
        <DragRowBox draggable dragging={false} dropEdge="bottom">
          <Row>
            <DragHandle fontSize="small" />
            <BoldText>개봉기</BoldText>
          </Row>
        </DragRowBox>
      </Box>
      <AddRow>
        <AddButton variant="outlined" startIcon={<AddOutlinedIcon />}>
          탭 추가
        </AddButton>
      </AddRow>
    </Panel>
  ),
}

/** 카테고리 하위 목록의 분류 한 줄(category/common/component/CategoryRow.tsx 가 쓴다). 이름 한 줄짜리라 위아래 여백이 보통 줄보다 좁다 */
export const CategoryCompactRows: Story = {
  name: '카테고리 > 우측 > 하위 한 줄(좁은 줄)',
  render: () => (
    <Box>
      <CompactRowBox>
        <BoldText>굿스마일컴퍼니</BoldText>
      </CompactRowBox>
      <CompactRowBox>
        <BoldText>맥스팩토리</BoldText>
      </CompactRowBox>
    </Box>
  ),
}

/** 커뮤니티 글 목록 맨 위의 강조 글 줄(community/component/list/PostListTable.tsx). 줄무늬 대신 포인트 색을 깔고, 아래 보통 줄은 줄무늬 그대로다 */
export const PostHighlightRows: Story = {
  name: '커뮤니티 > 목록 > 강조 글 줄',
  render: () => (
    <Panel>
      <Box>
        <ClickableRowBox highlighted>
          <Typography>샘플 강조 글 하나</Typography>
        </ClickableRowBox>
        <ClickableRowBox highlighted>
          <Typography>샘플 강조 글 둘</Typography>
        </ClickableRowBox>
        <ClickableRowBox>
          <Typography>샘플 글 제목 하나</Typography>
        </ClickableRowBox>
        <ClickableRowBox>
          <Typography>샘플 글 제목 둘</Typography>
        </ClickableRowBox>
      </Box>
    </Panel>
  ),
}

/** 템플릿 가져오기 창의 "전체" 줄(category/common/component/CategoryRow.tsx 의 highlighted). 좁은 줄에 포인트 색을 깐다 */
export const TemplateAllRow: Story = {
  name: '카테고리 > 템플릿 가져오기 창 > "전체" 줄',
  render: () => (
    <Box>
      <CompactRowBox highlighted>
        <BoldText>전체</BoldText>
      </CompactRowBox>
      <CompactRowBox>
        <BoldText>샘플 템플릿</BoldText>
      </CompactRowBox>
    </Box>
  ),
}

/** 관리자 템플릿 관리 목록: 누르는 템플릿 줄(펼친 동안 강조) 아래 어두운 묶음에 항목 줄과 쪽 번호 */
export const AdminTemplateNestedRows: Story = {
  name: '관리자 템플릿 관리 > 목록 > 펼친 템플릿과 항목',
  render: () => (
    <Panel>
      <PanelTop>
        <PanelHeader>
          <Typography variant="h6">장르·캐릭터</Typography>
        </PanelHeader>
      </PanelTop>
      <Box>
        <ClickableCompactRowBox highlighted>
          <BoldText>스텔라이브(StelLive)</BoldText>
          <TonalButton size="small">다시 받기</TonalButton>
        </ClickableCompactRowBox>
        <NestedRowGroup>
          <NestedRowBox>
            <MediumText>아야츠노 유니</MediumText>
          </NestedRowBox>
          <NestedRowBox>
            <MediumText>시라유키 히나</MediumText>
          </NestedRowBox>
          <NestedRowBox>
            <MediumText>네네코 마시로</MediumText>
          </NestedRowBox>
          <PagerRow>
            <PageNumbers page={1} totalPages={3} onChange={() => undefined} />
          </PagerRow>
        </NestedRowGroup>
        <ClickableCompactRowBox>
          <BoldText>홀로라이브(hololive)</BoldText>
          <TonalButton size="small">다시 받기</TonalButton>
        </ClickableCompactRowBox>
      </Box>
    </Panel>
  ),
}
