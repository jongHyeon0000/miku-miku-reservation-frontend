import { Dialog, DialogContent, DialogTitle, Typography } from '@mui/material';
import { HIGH_SCORE } from '@/app/admin/constant/adminTemplateScore';
import type { AdminTemplateCandidate } from '@/app/admin/interface/AdminTemplate';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { ReceiptBox, TotalDivider } from '@/app/common/style/CommonCard.style';
import { DialogFieldStack, FormActions } from '@/app/common/style/CommonForm.style';
import { SpreadRow } from '@/app/common/style/CommonLayout.style';
import { BoldText, LabelText } from '@/app/common/style/CommonText.style';

interface AdminTemplateScoreDialogProps {
  /** 항목 이름 (창 제목) */
  name: string;

  /** 내역을 볼 후보 (카드에서 지금 고른 후보) */
  candidate: AdminTemplateCandidate;

  /** 닫기 */
  onClose: () => void;
}

/** 점수 글자 (더한 점수는 + 를 붙인다) */
const toPointsText = (points: number) => {
  return points > 0 ? `+${points}` : `${points}`;
};

/**
 * 점수 내역 창 (검토 카드의 점수 버튼). 예산 계산 상자처럼 더하고 뺀 줄 → 합계 선 → 합계와 확신.
 */
const AdminTemplateScoreDialog = ({ name, candidate, onClose }: AdminTemplateScoreDialogProps) => {
  const high = candidate.score >= HIGH_SCORE;

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>점수 내역 · {name}</DialogTitle>
      <DialogContent>
        <DialogFieldStack>
          <LabelText>{candidate.source}에서 찾은 사진</LabelText>
          <ReceiptBox>
            {candidate.scoreItems.map((item) => (
              <SpreadRow key={item.label}>
                <Typography variant="body2">{item.label}</Typography>
                <Typography variant="mono" color={item.points < 0 ? 'error' : 'primary'}>
                  {toPointsText(item.points)}
                </Typography>
              </SpreadRow>
            ))}
            <TotalDivider />
            <SpreadRow>
              <BoldText>합계</BoldText>
              <Typography variant="mono">{candidate.score}점</Typography>
            </SpreadRow>
          </ReceiptBox>
          <Typography variant="body2" color={high ? 'success' : 'warning'}>
            {high ? `확신 높음 (${HIGH_SCORE}점 이상)` : `확신 낮음 (${HIGH_SCORE}점 미만)`}
          </Typography>
        </DialogFieldStack>
      </DialogContent>
      <FormActions>
        <TonalButton onClick={onClose}>닫기</TonalButton>
      </FormActions>
    </Dialog>
  );
};

export default AdminTemplateScoreDialog;
