import { Box, Button, Checkbox, FormControlLabel } from '@mui/material';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import type { DropEdge } from '@/app/common/hook/useDragSort';
import { SpreadRow } from '@/app/common/style/CommonLayout.style';
import { alpha, styled } from '@mui/material/styles';

/** 끌기 줄의 상태 속성 (useDragSort 의 dragRowProps 가 채운다). DOM 으로 넘기지 않는다 */
interface DragRowStateProps {
  /** 지금 끌고 있는 줄이면 흐리게 */
  dragging: boolean;

  /** 놓을 자리 선을 그을 쪽. 없으면 null */
  dropEdge: DropEdge | null;
}

/** 강조 줄을 켜고 끄는 속성. DOM 으로 넘기지 않는다 */
interface HighlightedRowProps {
  /** true 면 줄무늬 대신 포인트 색을 깐다 (커뮤니티 목록의 강조 글 줄, 템플릿 가져오기의 "전체" 줄) */
  highlighted?: boolean;
}

const notDragState = (prop: PropertyKey) => prop !== 'dragging' && prop !== 'dropEdge';

const notHighlighted = (prop: PropertyKey) => prop !== 'highlighted';

/** 놓을 자리 선의 굵기(px). 탭 줄의 밑줄과 같다 */
const DROP_LINE_WIDTH = 2;

/** 목록을 담는 패널 (분류 목록, 템플릿 목록, 게시판 목록이 같이 쓴다) */
export const Panel = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.shape.cardRadius,
  overflow: 'hidden',
}));

/** 패널 맨 위 칸(제목과 설명). 목록보다 어두운 면에 가는 금색 밑줄로 목록과 나눈다 */
export const PanelTop = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.surfaceSunken,
  borderBottom: `1px solid ${theme.palette.primary.main}`,
}));

/** 패널 맨 위 칸 안의 한 줄 (왼쪽 제목, 오른쪽 버튼). 분류, 예산, 템플릿 창, 빠른등록 후보 창, 관리자 탭 목록이 같이 쓴다 */
export const PanelHeader = styled(SpreadRow)(({ theme }) => ({
  padding: theme.spacing(1.5, 1, 1.5, 2),
}));

/**
 * 패널 안 한 줄. 줄무늬와 마우스 올림 색이 있다.
 * highlighted 면 줄무늬 대신 포인트 색을 깔고, 마우스를 올리면 더 진해진다
 */
export const RowBox = styled(SpreadRow, { shouldForwardProp: notHighlighted })<HighlightedRowProps>(({ theme, highlighted = false }) => {
  const highlightColor = alpha(theme.palette.primary.main, theme.tint.tonal);
  const highlightHoverColor = alpha(theme.palette.primary.main, theme.tint.tonalHover);

  return {
    padding: theme.spacing(theme.rowPadding.normal, 2),
    borderTop: `1px solid ${theme.palette.divider}`,
    /* 줄무늬: 같은 부모 안에서 홀수/짝수 줄 색을 번갈아 쓴다 (부모는 이 줄들만 담는 상자여야 한다) */
    '&:nth-of-type(odd)': { backgroundColor: highlighted ? highlightColor : theme.palette.rowStripe },
    '&:nth-of-type(even)': { backgroundColor: highlighted ? highlightColor : theme.palette.rowStripeAlt },
    '&:hover': { backgroundColor: highlighted ? highlightHoverColor : theme.palette.rowHover },
  };
});

/** 눌러서 다른 곳으로 가는 줄 (알림 줄, 마이페이지 최근 글과 댓글 줄). 마우스를 올리면 손가락 모양이다 */
export const ClickableRowBox = styled(RowBox)({
  cursor: 'pointer',
});

/**
 * 이름 한 줄짜리 좁은 줄 (분류 줄, 끌기 줄, 관리자 탭 목록의 고정 탭 줄). 줄무늬, 선, 마우스 올림 색은 RowBox 그대로이고 위아래 여백만 좁다.
 * 최소 높이가 있어서 오른쪽에 칩이 있든 아이콘 버튼이 있든 같은 높이로 선다(내용이 더 크면 늘어난다)
 */
export const CompactRowBox = styled(RowBox)(({ theme }) => ({
  minHeight: theme.rowMinHeight.compact,
  paddingTop: theme.spacing(theme.rowPadding.compact),
  paddingBottom: theme.spacing(theme.rowPadding.compact),
}));

/** 누를 수 있는 좁은 줄 (관리자 템플릿 목록: 템플릿 줄을 누르면 아래로 항목이 펼쳐진다) */
export const ClickableCompactRowBox = styled(CompactRowBox)({
  cursor: 'pointer',
});

