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

/**
 * 상품 정보 카드 맨 아래의 구매 링크 줄 (점선 테두리, 링크 아이콘 + 내용). 상세는 누르는 링크(a)라 마우스를 올리면 테두리가 금색이고,
 * 폼은 입력칸이 들어가므로 as="div" 와 dense 로 위아래를 좁히고 입력 중일 때 테두리가 금색이다
 */
export const PurchaseLinkBar = styled('a', { shouldForwardProp: (prop) => prop !== 'dense' })<{ dense?: boolean }>(({ theme, dense = false }) => {
  const highlight = { borderColor: theme.palette.primary.main };

  return {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(theme.space.md),
    marginTop: 'auto',
    padding: dense ? theme.spacing(0.5, 2) : theme.spacing(1.25, 2),
    color: theme.palette.text.secondary,
    textDecoration: 'none',
    border: `1px dashed ${theme.palette.divider}`,
    borderRadius: theme.shape.cardRadius,
    [dense ? '&:focus-within' : '&:hover']: highlight,
  };
});
