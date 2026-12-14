import { Box, IconButton, ListItemButton, Typography } from '@mui/material';
import { alpha, styled } from '@mui/material/styles';
import { RowBox } from '@/app/common/style/CommonList.style';
import { ThumbAvatar } from '@/app/common/style/CommonMedia.style';
import { BoldText } from '@/app/common/style/CommonText.style';

/**
 * 글꼴이 다른 글자를 한 줄에 둘 때, 줄 상자를 대문자 높이~기준선으로 잘라 글자 자체의 세로 가운데가 맞게 한다.
 * (가운데 맞춤만 하면 글꼴마다 줄 상자 안 글자 위치가 달라 1px 안팎 어긋난다)
 */
const TRIM_TO_GLYPH = { textBox: 'trim-both cap alphabetic' };

/** 강조 줄(highlighted)을 켜고 끄는 속성. DOM 으로 넘기지 않는다 */
interface HighlightedProps {
  /** true 면 포인트 색으로 강조한다 (템플릿 목록의 "전체" 줄) */
  highlighted?: boolean;
}

const notHighlighted = (prop: PropertyKey) => prop !== 'highlighted';

/**
 * 분류 한 줄. 설명 줄이 없어 이름 한 줄이므로 위아래 여백만 RowBox 보다 좁다.
 * 좌우 여백, 줄무늬, 위쪽 선, 마우스 올림 색은 RowBox 를 그대로 물려받는다(공통 RowBox 는 바뀌지 않는다).
 * highlighted 면 줄무늬 대신 포인트 색을 옅게 깔고, 마우스를 올리면 조금 더 진해진다
 */
export const CategoryRowBox = styled(RowBox, { shouldForwardProp: notHighlighted })<HighlightedProps>(({ theme, highlighted = false }) => {
  const padding = {
    paddingTop: theme.spacing(1),
    paddingBottom: theme.spacing(1),
  };

  if (!highlighted) {
    return padding;
  }

  return {
    ...padding,
    '&:nth-of-type(odd), &:nth-of-type(even)': { backgroundColor: alpha(theme.palette.primary.main, 0.12) },
    '&:hover': { backgroundColor: alpha(theme.palette.primary.main, 0.18) },
  };
});

/** 분류 줄의 썸네일. highlighted 면 바탕과 아이콘을 포인트 색으로 (공통 ThumbAvatar 는 바뀌지 않는다) */
export const RowThumb = styled(ThumbAvatar, { shouldForwardProp: notHighlighted })<HighlightedProps>(({ theme, highlighted = false }) => {
  if (!highlighted) {
    return {};
  }

  return {
    color: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.26),
  };
});

/** 이름과 그 옆 칸(템플릿 개수, 검색된 항목 칩)을 한 줄에 놓는 글 칸. 남은 폭을 모두 차지하고 각 요소를 세로 가운데로 맞춘다 */
export const TextBox = styled(Box)(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
}));

/** 분류 이름. 옆 글자와 글자 가운데가 맞게 줄 상자를 글자 높이로 자른다. highlighted 면 포인트 색 */
export const RowName = styled(BoldText, { shouldForwardProp: notHighlighted })<HighlightedProps>(({ theme, highlighted = false }) => {
  if (!highlighted) {
    return TRIM_TO_GLYPH;
  }

  return { ...TRIM_TO_GLYPH, color: theme.palette.primary.main };
});

/**
 * 이름 옆의 작은 회색 글자 (템플릿 목록의 개수). 이름과 글자 가운데가 맞게 줄 상자를 글자 높이로 자른다.
 * 상자가 글자보다 작아지므로 noWrap(overflow: hidden)을 쓰면 글자 위아래가 잘린다. 줄바꿈만 막는다
 */
export const RowMetaText = styled(Typography)(({ theme }) => ({
  ...TRIM_TO_GLYPH,
  flexShrink: 0,
  whiteSpace: 'nowrap',
  /* 옆 검색 칩 글자와 같은 크기. 1배 화면에서 이름과 글자 높이 차이가 짝수 칸이 되어 가운데가 정확히 맞는다 */
  fontSize: '0.8125rem',
  color: theme.palette.text.secondary,
})) as typeof Typography;

/** 취소선을 그을 수 있는 글자 칸 (struck 면 가운데 줄이 그어진다. 가져오기 확인 창의 제외 항목) */
export const StruckText = styled('span', { shouldForwardProp: (prop) => prop !== 'struck' })<{ struck?: boolean }>(({ struck = false }) => ({
  textDecoration: struck ? 'line-through' : 'none',
}));

/** 줄 오른쪽 맨 앞의 설명 (i) 버튼. 옆 삭제 버튼(IconButton small)과 같은 크기이고, 마우스를 올리면 포인트 색이 된다 */
export const InfoButton = styled(IconButton)(({ theme }) => ({
  color: theme.palette.text.secondary,
  cursor: 'help',
  '&:hover': { color: theme.palette.primary.main },
}));

/** 설명이 없는 줄의 (i) 자리. 버튼과 같은 크기의 보이지 않는 칸이라 (i)가 줄마다 같은 세로 줄에 선다 */
export const InfoButtonSlot = styled(IconButton)({
  visibility: 'hidden',
});

export const GroupButton = styled(ListItemButton)(({ theme }) => ({
  borderRadius: theme.shape.borderRadius,
  '&.Mui-selected': {
    backgroundColor: theme.palette.surfaceRaised,
    color: theme.palette.primary.main,
  },
}));
