import { useState, type SyntheticEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Tab } from '@mui/material';
import AdminTemplateReviewCard from '@/app/admin/component/AdminTemplateReviewCard';
import AdminTemplateSaveResultDialog from '@/app/admin/component/AdminTemplateSaveResultDialog';
import AdminTemplateScoreRuleDialog from '@/app/admin/component/AdminTemplateScoreRuleDialog';
import type { AdminTemplateReview } from '@/app/admin/interface/AdminTemplateReview';
import type { AdminTemplateReviewChoice } from '@/app/admin/interface/AdminTemplateReviewChoice';
import type { AdminTemplateSavePick } from '@/app/admin/interface/AdminTemplateSavePick';
import type { AdminTemplateSaveResult } from '@/app/admin/interface/AdminTemplateSaveResult';
import useDeleteAdminTemplateCollect from '@/app/admin/service/useDeleteAdminTemplateCollect';
import useReadAdminTemplateCollect from '@/app/admin/service/useReadAdminTemplateCollect';
import useReadAdminTemplateReviewList from '@/app/admin/service/useReadAdminTemplateReviewList';
import useUpdateAdminTemplateCollect from '@/app/admin/service/useUpdateAdminTemplateCollect';
import { toHighScore } from '@/app/admin/utils/AdminTemplateUtils';
import ErrorView from '@/app/common/component/ErrorView';
import LoadingOverlay from '@/app/common/component/loading/LoadingOverlay';
import { TonalButton, TonalDangerButton } from '@/app/common/style/CommonButton.style';
import { ColumnStack, Row, TripleGrid } from '@/app/common/style/CommonLayout.style';
import { PageContainer, PageHeader, PageTitle } from '@/app/common/style/CommonPage.style';
import { UnderlineTabs } from '@/app/common/style/CommonTabs.style';
import { showConfirmAlert } from '@/app/common/utils/AlertUtils';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';

/** 검토 구역 */
type ReviewTab = 'need' | 'sure';

/** 저장 확인창 글자 */
const SAVE_ALERT = {
  title: (count: number) => `${count}개를 저장할까요?`,
  text: '고른 사진을 정사각형 PNG로 바꿔 운영에 바로 넣어요.',
  confirmText: '저장',
};

/** 검토 취소 확인창 글자 */
const CANCEL_REVIEW_ALERT = {
  title: '검토를 취소할까요?',
  text: '받은 사진을 모두 지우고, 다시 받기로 처음부터 받을 수 있어요.',
  confirmText: '취소하기',
};

/** 카드의 처음 고른 값 (1등 후보, 자르기 꺼짐, 이미 사진 있으면 제외, 서버가 정한 파일 이름) */
const toInitialChoice = (review: AdminTemplateReview): AdminTemplateReviewChoice => {
  return { pick: 0, crop: false, excluded: review.hadPhoto, fileName: review.fileName ?? '' };
};

/** 사람이 꼭 봐야 하는 카드인지 (받기 실패, 후보 없음, 확신 낮음, 다른 문서) */
const needsCheck = (review: AdminTemplateReview) => {
  return review.candidates.length === 0 || review.lowConfidence === true || review.movedTitle !== undefined;
};

/** 저장 요청의 고른 값 한 줄 (후보가 없으면 고른 후보를 빼고 보낸다) */
const toSavePick = (review: AdminTemplateReview, choice: AdminTemplateReviewChoice): AdminTemplateSavePick => {
  const candidate = review.candidates[choice.pick];

  return {
    collectItemId: review.collectItemId,
    candidateId: candidate ? candidate.collectCandidateId : undefined,
    crop: choice.crop,
    excluded: choice.excluded,
    fileName: choice.fileName,
  };
};

/**
 * 검토 화면 (/admin/templates/review/:collectJobId). 제목 줄 오른쪽에 점수 기준과 저장, 그 아래에 구역 탭과 카드 3칸.
 * 저장하면 고른 사진이 공식 이미지로 들어가고 템플릿은 완료가 된다. 서버가 돌려준 항목별 결과를 결과 창에 보여 주고 목록으로.
 * 검토 취소는 받은 사진을 모두 지우고 템플릿을 다시 받기(완료)로 돌린 뒤 목록으로 간다.
 */