/** 줄 아래로 펼친 하위 줄 묶음 (어두운 바닥, 관리자 템플릿 목록의 항목). 안에는 NestedRowBox 줄만 담는다 */
export const NestedRowGroup = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.surfaceSunken,
  borderTop: `1px solid ${theme.palette.divider}`,
}));

/** 펼친 묶음 안의 하위 줄. 줄무늬 없이 옅은 선으로 나누고, 썸네일이 위 줄 썸네일보다 조금 왼쪽에서 시작해 위 줄과 구분된다 */
export const NestedRowBox = styled(CompactRowBox)(({ theme }) => ({
  paddingLeft: theme.spacing(6),
  borderTop: `1px solid ${theme.palette.lineSubtle}`,
  '&:nth-of-type(odd), &:nth-of-type(even)': { backgroundColor: 'transparent' },
  '&:first-of-type': { borderTop: 0 },
  '&:hover': { backgroundColor: theme.palette.rowHover },
}));

/** 패널 머리 칸 아래의 본문 묶음 (안쪽 여백을 두고 칸들을 세로로 쌓는다. 예산의 이번 기간, 예산 설정이 같이 쓴다) */
export const PanelBody = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2),
  padding: theme.spacing(3),
}));

/** 선택 모드의 체크칸 (상품 카드, 분류 줄이 같이 쓴다). 줄 세로 가운데에 둔다 */
export const SelectCheck = styled(Checkbox)(({ theme }) => ({
  alignSelf: 'center',
  marginLeft: theme.spacing(1),
}));

/** 선택 도구줄의 전체 선택 칸 (체크칸 + 글자를 테두리로 묶어 한 덩어리 버튼처럼 보이게 한다. 체크칸의 위아래 여백은 없애 높이는 줄(옆 버튼)이 정한다. 상품 목록과 분류 목록이 같이 쓴다) */
export const SelectAllLabel = styled(FormControlLabel)(({ theme }) => ({
  margin: 0,
  paddingRight: theme.spacing(1.5),
  border: `1px solid ${theme.palette.text.secondary}`,
  borderRadius: theme.shape.borderRadius,
  '& .MuiCheckbox-root': {
    paddingTop: 0,
    paddingBottom: 0,
  },
  '& .MuiFormControlLabel-label': {
    ...theme.typography.body2,
    fontWeight: theme.typography.fontWeightBold,
  },
}));

/** 패널 아래쪽에 붙는 칸 (분류 일괄 삭제 칸, 예산 증감 추가 칸). 위에 선이 있다 */
export const AddRow = styled(Box)(({ theme }) => ({
  padding: theme.spacing(1, 2),
  borderTop: `1px solid ${theme.palette.divider}`,
}));

/** 목록과 아래 칸 사이의 쪽 번호 칸. 패널 맨 위 칸과 같은 어두운 면에 아래 칸과 같은 여백과 선 */
export const PagerRow = styled(AddRow)(({ theme }) => ({
  backgroundColor: theme.palette.surfaceSunken,
}));

/** 목록에 줄을 더 넣는 자리처럼 보이는 점선 칸 (예산 증감 추가) */
export const AddButton = styled(Button)(({ theme }) => ({
  width: '100%',
  padding: theme.spacing(1.5, 0),
  borderStyle: 'dashed',
  borderColor: alpha(theme.palette.primary.main, theme.tint.line),
  /* 글자 줄 높이는 본문과 같게 둔다(MUI 버튼 기본 1.75보다 낮다) */
  lineHeight: theme.typography.body1.lineHeight,
  '&:hover': { borderStyle: 'dashed' },
}));

/**
 * 끌어서 순서를 바꾸는 줄 (관리자 커뮤니티 탭 관리). useDragSort 의 dragRowProps 를 그대로 펼쳐 넣는다.
 * 줄 모양은 좁은 줄(CompactRowBox)을 물려받는다.
 * 끄는 줄은 흐려지고(비활성 투명도), 놓을 자리는 줄 위나 아래에 포인트 색 선이 생긴다
 */
export const DragRowBox = styled(CompactRowBox, { shouldForwardProp: notDragState })<DragRowStateProps>(({ theme, dragging, dropEdge }) => {
  const lineOffset = dropEdge === 'top' ? DROP_LINE_WIDTH : -DROP_LINE_WIDTH;
  const dropLine = `inset 0 ${lineOffset}px 0 ${theme.palette.primary.main}`;

  return {
    opacity: dragging ? theme.palette.action.disabledOpacity : 1,
    boxShadow: dropEdge !== null ? dropLine : 'none',
  };
});

/** 끌기 줄 왼쪽의 손잡이 아이콘. 흐린 글자색이고 마우스를 올리면 잡는 손 모양이다 */
export const DragHandle = styled(DragIndicatorIcon)(({ theme }) => ({
  color: theme.palette.text.secondary,
  cursor: 'grab',
}));
