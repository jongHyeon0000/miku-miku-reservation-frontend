import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';

/**
* 상품 정보 카드와 분류 묶음 (상세와 폼이 같이 쓴다)
* */

/**
* 묶음들을 세로로 쌓는 틀. 이름표 칸 폭은 모든 묶음에서 가장 긴 이름표를 따르고, 값은 같은 세로선에서 시작한다.
* 묶음과 줄은 subgrid 라서 이 틀의 두 칸을 같이 쓴다. 묶음 사이 간격은 ColumnCard 의 간격과 같다
* */
export const InfoGroupStack = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'max-content 1fr',
  columnGap: theme.spacing(1.5),
  rowGap: theme.spacing(2),
}));

/** 묶음 하나(한 단계 밝은 면). 안의 줄들이 같은 묶음이다 */
export const InfoGroup = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridColumn: '1 / -1',
  gridTemplateColumns: 'subgrid',
  rowGap: theme.spacing(1.25),
  padding: theme.spacing(1.5, 2),
  backgroundColor: theme.palette.surfaceRaised,
  borderRadius: theme.shape.cardRadius,
}));

export const InfoRow = styled(Box)({
  display: 'grid',
  gridColumn: '1 / -1',
  gridTemplateColumns: 'subgrid',
  alignItems: 'center',
});

export const InfoChips = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: theme.spacing(1),
}));
