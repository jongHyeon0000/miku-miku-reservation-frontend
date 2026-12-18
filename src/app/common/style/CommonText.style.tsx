import { Box, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

/**
* 강조하는 글자 (포인트 색, 굵게). 개수, 합계 등
* */
export const Highlight = styled('b')(({ theme }) => ({
  color: theme.palette.primary.main,
  fontWeight: theme.typography.fontWeightSemiBold,
}));

/**
* 이름표 글자 (흐린 색). 값 앞에 붙는 "장르", "종류" 같은 글자
* */
export const LabelText = styled('span')(({ theme }) => ({
  color: theme.palette.text.secondary,
}));

/**
* 이름표 옆의 값 글자 (한 줄, 길면 …로 줄임). negative 면 경고색(빨강)이다 (음수 금액)
* */
export const ValueText = styled('span', { shouldForwardProp: (prop) => prop !== 'negative' })<{
  negative?: boolean;
}>(({ theme, negative = false }) => ({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  color: negative ? theme.palette.error.main : theme.palette.text.primary,
  fontWeight: theme.typography.fontWeightMedium,
}));

/**
* 이름표-값 두 칸 그리드 (이름표 칸 폭은 가장 긴 이름표를 따르고 값은 같은 세로선에서 시작한다).
* 줄(LabelValueRow)은 칸만 거드는 display: contents 라서 줄들이 같은 칸을 같이 쓴다
* */
export const LabelValueGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  columnGap: theme.spacing(1.5),
  rowGap: theme.spacing(0.5),
  alignItems: 'baseline',
}));

export const LabelValueRow = styled(Box)({
  display: 'contents',
});

/**
* 가격 글자 (고정폭 글꼴, 포인트 색, 굵게). 크기는 md(목록 카드), lg(상세, 폼). negative 면 경고색(빨강)이다 (남은 돈이 음수일 때)
* */
export const PriceText = styled(Typography, { shouldForwardProp: (prop) => prop !== 'size' && prop !== 'negative' })<{
  size?: 'md' | 'lg';
  negative?: boolean;
}>(({ theme, size = 'md', negative = false }) => ({
  ...theme.typography.mono,
  fontSize: size === 'lg' ? '1.9375rem' : '1.25rem',
  fontWeight: theme.typography.fontWeightBold,
  color: negative ? theme.palette.error.main : theme.palette.primary.main,
}));

/**
* 가격과 그 아래 내역을 오른쪽 끝에 세로로 쌓는 칸
* */
export const PriceColumn = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: theme.spacing(0.75),
}));

/**
* 두 줄까지 보이고 길면 …로 줄이는 글자 (상품 카드 이름, 마이페이지 최근 댓글 내용). 글자 크기는 쓰는 곳에서 정한다
* */
export const ClampText = styled(Typography)({
  display: '-webkit-box',
  overflow: 'hidden',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
}) as typeof Typography;

/**
* 중간 굵기 글자 (관리자 탭 목록의 고정 탭 이름처럼 굵은 이름 옆에서 한 단계 약하게 보일 이름)
* */
export const MediumText = styled(Typography)(({ theme }) => ({
  fontWeight: theme.typography.fontWeightMedium,
})) as typeof Typography;

/**
* 굵은 일반 글자 (목록 항목 이름, 부제목 등)
* */
export const BoldText = styled(Typography)(({ theme }) => ({
  fontWeight: theme.typography.fontWeightBold,
})) as typeof Typography;
