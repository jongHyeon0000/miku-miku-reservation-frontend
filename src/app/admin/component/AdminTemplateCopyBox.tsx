import { Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import { MutedIconButton } from '@/app/common/style/CommonButton.style';
import { ReceiptBox } from '@/app/common/style/CommonCard.style';
import { SpreadRow } from '@/app/common/style/CommonLayout.style';
import { useUiStore } from '@/store/uiStore';

/**
 * 복사 칸. 어두운 면에 글을 그대로 보여 주고 오른쪽 복사 버튼으로 클립보드에 넣는다 (프롬프트)
 * text: 보여 주고 복사할 글
 */
const AdminTemplateCopyBox = ({ text }: { text: string }) => {
  const showSnackbar = useUiStore((state) => state.showSnackbar);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    showSnackbar('복사했어요.');
  };

  return (
    <ReceiptBox>
      <SpreadRow>
        <CopyText variant="body2">{text}</CopyText>
        <MutedIconButton size="small" aria-label="복사" onClick={handleCopy}>
          <ContentCopyOutlinedIcon fontSize="small" />
        </MutedIconButton>
      </SpreadRow>
    </ReceiptBox>
  );
};

export default AdminTemplateCopyBox;

/** ───────── styles ───────── */

const CopyText = styled(Typography)(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  lineHeight: theme.typography.body1.lineHeight,
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-all',
})) as typeof Typography;
