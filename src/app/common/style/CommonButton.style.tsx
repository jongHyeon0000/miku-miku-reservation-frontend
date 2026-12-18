import { Button, IconButton } from '@mui/material';
import { alpha, styled, type Theme } from '@mui/material/styles';

/** 꽉 찬 버튼(contained)과 같은 좌우 여백. 은은한 버튼도 바탕이 있는 버튼이라 글자 버튼(text)의 좁은 여백을 쓰지 않는다 */
const filledPadding = (theme: Theme) => ({
  padding: theme.spacing(0.75, 2),
  '&.MuiButton-sizeSmall': { padding: theme.spacing(0.5, 1.25) },
  '&.MuiButton-sizeLarge': { padding: theme.spacing(1, 2.75) },
});

/** 은은하게 색을 깐 버튼 (꽉 찬 contained 버튼보다 한 단계 약하게). 여백은 꽉 찬 버튼과 같고, 누를 수 없을 때는 MUI 기본 비활성 모양(회색 바탕, 흐린 글자)이다 */
export const TonalButton = styled(Button)(({ theme }) => ({
  ...filledPadding(theme),
  color: theme.palette.primary.main,
  fontWeight: theme.typography.fontWeightBold,
  backgroundColor: alpha(theme.palette.primary.main, theme.tint.tonal),
  '&:hover': { backgroundColor: alpha(theme.palette.primary.main, theme.tint.tonalHover) },
  '&.Mui-disabled': { color: theme.palette.action.disabled, backgroundColor: theme.palette.action.disabledBackground },
}));

/** 은은하게 경고색을 깐 버튼 (삭제, 탈퇴). 누를 수 없을 때는 TonalButton 과 같은 회색이다 */
export const TonalDangerButton = styled(Button)(({ theme }) => ({
  ...filledPadding(theme),
  color: theme.palette.error.main,
  fontWeight: theme.typography.fontWeightBold,
  backgroundColor: alpha(theme.palette.error.main, theme.tint.tonal),
  '&:hover': { backgroundColor: alpha(theme.palette.error.main, theme.tint.tonalHover) },
  '&.Mui-disabled': { color: theme.palette.action.disabled, backgroundColor: theme.palette.action.disabledBackground },
}));

/** 글자 보조색(회색) 아이콘 버튼. 줄 오른쪽의 덜 위험한 동작(댓글 ⋮ 메뉴, 관리자 탭 이름 수정)에 쓴다. 삭제는 IconButton color="error" */
export const MutedIconButton = styled(IconButton)(({ theme }) => ({
  color: theme.palette.text.secondary,
}));
