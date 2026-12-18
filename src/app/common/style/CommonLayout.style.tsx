import { Box } from '@mui/material';
import { styled, type Theme } from '@mui/material/styles';

/** 간격 단계 이름 (theme.space) */
type SpaceKey = keyof Theme['space'];

/** 가로 줄, 세로 쌓기의 배치 속성. DOM 으로 넘기지 않는다 */
interface StackProps {
  /** 요소 사이 간격 단계. 없으면 부품마다 기본 단계 */
  space?: SpaceKey;

  /** true 면 넘칠 때 다음 줄로 넘긴다 (칩 묶음, 탭 버튼 묶음) */
  wrap?: boolean;

  /** true 면 가로 줄 안에서 남는 폭을 채우고, 긴 글자가 있으면 줄어든다 (줄 안의 글자 묶음) */
  fill?: boolean;
}

const notStackProp = (prop: PropertyKey) => prop !== 'space' && prop !== 'wrap' && prop !== 'fill';

/** fill 일 때 남는 폭 채우기 */
const toFill = (fill: boolean) => {
  if (!fill) {
    return {};
  }

  return { flex: 1, minWidth: 0 };
};

/**
* 가로 한 줄 (세로 가운데 정렬, 기본 간격 sm). 버튼 묶음, 아이콘+글자 줄, 칩 묶음(wrap) 등에 쓴다
* */
export const Row = styled(Box, { shouldForwardProp: notStackProp })<StackProps>(({ theme, space = 'sm', wrap = false }) => ({
  display: 'flex',
  flexWrap: wrap ? 'wrap' : 'nowrap',
  alignItems: 'center',
  gap: theme.spacing(theme.space[space]),
}));

/**
* 세로로 쌓는 작은 묶음 (요소 사이 간격이 좁아서 서로 붙은 한 덩어리로 보인다. 예산의 이름과 막대, 이름과 큰 숫자)
* */
export const GroupStack = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1),
  width: '100%',
  minWidth: 0,
}));

/**
* 세로로 쌓는 칸 (기본 간격 lg: 카드 사이). 글 상세의 버튼 줄, 글 카드, 댓글 카드 등. space 로 간격 단계를 고른다
* */
export const ColumnStack = styled(Box, { shouldForwardProp: notStackProp })<StackProps>(({ theme, space = 'lg', fill = false }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(theme.space[space]),
  ...toFill(fill),
}));

/**
* 양 끝 정렬 한 줄 (왼쪽 묶음, 오른쪽 묶음). 필터 줄, 패널 머리글 등에 쓴다
* */
export const SpreadRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(2),
}));

/**
* 오른쪽 정렬 한 줄 (폼 맨 아래 버튼 줄 등)
* */
export const EndRow = styled(Box)({
  display: 'flex',
  justifyContent: 'flex-end',
});

/**
* 왼쪽 2 : 오른쪽 1 두 열 배치 (좁은 화면에서는 한 열). 상세, 폼, 마이페이지가 같이 쓴다. 왼쪽은 정보, 오른쪽은 썸네일 쪽
* */
export const SplitLayout = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: theme.spacing(2),
  [theme.breakpoints.up('md')]: {
    gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)',
  },
}));

/**
* SplitLayout 의 오른쪽 열 (위 칸은 내용 높이, 아래 칸은 남는 높이를 채운다)
* */
export const SideColumn = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateRows: 'auto 1fr',
  gap: theme.spacing(2),
}));

/**
* 같은 폭의 칸 셋을 한 줄에 나란히 두는 배치 (좁은 화면에서는 한 줄에 하나씩). 폭은 소개 장면 안쪽(SceneInner)과 같은 한도까지다. 예산 소개 첫 장면의 핵심 세 가지 카드
* */
export const TripleGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  width: '100%',
  maxWidth: '70rem',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: theme.spacing(2),
  [theme.breakpoints.up('md')]: {
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  },
}));