const AdminTemplateReviewPage = () => {
  const navigate = useNavigate();
  const showResult = useUiStore((state) => state.showResult);
  const collectJobId = Number(useParams().collectJobId);
  const [tab, setTab] = useState<ReviewTab>('need');
  const [choices, setChoices] = useState<Record<number, AdminTemplateReviewChoice>>({});
  const [ruleOpen, setRuleOpen] = useState<boolean>(false);
  const [saved, setSaved] = useState<AdminTemplateSaveResult[] | null>(null);
  const { adminTemplateCollect, adminTemplateCollectLoading, fetchReadAdminTemplateCollect } = useReadAdminTemplateCollect(collectJobId);
  const { adminTemplateReviewList, adminTemplateReviewListLoading, fetchReadAdminTemplateReviewList } = useReadAdminTemplateReviewList(collectJobId);
  const { updateAdminTemplateCollectLoading, fetchUpdateAdminTemplateCollect } = useUpdateAdminTemplateCollect();
  const { deleteAdminTemplateCollectLoading, fetchDeleteAdminTemplateCollect } = useDeleteAdminTemplateCollect();
  const reading = adminTemplateCollectLoading || adminTemplateReviewListLoading;

  const handleTabChange = (_event: SyntheticEvent, value: ReviewTab) => {
    setTab(value);
  };

  if (adminTemplateCollect !== undefined && adminTemplateCollect.code !== API_CODE.OK) {
    return <ErrorView message={adminTemplateCollect.message} onRetry={fetchReadAdminTemplateCollect} />;
  }

  if (adminTemplateReviewList !== undefined && adminTemplateReviewList.code !== API_CODE.OK) {
    return <ErrorView message={adminTemplateReviewList.message} onRetry={fetchReadAdminTemplateReviewList} />;
  }

  if (adminTemplateCollect === undefined || adminTemplateReviewList === undefined) {
    return <LoadingOverlay open={reading} />;
  }

  if (adminTemplateCollect.data === null || adminTemplateReviewList.data === null) {
    return <LoadingOverlay open={reading} />;
  }

  const highScore = toHighScore(adminTemplateCollect.data);
  const reviews = adminTemplateReviewList.data;
  const choiceOf = (review: AdminTemplateReview) => choices[review.collectItemId] ?? toInitialChoice(review);
  const kept = reviews.filter((review) => !choiceOf(review).excluded);
  const needList = reviews.filter(needsCheck);
  const sureList = reviews.filter((review) => !needsCheck(review));
  const tabLists: Record<ReviewTab, AdminTemplateReview[]> = { need: needList, sure: sureList };
  const shownList = tabLists[tab];

  const handleSave = async () => {
    const confirmed = await showConfirmAlert({ title: SAVE_ALERT.title(kept.length), text: SAVE_ALERT.text, confirmText: SAVE_ALERT.confirmText });

    if (!confirmed) {
      return;
    }

    const res = await fetchUpdateAdminTemplateCollect(collectJobId, reviews.map((review) => toSavePick(review, choiceOf(review))));

    if (res.code !== API_CODE.OK || res.data === null) {
      showResult(res);
      return;
    }

    setSaved(res.data);
  };

  const handleCancelReview = async () => {
    const confirmed = await showConfirmAlert({
      title: CANCEL_REVIEW_ALERT.title,
      text: CANCEL_REVIEW_ALERT.text,
      confirmText: CANCEL_REVIEW_ALERT.confirmText,
      danger: true,
      focusCancel: true,
    });

    if (!confirmed) {
      return;
    }

    const res = await fetchDeleteAdminTemplateCollect(collectJobId);
    showResult(res);

    if (res.code === API_CODE.OK) {
      navigate('/admin/templates');
    }
  };

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle variant="h4" component="h1">
          사진 검토
        </PageTitle>
        <Row>
          <TonalButton onClick={() => setRuleOpen(true)}>점수 기준</TonalButton>
          <TonalDangerButton onClick={handleCancelReview}>검토 취소</TonalDangerButton>
          <Button variant="contained" disabled={kept.length === 0} onClick={handleSave}>
            {kept.length}개 저장
          </Button>
        </Row>
      </PageHeader>

      <ColumnStack space="xl">
        <UnderlineTabs value={tab} onChange={handleTabChange}>
          <Tab value="need" label={`확인 필요 ${needList.length}`} />
          <Tab value="sure" label={`확신 높음 ${sureList.length}`} />
        </UnderlineTabs>

        <TripleGrid>
          {shownList.map((review) => (
            <AdminTemplateReviewCard
              key={review.collectItemId}
              review={review}
              choice={choiceOf(review)}
              highScore={highScore}
              onChange={(choice) => setChoices({ ...choices, [review.collectItemId]: choice })}
            />
          ))}
        </TripleGrid>
      </ColumnStack>

      {ruleOpen && <AdminTemplateScoreRuleDialog onClose={() => setRuleOpen(false)} />}
      {saved && <AdminTemplateSaveResultDialog results={saved} onClose={() => navigate('/admin/templates')} />}

      <LoadingOverlay open={updateAdminTemplateCollectLoading || deleteAdminTemplateCollectLoading} />
    </PageContainer>
  );
};

export default AdminTemplateReviewPage;
