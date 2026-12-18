import { useState, type SyntheticEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Chip, Dialog, DialogContent, DialogTitle, Tab } from '@mui/material';
import AdminTemplateReviewCard, { type AdminTemplateReviewChoice } from '@/app/admin/component/AdminTemplateReviewCard';
import { SAMPLE_REVIEWS } from '@/app/admin/constant/adminTemplateSample';
import AdminTemplateScoreRuleDialog from '@/app/admin/component/AdminTemplateScoreRuleDialog';
import type { AdminTemplateReview } from '@/app/admin/interface/AdminTemplate';
import CategoryRow from '@/app/category/common/component/CategoryRow';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { DialogFieldStack, FormActions } from '@/app/common/style/CommonForm.style';
import { ColumnStack, Row, TripleGrid } from '@/app/common/style/CommonLayout.style';
import { Panel } from '@/app/common/style/CommonList.style';
import { PageContainer, PageHeader, PageTitle } from '@/app/common/style/CommonPage.style';
import { UnderlineTabs } from '@/app/common/style/CommonTabs.style';
import { showConfirmAlert } from '@/app/common/utils/AlertUtils';

/** 검토 구역 */
type ReviewTab = 'need' | 'sure';

/** 카드마다 처음 고른 값 (1등 후보, 자르기 꺼짐, 이미 사진 있으면 제외) */
const toInitialChoices = () => {
  const choices: Record<number, AdminTemplateReviewChoice> = {};

  SAMPLE_REVIEWS.forEach((review) => {
    choices[review.id] = { pick: 0, crop: false, excluded: review.hadPhoto };
  });

  return choices;
};

/** 사람이 꼭 봐야 하는 카드인지 (받기 실패, 후보 없음, 확신 낮음, 다른 문서) */
const needsCheck = (review: AdminTemplateReview) => {
  return review.candidates.length === 0 || review.lowConfidence || review.movedTitle !== '';
};

/** 저장하면 어떻게 되는지 (결과 창 글자) */
const toResultLabel = (review: AdminTemplateReview) => {
  if (review.candidates.length === 0) {
    return '사진 없이 남음';
  }

  return review.hadPhoto ? '사진 교체' : '저장됨';
};

/**
 * 검토 화면 (/admin/templates/review). 제목 줄 오른쪽에 점수 기준과 저장, 그 아래 아래에 구역 탭과 카드 3칸. 저장하면 템플릿은 완료 상태가 되고 결과 창 → 목록으로.
 * 지금은 시안이라 하드코딩 데이터(트릭컬 받은 결과)를 그린다.
 */
const AdminTemplateReviewPage = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<ReviewTab>('need');
  const [choices, setChoices] = useState(toInitialChoices);
  const [ruleOpen, setRuleOpen] = useState(false);
  const [saved, setSaved] = useState<AdminTemplateReview[] | null>(null);
  const kept = SAMPLE_REVIEWS.filter((review) => !choices[review.id].excluded);
  const needList = SAMPLE_REVIEWS.filter(needsCheck);
  const sureList = SAMPLE_REVIEWS.filter((review) => !needsCheck(review));
  const tabLists: Record<ReviewTab, AdminTemplateReview[]> = { need: needList, sure: sureList };
  const shownList = tabLists[tab];

  const handleTabChange = (_event: SyntheticEvent, value: ReviewTab) => {
    setTab(value);
  };

  const handleSave = async () => {
    const confirmed = await showConfirmAlert({ title: `${kept.length}개를 저장할까요?`, text: '고른 사진을 정사각형 PNG로 바꿔 운영에 바로 넣어요.', confirmText: '저장' });

    if (confirmed) {
      setSaved(kept);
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
            <AdminTemplateReviewCard key={review.id} review={review} choice={choices[review.id]} onChange={(choice) => setChoices({ ...choices, [review.id]: choice })} />
          ))}
        </TripleGrid>
      </ColumnStack>

      {ruleOpen && <AdminTemplateScoreRuleDialog onClose={() => setRuleOpen(false)} />}
      {saved && (
        <Dialog open fullWidth maxWidth="sm" onClose={() => navigate('/admin/templates')}>
          <DialogTitle>저장 결과</DialogTitle>
          <DialogContent>
            <DialogFieldStack>
              <Panel>
                {saved.map((review) => (
                  <CategoryRow key={review.id} name={review.name} actions={<Chip label={toResultLabel(review)} size="small" variant="outlined" />} />
                ))}
              </Panel>
            </DialogFieldStack>
          </DialogContent>
          <FormActions>
            <Button variant="contained" onClick={() => navigate('/admin/templates')}>
              목록으로
            </Button>
          </FormActions>
        </Dialog>
      )}
    </PageContainer>
  );
};

export default AdminTemplateReviewPage;
