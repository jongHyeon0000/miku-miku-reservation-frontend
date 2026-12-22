import { useNavigate } from 'react-router-dom';
import { Button, Dialog, DialogContent, DialogTitle, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import {
  TEMPLATE_COLLECT_BUSY_MESSAGE,
  TEMPLATE_COLLECT_FAIL_TEXTS,
  TEMPLATE_COLLECT_PHASE_LABELS,
  TEMPLATE_COLLECT_PHASE_STATES,
  TEMPLATE_COLLECT_START_MESSAGES,
} from '@/app/admin/constant/templateCollect';
import useTemplateCollectClock from '@/app/admin/hook/useTemplateCollectClock';
import type { AdminTemplateCollectJob } from '@/app/admin/interface/AdminTemplateCollectJob';
import type { AdminTemplateGroup } from '@/app/admin/interface/AdminTemplateGroup';
import useDeleteAdminTemplateCollect from '@/app/admin/service/useDeleteAdminTemplateCollect';
import useReadAdminTemplateCollect from '@/app/admin/service/useReadAdminTemplateCollect';
import useUpdateAdminTemplateCollectResume from '@/app/admin/service/useUpdateAdminTemplateCollectResume';
import { isCollectStalled, requestTemplateCollect, toFailedAtText, toStalledTimeText } from '@/app/admin/utils/TemplateCollectUtils';
import ErrorView from '@/app/common/component/ErrorView';
import { TonalButton, TonalDangerButton } from '@/app/common/style/CommonButton.style';
import { UsageBar } from '@/app/common/style/CommonCard.style';
import { DialogFieldStack, FormActions } from '@/app/common/style/CommonForm.style';
import { SpreadRow } from '@/app/common/style/CommonLayout.style';
import { LabelText, LabelValueGrid, LabelValueRow } from '@/app/common/style/CommonText.style';
import { showConfirmAlert } from '@/app/common/utils/AlertUtils';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';

interface AdminTemplateProgressDialogProps {
  /** 사진 받는 중이거나 받기 실패인 템플릿 (창 제목은 이름, 진행은 가장 최근 받기 작업) */
  group: AdminTemplateGroup;

  /** [다시 시도]를 누른 시각(밀리초). 진행 멈춤을 이 시각부터 다시 잰다. 누른 적이 없으면 undefined */
  retriedAt: number | undefined;

  /** [다시 시도]를 눌렀을 때 (목록 줄도 진행 멈춤을 다시 재게 한다) */
  onRetry: () => void;

  /** 닫기 (받기는 계속된다) */
  onClose: () => void;
}

interface CurrentItemRowProps {
  /** 받는 중인 받기 작업 */
  job: AdminTemplateCollectJob;

  /** 진행 멈춤이면 true (이름 뒤에 멈춤을 붙인다) */
  stalled: boolean;
}

/** 받기 취소 확인창 글자 */
const CANCEL_COLLECT_ALERT = {
  title: '받기를 취소할까요?',
  text: '지금까지 받은 사진도 모두 지워져요. 다시 받기로 처음부터 받을 수 있어요.',
  confirmText: '취소하기',
};

/** 문서를 받는 단계인지 (문서, 판매처 사이트). 받은 수는 받은 문서로 세고 막대는 분홍이다 */
const isDocumentPhase = (job: AdminTemplateCollectJob) => {
  return job.phase === 'DOCUMENT' || job.phase === 'SITE';
};

/** 창 제목 앞 글자 (받기 실패, 사진 받기 끝, 진행 멈춤, 단계별 받는 중) */
const toTitleText = (job: AdminTemplateCollectJob, stalled: boolean) => {
  if (job.status === 'FAILED') {
    return '받기 실패';
  }

  if (job.status !== 'COLLECTING') {
    return '사진 받기 끝';
  }

  if (stalled) {
    return '진행 멈춤';
  }

  if (job.phase === undefined) {
    return TEMPLATE_COLLECT_PHASE_LABELS.IMAGE;
  }

  return TEMPLATE_COLLECT_PHASE_LABELS[job.phase];
};

/** 받은 수 (문서 단계는 받은 문서, 그 밖은 받은 항목) */
const toDoneCount = (job: AdminTemplateCollectJob) => {
  if (isDocumentPhase(job) && job.documentReceived !== undefined) {
    return job.documentReceived;
  }

  return job.received;
};

/** 진행 막대 색 (실패는 빨강, 문서 단계는 분홍, 사진 단계는 골드) */
const toBarColor = (job: AdminTemplateCollectJob) => {
  if (job.status === 'FAILED') {
    return 'error';
  }

  return isDocumentPhase(job) ? 'secondary' : 'primary';
};

/**
 * 지금 받는 항목 줄 (이름, 진행 멈춤이면 뒤에 멈춤). 몇 번째인지는 위의 받은 수 줄이 보여 준다. 서버가 이름을 주지 않으면 줄을 그리지 않는다
 */
const CurrentItemRow = ({ job, stalled }: CurrentItemRowProps) => {
  if (job.currentName === undefined) {
    return null;
  }

  return (
    <LabelValueRow>
      <LabelText>지금 받는 항목</LabelText>
      <Typography variant="body2">
        {job.currentName}
        {stalled && (
          <>
            {' '}
            <Typography variant="meta" color="textSecondary" component="span">
              (멈춤)
            </Typography>
          </>
        )}
      </Typography>
    </LabelValueRow>
  );
};

/**
 * 사진 받기 창. 받은 수 / 전체, 진행 막대, 이름표 줄(지금 상태, 조치법, 지금 받는 항목 또는 실패 이유, 실패한 때, 자세한 내용)을 보여 준다(받는 중이면 2초마다 다시 읽음).
 * 받는 중: 단계(문서, 판매처 사이트, 사진)별 제목과 막대 색, [받기 취소]. 1분 넘게 새로 받은 것이 없으면 진행 멈춤이 되고 [다시 시도]로 받기 시작을 다시 보낸다.
 * 받기 실패: 실패 이유와 조치법, [받기 취소], [이어 받기]. 다 받으면(검토 대기) [검토하기].
 */
const AdminTemplateProgressDialog = ({ group, retriedAt, onRetry, onClose }: AdminTemplateProgressDialogProps) => {
  const navigate = useNavigate();
  const showSnackbar = useUiStore((state) => state.showSnackbar);
  const showResult = useUiStore((state) => state.showResult);
  const hasJob = group.collectJobId !== undefined;
  const collectJobId = group.collectJobId ?? 0;
  const { adminTemplateCollect, fetchReadAdminTemplateCollect } = useReadAdminTemplateCollect(collectJobId, hasJob);
  const { deleteAdminTemplateCollectLoading, fetchDeleteAdminTemplateCollect } = useDeleteAdminTemplateCollect();
  const { updateAdminTemplateCollectResumeLoading, fetchUpdateAdminTemplateCollectResume } = useUpdateAdminTemplateCollectResume();
  const saving = deleteAdminTemplateCollectLoading || updateAdminTemplateCollectResumeLoading;
  const job = adminTemplateCollect?.data;
  const collecting = job ? job.status === 'COLLECTING' : false;
  const now = useTemplateCollectClock(collecting);

  /* 받기 취소: 받는 중이거나 실패한 작업과 받은 사진을 모두 지운다. 지우면 창을 닫는다 */
  const handleCancel = async () => {
    const confirmed = await showConfirmAlert({
      title: CANCEL_COLLECT_ALERT.title,
      text: CANCEL_COLLECT_ALERT.text,
      confirmText: CANCEL_COLLECT_ALERT.confirmText,
      danger: true,
      focusCancel: true,
    });

    if (!confirmed) {
      return;
    }

    const res = await fetchDeleteAdminTemplateCollect(collectJobId);
    showResult(res);

    if (res.code === API_CODE.OK) {
      onClose();
    }
  };

  /* 다시 시도: 진행 멈춤을 지금부터 다시 재고, 확장 프로그램에 받기 시작을 다시 보낸다 */
  const handleRetry = async () => {
    onRetry();

    const result = await requestTemplateCollect([collectJobId]);
    const { message, severity } = TEMPLATE_COLLECT_START_MESSAGES[result];

    showSnackbar(message, severity);
  };

  /* 이어 받기: 받기 실패를 받는 중으로 돌리고 창을 닫은 뒤 확장 프로그램에 받기 시작을 보낸다 */
  const handleResume = async () => {
    const res = await fetchUpdateAdminTemplateCollectResume(collectJobId);

    if (res.code === API_CODE.TEMPLATE_COLLECT_BUSY) {
      showSnackbar(TEMPLATE_COLLECT_BUSY_MESSAGE, 'warning');
      return;
    }

    if (res.code !== API_CODE.OK) {
      showResult(res);
      return;
    }

    onClose();

    const result = await requestTemplateCollect([collectJobId]);
    const { message, severity } = TEMPLATE_COLLECT_START_MESSAGES[result];

    showSnackbar(message, severity);
  };

  if (adminTemplateCollect !== undefined && adminTemplateCollect.code !== API_CODE.OK) {
    return (
      <Dialog open onClose={onClose} fullWidth maxWidth="sm">
        <ErrorView message={adminTemplateCollect.message} onRetry={fetchReadAdminTemplateCollect} />
      </Dialog>
    );
  }

  /* 처음 읽는 동안은 그리지 않는다 */
  if (!job) {
    return null;
  }

  const failed = job.status === 'FAILED';
  const finished = !collecting && !failed;
  const stalled = collecting && isCollectStalled(job.lastReceivedAt, retriedAt, now);
  const doneCount = toDoneCount(job);
  const doneLabel = !failed && isDocumentPhase(job) ? '받은 문서' : '받은 항목';
  const percent = job.total === 0 ? 0 : Math.round((doneCount / job.total) * 100);
  const failText = job.failReason === undefined ? TEMPLATE_COLLECT_FAIL_TEXTS.UNKNOWN : TEMPLATE_COLLECT_FAIL_TEXTS[job.failReason];
  const phaseState = job.phase === undefined ? TEMPLATE_COLLECT_PHASE_STATES.IMAGE : TEMPLATE_COLLECT_PHASE_STATES[job.phase];

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {toTitleText(job, stalled)} · {group.name}
      </DialogTitle>
      <DialogContent>
        <DialogFieldStack>
          <SpreadRow>
            <Typography variant="body2" color="textSecondary">
              {doneLabel}
            </Typography>
            <Typography variant="mono">
              {doneCount} / {job.total}
            </Typography>
          </SpreadRow>
          <UsageBar variant="determinate" value={percent} color={toBarColor(job)} />
          <ProgressGrid>
            {failed && (
              <>
                <LabelValueRow>
                  <LabelText>실패 이유</LabelText>
                  <Typography variant="body2" color="warning">
                    {failText.reason}
                  </Typography>
                </LabelValueRow>
                <LabelValueRow>
                  <LabelText>조치법</LabelText>
                  <Typography variant="body2" color="error">
                    {failText.action}
                  </Typography>
                </LabelValueRow>
                {job.failedAt !== undefined && (
                  <LabelValueRow>
                    <LabelText>실패한 때</LabelText>
                    <Typography variant="body2">{toFailedAtText(job.failedAt, now)}</Typography>
                  </LabelValueRow>
                )}
                {job.failDetail !== undefined && (
                  <LabelValueRow>
                    <LabelText>자세한 내용</LabelText>
                    <Typography variant="mono">{job.failDetail}</Typography>
                  </LabelValueRow>
                )}
              </>
            )}
            {finished && (
              <LabelValueRow>
                <LabelText>지금 상태</LabelText>
                <Typography variant="body2" color="success">
                  사진을 다 받았어요. [검토하기]에서 사진을 고르고 저장하세요.
                </Typography>
              </LabelValueRow>
            )}
            {stalled && job.lastReceivedAt !== undefined && (
              <>
                <LabelValueRow>
                  <LabelText>지금 상태</LabelText>
                  <Typography variant="body2" color="warning">
                    {toStalledTimeText(job.lastReceivedAt, retriedAt, now)}째 새로 받은 항목이 없어요.
                  </Typography>
                </LabelValueRow>
                <LabelValueRow>
                  <LabelText>조치법</LabelText>
                  <Typography variant="body2" color="error">
                    [다시 시도]를 누르세요. 나무위키 허용 창이 뜨면 [허용]을 누르고, 그래도 멈춰 있으면 이 탭을 새로고침한 뒤 다시 누르세요.
                  </Typography>
                </LabelValueRow>
              </>
            )}
            {collecting && !stalled && (
              <LabelValueRow>
                <LabelText>지금 상태</LabelText>
                <Typography variant="body2" color="success">
                  {phaseState}
                </Typography>
              </LabelValueRow>
            )}
            {collecting && <CurrentItemRow job={job} stalled={stalled} />}
          </ProgressGrid>
        </DialogFieldStack>
      </DialogContent>
      <FormActions>
        <TonalButton onClick={onClose}>닫기</TonalButton>
        {!finished && (
          <TonalDangerButton disabled={saving} onClick={handleCancel}>
            받기 취소
          </TonalDangerButton>
        )}
        {stalled && (
          <Button variant="contained" onClick={handleRetry}>
            다시 시도
          </Button>
        )}
        {failed && (
          <Button variant="contained" disabled={saving} onClick={handleResume}>
            이어 받기
          </Button>
        )}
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

/** ───────── styles ───────── */

/** 이름표 줄 묶음. 창 본문 글자(body2) 크기로 맞춘다 */
const ProgressGrid = styled(LabelValueGrid)(({ theme }) => ({
  ...theme.typography.body2,
}));
