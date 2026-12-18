import { Button } from '@mui/material';
import { alpha, styled } from '@mui/material/styles';

/** 은은하게 색을 깐 버튼 (꽉 찬 contained 버튼보다 한 단계 약하게). 누를 수 없을 때는 MUI 기본 비활성 모양(회색 바탕, 흐린 글자)이다 */
export const TonalButton = styled(Button)(({ theme }) => ({
  color: theme.palette.primary.main,
  fontWeight: theme.typography.fontWeightBold,
  backgroundColor: alpha(theme.palette.primary.main, theme.tint.tonal),
  '&:hover': { backgroundColor: alpha(theme.palette.primary.main, theme.tint.tonalHover) },
  '&.Mui-disabled': { color: theme.palette.action.disabled, backgroundColor: theme.palette.action.disabledBackground },
}));

/** 은은하게 경고색을 깐 버튼 (삭제, 탈퇴). 누를 수 없을 때는 TonalButton 과 같은 회색이다 */
export const TonalDangerButton = styled(Button)(({ theme }) => ({
  color: theme.palette.error.main,
  fontWeight: theme.typography.fontWeightBold,
  backgroundColor: alpha(theme.palette.error.main, theme.tint.tonal),
  '&:hover': { backgroundColor: alpha(theme.palette.error.main, theme.tint.tonalHover) },
  '&.Mui-disabled': { color: theme.palette.action.disabled, backgroundColor: theme.palette.action.disabledBackground },
}));
