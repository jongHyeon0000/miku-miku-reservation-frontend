import { Box, Button, IconButton, Typography } from '@mui/material';
import { motion } from 'motion/react';
import { styled } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

/** 사진(ThumbAvatar sm)의 한 변과 줄 사이 간격(theme.spacing 칸 수). 답글 선의 위치와 높이가 이 둘에서 정해진다 */
const AVATAR_SPACING = 4;
const THREAD_GAP_SPACING = 2;

/** 선 굵기(px) */
const LINE_WIDTH = 2;

/** 가지가 꺾이는 둥글기와 가지 길이(theme.spacing 칸 수) */
const BRANCH_RADIUS_SPACING = 1;
const BRANCH_WIDTH_SPACING = 2;

/** 사진 가운데에서 선 굵기의 절반을 뺀 값. 줄기와 가지의 왼쪽 선이 사진 가운데에 오게 한다 */
const lineOffset = (theme: Theme): string => {
  return `calc(${theme.spacing(AVATAR_SPACING / 2)} - ${LINE_WIDTH / 2}px)`;
};

/**
 * 댓글 묶음을 세로로 쌓는 칸 (댓글 한 묶음과 그 답글들, 묶음과 묶음 사이)
 */
export const CommentStack = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(THREAD_GAP_SPACING),
}));

/**
 * 댓글 한 줄 (왼쪽은 사진 칸, 오른쪽은 내용). 위쪽 맞춤이라 내용이 길어도 사진은 맨 위에 있다.
 * 알림을 눌러 이 줄로 바로 이동했을 때 고정된 GNB(툴바 높이 64) 밑에 가리지 않도록, GNB 높이에 댓글 묶음 사이 간격(THREAD_GAP_SPACING)을 더한 만큼 위에 두고 멈춘다. 도착한 줄은 한 번 깜빡인다(motion)
 */
export const CommentRow = styled(motion.div)(({ theme }) => ({
  display: 'flex',
  alignItems: 'stretch',
  gap: theme.spacing(1),
  scrollMarginTop: theme.spacing(8 + THREAD_GAP_SPACING),
}));

/**
 * 사진과 그 아래 줄기를 세로로 두는 칸. 줄기는 댓글 줄 높이만큼 늘어난다
 */
export const AvatarColumn = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  flexShrink: 0,
});

/**
 * 부모 댓글의 사진 아래에서 시작하는 줄기
 */
export const Rail = styled('span')(({ theme }) => ({
  flex: 1,
  width: LINE_WIDTH,
  backgroundColor: theme.palette.divider,
}));

/**
 * 댓글 내용 칸 (이름 줄, 이미지, 글을 세로로 쌓는다)
 */
export const CommentBody = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.5),
  flex: 1,
  minWidth: 0,
}));

/**
 * 답글 목록. 줄기가 서 있는 자리(부모 사진 가운데)로 왼쪽을 맞춘다
 */
export const ReplyList = styled(CommentStack)(({ theme }) => ({
  marginLeft: lineOffset(theme),
}));

/**
 * 답글 한 줄 둘레. 왼쪽에 ㄴ 모양 가지를 그리고, 다음 답글이 있으면 줄기를 그 아래까지 잇는다
 */
export const ReplyItem = styled(Box)(({ theme }) => ({
  position: 'relative',
  paddingLeft: theme.spacing(3),
  '&::before': {
    content: '""',
    position: 'absolute',
    left: 0,
    top: `-${theme.spacing(THREAD_GAP_SPACING)}`,
    width: theme.spacing(BRANCH_WIDTH_SPACING),
    height: theme.spacing(THREAD_GAP_SPACING + AVATAR_SPACING / 2),
    borderLeft: `${LINE_WIDTH}px solid ${theme.palette.divider}`,
    borderBottom: `${LINE_WIDTH}px solid ${theme.palette.divider}`,
    borderBottomLeftRadius: theme.spacing(BRANCH_RADIUS_SPACING),
  },
  '&:not(:last-child)::after': {
    content: '""',
    position: 'absolute',
    left: 0,
    top: theme.spacing(BRANCH_RADIUS_SPACING),
    bottom: `-${theme.spacing(THREAD_GAP_SPACING)}`,
    borderLeft: `${LINE_WIDTH}px solid ${theme.palette.divider}`,
  },
}));

/**
 * 댓글 이미지 묶음 (틈 없이 붙은 정사각형 이미지들, 모서리를 둥글리지 않는다)
 */
export const CommentImages = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignSelf: 'flex-start',
  '& > img': {
    width: theme.spacing(12),
    height: theme.spacing(12),
  },
}));

/**
 * 댓글 글자 (줄바꿈을 살리고 긴 글은 칸 안에서 줄을 바꾼다)
 */
export const CommentText = styled(Typography)({
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
});

/**
 * 삭제, 탈퇴 자리 표시 글자
 */
export const HiddenText = styled(CommentText)(({ theme }) => ({
  color: theme.palette.text.secondary,
  fontStyle: 'italic',
}));

/**
 * 답글 대상(@이름) 글자
 */
export const MentionText = styled('span')(({ theme }) => ({
  marginRight: theme.spacing(0.5),
  color: theme.palette.secondary.main,
  fontWeight: theme.typography.fontWeightBold,
}));

/**
 * 댓글 쓰기 상자 (이미지 줄과 입력 줄을 한 테두리 안에 담는다). 글을 쓰는 중이면 테두리가 포인트 색이다
 */
export const CommentFormBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.shape.borderRadius,
  '&:focus-within': {
    borderColor: theme.palette.primary.main,
  },
}));

/**
 * 댓글 쓰기 상자의 입력 줄 (글 칸, 이미지 버튼, 안내 아이콘, 등록 버튼을 가로로)
 */
export const CommentInputLine = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-end',
  gap: theme.spacing(1),
  padding: theme.spacing(0.75, 1, 0.75, 1.75),
}));

/**
 * 붙인 이미지 미리보기 줄 (글 칸 위)
 */
export const PreviewRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(1),
  padding: theme.spacing(1.75, 1.75, 0),
}));

/**
 * 미리보기 칸 (모서리를 둥글리지 않은 정사각형, 모서리에 빼기 버튼이 걸친다)
 */
export const PreviewFrame = styled(Box)(({ theme }) => ({
  position: 'relative',
  width: theme.spacing(8),
  height: theme.spacing(8),
  backgroundColor: theme.palette.surfaceRaised,
}));

/**
 * 미리보기 칸 모서리의 빼기(×) 버튼
 */
export const RemoveButton = styled(IconButton)(({ theme }) => ({
  position: 'absolute',
  top: theme.spacing(-0.75),
  right: theme.spacing(-0.75),
  padding: theme.spacing(0.25),
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.menuSurfaceSub,
  border: `1px solid ${theme.palette.divider}`,
  '&:hover': { backgroundColor: theme.palette.menuSurface },
}));

/**
 * "답글" 버튼 (작은 글자 버튼). 기본 버튼보다 안쪽 여백과 글자를 줄여 댓글 아래 간격을 덜 차지한다
 */
export const ReplyButton = styled(Button)(({ theme }) => ({
  minWidth: 0,
  padding: theme.spacing(0.25, 0.75),
  color: theme.palette.text.secondary,
  ...theme.typography.caption,
}));

/**
 * 댓글 ⋮ 메뉴 버튼 (작은 아이콘 버튼, 글자 보조색)
 */
export const MenuButton = styled(IconButton)(({ theme }) => ({
  color: theme.palette.text.secondary,
}));
