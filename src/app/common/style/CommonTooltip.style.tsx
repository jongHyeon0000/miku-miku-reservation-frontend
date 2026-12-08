import { Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

/**
 * 제목과 (i) 아이콘을 한 줄에 놓는 글자 줄. 아이콘을 글자 줄의 세로 가운데에 맞춘다.
 * 글꼴마다 기준선 위치가 달라 기준선 맞춤으로는 아이콘이 처져 보이므로 flex 로 가운데를 맞춘다.
 */
export const InfoTitle = styled(Typography)({
  display: 'flex',
  alignItems: 'center',
}) as typeof Typography;

/** 툴팁 안의 긴 글. 입력한 줄바꿈을 그대로 보여 준다 */
export const TooltipText = styled('span')({
  whiteSpace: 'pre-line',
});

/**
 * 설명을 띄우는 (i) 아이콘. 글자 크기를 따라가게 넣어 쓴다(fontSize="inherit").
 * 제목 옆에 둘 때는 InfoTitle 안에 넣어 세로 가운데를 맞춘다(그 안에서는 verticalAlign 이 쓰이지 않는다).
 * verticalAlign 은 InfoTitle 없이 글자 줄 안에 바로 넣었을 때(분류 줄 이름 옆)의 기준선 맞춤이다.
 */
export const InfoIcon = styled(InfoOutlinedIcon)(({ theme }) => ({
  marginLeft: theme.spacing(0.5),
  verticalAlign: '-0.125em',
  color: theme.palette.text.secondary,
  cursor: 'help',
  '&:hover': { color: theme.palette.primary.main },
}));
