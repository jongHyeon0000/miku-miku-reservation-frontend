import { Box, Button } from '@mui/material';
import { alpha, styled } from '@mui/material/styles';

/** 분류 목록 패널 배치 (5개 축이 같은 모양을 쓴다) */
export const TreeLayout = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '240px 1fr',
  gap: theme.spacing(2),
  alignItems: 'start',
}));

/** 하위 일괄 삭제를 시작하는 점선 칸. 추가 칸(AddButton)과 모양이 같고 경고색이다 */
export const BulkDeleteButton = styled(Button)(({ theme }) => ({
  width: '100%',
  padding: theme.spacing(1.5, 0),
  borderStyle: 'dashed',
  borderColor: alpha(theme.palette.error.main, theme.tint.line),
  '&:hover': { borderStyle: 'dashed' },
}));
