import { Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import { MutedIconButton } from '@/app/common/style/CommonButton.style';
import { ReceiptBox } from '@/app/common/style/CommonCard.style';
import { SpreadRow } from '@/app/common/style/CommonLayout.style';
import { useUiStore } from '@/store/uiStore';

interface AdminTemplateCopyBoxProps {
  /** 보여 주고 복사할 글 */
  text: string;

  /** true 면 명령처럼 고정폭 글꼴로 그린다. 아니면 본문 글꼴(프롬프트) */
  mono: boolean;
}

/**
 * 복사 칸. 어두운 면에 글을 그대로 보여 주고 오른쪽 복사 버튼으로 클립보드에 넣는다 (S2 프롬프트, S4 명령)
 */
const AdminTemplateCopyBox = ({ text, mono }: AdminTemplateCopyBoxProps) => {
  const showSnackbar = useUiStore((state) => state.showSnackbar);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    showSnackbar('복사했어요.');
  };

  return (
    <ReceiptBox>
      <SpreadRow>
        <CopyText variant={mono ? 'mono' : 'body2'}>{text}</CopyText>
        <MutedIconButton size="small" aria-label="복사" onClick={handleCopy}>
          <ContentCopyOutlinedIcon fontSize="small" />
        </MutedIconButton>
      </SpreadRow>
    </ReceiptBox>
  );
};

export default AdminTemplateCopyBox;

const CopyText = styled(Typography)(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  lineHeight: theme.typography.body1.lineHeight,
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-all',
})) as typeof Typography;
