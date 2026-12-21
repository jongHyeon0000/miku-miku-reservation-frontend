import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Dialog, DialogContent, DialogTitle, Typography } from '@mui/material';
import { TEMPLATE_COLLECT_START_MESSAGES } from '@/app/admin/constant/templateCollect';
import type { AdminTemplateCollectJob } from '@/app/admin/interface/AdminTemplateCollectJob';
import type { AdminTemplateGroup } from '@/app/admin/interface/AdminTemplateGroup';
import useReadAdminTemplateCollect from '@/app/admin/service/useReadAdminTemplateCollect';
import { requestTemplateCollect } from '@/app/admin/utils/TemplateCollectUtils';
import ErrorView from '@/app/common/component/ErrorView';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { UsageBar } from '@/app/common/style/CommonCard.style';
import { DialogFieldStack, FormActions } from '@/app/common/style/CommonForm.style';
import { SpreadRow } from '@/app/common/style/CommonLayout.style';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';

interface AdminTemplateProgressDialogProps {
  /** 사진 받는 중인 템플릿 (창 제목은 이름, 진행은 가장 최근 받기 작업) */
  group: AdminTemplateGroup;

  /** 닫기 (받기는 계속된다) */
  onClose: () => void;
}

/** 진행 줄 왼쪽 글자 (다 받았으면 끝, 아니면 지금 받는 항목) */
const toCurrentText = (job: AdminTemplateCollectJob | null | undefined, finished: boolean) => {
  if (finished) {
    return '다 받았어요.';
  }

  if (!job || job.currentName === undefined) {
    return '받는 중';
  }

  return `받는 중: ${job.currentName}`;
};

/**
 * 사진 받는 중 창. 지금 받는 항목 이름, 받은 개수 / 전체, 진행 막대만 보여 준다(2초마다 다시 읽음). 다 받으면(검토 대기) 검토하기.
 * 창을 열 때 확장 프로그램에 받기 시작을 한 번 더 보낸다. 브라우저를 껐다 켜거나 확장 프로그램을 나중에 깔아 받기가 멈췄으면 이어서 받고, 받는 중이면 아무 일도 없다.
 */
const AdminTemplateProgressDialog = ({ group, onClose }: AdminTemplateProgressDialogProps) => {
  const navigate = useNavigate();
  const showSnackbar = useUiStore((state) => state.showSnackbar);
  const hasJob = group.collectJobId !== undefined;
  const collectJobId = group.collectJobId ?? 0;
  const { adminTemplateCollect, fetchReadAdminTemplateCollect } = useReadAdminTemplateCollect(collectJobId, hasJob);

  /* 받기를 시작하지 못했을 때만 알린다 (확장 프로그램 없음, 허용 대기). 받는 중이면 조용히 지나간다 */
  useEffect(() => {
    if (!hasJob) {
      return;
    }

    const restart = async () => {
      const result = await requestTemplateCollect([collectJobId]);

      if (result === 'started') {
        return;
      }

      const { message, severity } = TEMPLATE_COLLECT_START_MESSAGES[result];
      showSnackbar(message, severity);
    };

    restart();
  }, [collectJobId, hasJob, showSnackbar]);

  if (adminTemplateCollect !== undefined && adminTemplateCollect.code !== API_CODE.OK) {
    return (
      <Dialog open onClose={onClose} fullWidth maxWidth="sm">
        <ErrorView message={adminTemplateCollect.message} onRetry={fetchReadAdminTemplateCollect} />
      </Dialog>
    );
  }

  const job = adminTemplateCollect?.data;
  const received = job ? job.received : 0;
  const total = job ? job.total : 0;
  const finished = job ? job.status !== 'COLLECTING' : false;

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>사진 받는 중 · {group.name}</DialogTitle>
      <DialogContent>
        <DialogFieldStack>
          <SpreadRow>
            <Typography variant="body2" color="textSecondary">
              {toCurrentText(job, finished)}
            </Typography>
            <Typography variant="mono">
              {received} / {total}
            </Typography>
          </SpreadRow>
          <UsageBar variant="determinate" value={total === 0 ? 0 : Math.round((received / total) * 100)} />
        </DialogFieldStack>
      </DialogContent>
      <FormActions>
        <TonalButton onClick={onClose}>닫기</TonalButton>
        {finished && (
          <Button variant="contained" onClick={() => navigate(`/admin/templates/review/${collectJobId}`)}>
            검토하기
          </Button>
        )}
      </FormActions>
    </Dialog>
  );
};

export default AdminTemplateProgressDialog;
