import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Dialog, DialogContent, DialogTitle, Typography } from '@mui/material';
import { SAMPLE_REVIEWS } from '@/app/admin/constant/adminTemplateSample';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { UsageBar } from '@/app/common/style/CommonCard.style';
import { DialogFieldStack, FormActions } from '@/app/common/style/CommonForm.style';
import { SpreadRow } from '@/app/common/style/CommonLayout.style';

interface AdminTemplateProgressDialogProps {
  /** 템플릿 이름 */
  templateName: string;

  /** 받을 개수 */
  total: number;

  /** 창을 열 때까지 받은 개수 */
  received: number;

  /** 닫기 (받기는 계속된다) */
  onClose: () => void;
}

/** 시안: 하나 받는 간격 (밀리초) */
const MOCK_TICK = 300;

/**
 * 사진 받는 중 창. 지금 받는 항목 이름, 받은 개수 / 전체, 진행 막대만 보여 준다. 다 받으면 검토하기.
 * 시안이라 창이 열려 있는 동안 하나씩 올라간다.
 */
const AdminTemplateProgressDialog = ({ templateName, total, received, onClose }: AdminTemplateProgressDialogProps) => {
  const navigate = useNavigate();
  const [done, setDone] = useState(received);
  const finished = done >= total;
  const currentName = SAMPLE_REVIEWS[done % SAMPLE_REVIEWS.length].name;

  useEffect(() => {
    if (finished) {
      return undefined;
    }

    const tickTimer = setTimeout(() => setDone(done + 1), MOCK_TICK);

    return () => clearTimeout(tickTimer);
  }, [done, finished]);

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>사진 받는 중 · {templateName}</DialogTitle>
      <DialogContent>
        <DialogFieldStack>
          <SpreadRow>
            <Typography variant="body2" color="textSecondary">
              {finished ? '다 받았어요.' : `받는 중: ${currentName}`}
            </Typography>
            <Typography variant="mono">
              {done} / {total}
            </Typography>
          </SpreadRow>
          <UsageBar variant="determinate" value={Math.round((done / total) * 100)} />
        </DialogFieldStack>
      </DialogContent>
      <FormActions>
        <TonalButton onClick={onClose}>닫기</TonalButton>
        {finished && (
          <Button variant="contained" onClick={() => navigate('/admin/templates/review')}>
            검토하기
          </Button>
        )}
      </FormActions>
    </Dialog>
  );
};

export default AdminTemplateProgressDialog;
