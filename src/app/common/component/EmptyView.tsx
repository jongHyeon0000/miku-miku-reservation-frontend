import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { StateIcon } from '@/app/common/style/CommonMedia.style';
import { StateStack } from '@/app/common/style/CommonState.style';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { styled } from '@mui/material/styles';

interface EmptyViewProps {
  /** 보여 줄 문구 (예: "등록된 상품이 없어요.") */
  message: string;

  /** 문구 바로 아래에 붙는 작은 설명 줄 (예: 다음에 할 수 있는 일). 있으면 문구가 제목처럼 커진다 */
  description?: string;

  /** 문구 아래에 둘 동작 (예: 등록 버튼) */
  action?: ReactNode;
}

/**
 * 목록이 비었을 때 보여 주는 표시. 그림 바로 아래에 문구(설명 줄이 있으면 제목 + 설명), 한 칸 띄워 동작
 */
const EmptyView = ({ message, description, action }: EmptyViewProps) => {
  return (
    <EmptyStack>
      <StateIcon>
        <InboxOutlinedIcon fontSize="inherit" />
      </StateIcon>
      {description ? (
        <TextGroup>
          <Typography variant="h6" component="p">
            {message}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        </TextGroup>
      ) : (
        <Typography color="text.secondary">{message}</Typography>
      )}
      {action && <ActionSlot>{action}</ActionSlot>}
    </EmptyStack>
  );
};

export default EmptyView;

/** ───────── styles ───────── */

/** 그림과 문구를 붙여 쌓는 상태 표시 */
const EmptyStack = styled(StateStack)(({ theme }) => ({
  gap: theme.spacing(1.5),
  textAlign: 'center',
}));

/** 제목과 설명 줄 묶음 (서로 붙어 보이게 좁은 간격) */
const TextGroup = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: theme.spacing(0.5),
}));

/** 동작 자리. 문구와 한 칸 더 띄운다 */
const ActionSlot = styled(Box)(({ theme }) => ({
  marginTop: theme.spacing(1.5),
}));
