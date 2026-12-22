import { useState, type MouseEvent } from 'react';
import { Box, Checkbox, FormControlLabel, TextField, ToggleButton, Tooltip, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import ImageNotSupportedOutlinedIcon from '@mui/icons-material/ImageNotSupportedOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import AdminTemplateScoreDialog from '@/app/admin/component/AdminTemplateScoreDialog';
import type { AdminTemplateCandidate } from '@/app/admin/interface/AdminTemplateCandidate';
import type { AdminTemplateReview } from '@/app/admin/interface/AdminTemplateReview';
import type { AdminTemplateReviewChoice } from '@/app/admin/interface/AdminTemplateReviewChoice';
import { MutedIconButton, TonalButton } from '@/app/common/style/CommonButton.style';
import { ColumnCard, SelectableCard } from '@/app/common/style/CommonCard.style';
import { EqualToggleGroup } from '@/app/common/style/CommonForm.style';
import { SpreadRow } from '@/app/common/style/CommonLayout.style';
import { StateIcon, ThumbFrame } from '@/app/common/style/CommonMedia.style';
import { LabelText, LabelValueGrid, LabelValueRow, ValueText } from '@/app/common/style/CommonText.style';
import { TooltipText } from '@/app/common/style/CommonTooltip.style';
import { imageUrl } from '@/app/common/utils/CommonUtils';

interface AdminTemplateReviewCardProps {
  /** 검토할 항목 */
  review: AdminTemplateReview;

  /** 지금 고른 값 */
  choice: AdminTemplateReviewChoice;

  /** 확신 기준 점수 (사진 8, 로고 10. 점수 내역 창) */
  highScore: number;

  /** 고른 값이 바뀌었을 때 */
  onChange: (choice: AdminTemplateReviewChoice) => void;
}

/** 후보 칸 수 (서버 MAX_CANDIDATES). 후보가 적으면 빈 칸으로 채워 카드 높이를 맞춘다 */
const CANDIDATE_SLOTS = 5;

/** 원본 비율, 잘라서 넣기 버튼 설명 */
const CROP_TOOLTIP = '원본 비율: 투명 정사각형 가운데에 통째로 넣어요. 잘라서 넣기: 정사각형으로 잘라요(세로가 길면 위쪽, 가로가 길면 가운데).';

/** 값이 없을 때 칸 글자 */
const EMPTY = '-';

/** 상태 칸 글자 (받음, 받기 실패 이유, 사진 없음) */
const toStateText = (review: AdminTemplateReview) => {
  if (review.candidates.length > 0) {
    return '받음';
  }

  return review.failMessage ?? '문서에 사진 없음';
};

/** 확신 칸 글자 (후보가 없으면 -) */
const toConfidenceText = (review: AdminTemplateReview) => {
  if (review.candidates.length === 0) {
    return EMPTY;
  }

  return review.lowConfidence === true ? '낮음' : '높음';
};

/** 점수 · 크기 칸 글자 (크기를 못 읽었으면 점수만) */
const toScoreText = (candidate: AdminTemplateCandidate) => {
  if (candidate.width === undefined || candidate.height === undefined) {
    return `${candidate.score}점`;
  }

  return `${candidate.score}점 · ${candidate.width}×${candidate.height}`;
};

/** 후보 사진 주소 (서버가 받아 둔 사진. 없으면 빈 글자) */
const toPreviewSrc = (candidate: AdminTemplateCandidate) => {
  if (candidate.previewUrl === undefined) {
    return '';
  }

  return imageUrl(candidate.previewUrl);
};

/**
 * 후보가 없을 때 사진 칸 아이콘 (받기 실패면 느낌표, 문서에 사진이 없으면 사진 없음)
 * failed: 받기 실패인지
 */
const MissingPhotoIcon = ({ failed }: { failed: boolean }) => {
  if (failed) {
    return <ErrorOutlineOutlinedIcon fontSize="inherit" />;
  }

  return <ImageNotSupportedOutlinedIcon fontSize="inherit" />;
};

/**
 * 검토 카드. 사진 → 이름(나무위키 새 탭 아이콘) → 이름표-값 표(상태, 확신, 찾은 곳, 점수·크기, 기존 사진, 넘어간 문서) → 후보 5칸(늘 보임, 모자라면 빈 칸) → 파일 이름 → 원본 비율 | 잘라서 넣기 선택 묶음(툴팁) → 점수 n(누르면 점수 내역 창) · 제외 체크칸.
 * 제외하면 카드는 그 자리에 흐리게 남고 제외 체크칸만 살아 있다(풀면 다시 고를 수 있다). 카드끼리 칸이 맞도록 모든 칸을 늘 그린다. 값이 없으면 - 나 없음, 쓸 수 없는 파일 이름과 버튼은 꺼 둔다. 문제 값(확신 낮음, 넘어간 문서, 실패)은 경고색이다.
 */
const AdminTemplateReviewCard = ({ review, choice, highScore, onChange }: AdminTemplateReviewCardProps) => {
  const candidate = review.candidates[choice.pick];
  const editable = candidate !== undefined && !choice.excluded;
  const [scoreOpen, setScoreOpen] = useState<boolean>(false);
  const scoreCandidate = scoreOpen ? candidate : undefined;

  const handleCropChange = (_event: MouseEvent<HTMLElement>, value: string | null) => {
    if (value !== null) {
      onChange({ ...choice, crop: value === 'crop' });
    }
  };

  return (
    <FadedCard excluded={choice.excluded}>
      <ThumbFrame>
        {candidate ? (
          <PreviewImage src={toPreviewSrc(candidate)} alt={review.name} crop={choice.crop} />
        ) : (
          <StateIcon>
            <MissingPhotoIcon failed={review.failMessage !== undefined} />
          </StateIcon>
        )}
      </ThumbFrame>

      <SpreadRow>
        <Typography variant="h6" component="h3" noWrap>
          {review.name}
        </Typography>
        <MutedIconButton size="small" aria-label="나무위키 문서 열기" onClick={() => window.open(review.pageUrl, '_blank')}>
          <OpenInNewOutlinedIcon fontSize="small" />
        </MutedIconButton>
      </SpreadRow>

      <LabelValueGrid>
        <LabelValueRow>
          <LabelText>상태</LabelText>
          <ValueText negative={!candidate}>{toStateText(review)}</ValueText>
        </LabelValueRow>
        <LabelValueRow>
          <LabelText>확신</LabelText>
          <ValueText negative={review.lowConfidence === true}>{toConfidenceText(review)}</ValueText>
        </LabelValueRow>
        <LabelValueRow>
          <LabelText>찾은 곳</LabelText>
          <ValueText>{candidate ? candidate.sourceLabel : EMPTY}</ValueText>
        </LabelValueRow>
        <LabelValueRow>
          <LabelText>점수 · 크기</LabelText>
          <ValueText>{candidate ? toScoreText(candidate) : EMPTY}</ValueText>
        </LabelValueRow>
        <LabelValueRow>
          <LabelText>기존 사진</LabelText>
          <ValueText>{review.hadPhoto ? '있음 · 제외를 풀면 바꿔요' : '없음'}</ValueText>
        </LabelValueRow>
        <LabelValueRow>
          <LabelText>넘어간 문서</LabelText>
          <ValueText negative={review.movedTitle !== undefined}>{review.movedTitle ?? '없음'}</ValueText>
        </LabelValueRow>
      </LabelValueGrid>

      <CandidateGrid>
        {Array.from({ length: CANDIDATE_SLOTS }, (_, index) => {
          const item = review.candidates[index];

          if (!item) {
            return (
              <CandidateCard key={index} disabled>
                <CandidateFrame />
              </CandidateCard>
            );
          }

          return (
            <CandidateCard key={item.collectCandidateId} selected={index === choice.pick} disabled={choice.excluded} onClick={() => onChange({ ...choice, pick: index })}>
              <CandidateFrame>
                <PreviewImage src={toPreviewSrc(item)} alt="" crop />
              </CandidateFrame>
            </CandidateCard>
          );
        })}
      </CandidateGrid>

      <TextField label="파일 이름" size="small" value={choice.fileName} disabled={!editable} onChange={(e) => onChange({ ...choice, fileName: e.target.value })} />

      <Tooltip title={<TooltipText>{CROP_TOOLTIP}</TooltipText>} placement="top">
        <EqualToggleGroup exclusive color="primary" size="small" value={choice.crop ? 'crop' : 'original'} onChange={handleCropChange}>
          <ToggleButton value="original" disabled={!editable}>
            원본 비율
          </ToggleButton>
          <ToggleButton value="crop" disabled={!editable}>
            잘라서 넣기
          </ToggleButton>
        </EqualToggleGroup>
      </Tooltip>

      <SpreadRow>
        <TonalButton size="small" disabled={!candidate} onClick={() => setScoreOpen(true)}>
          점수 {candidate ? candidate.score : EMPTY}
        </TonalButton>
        <FormControlLabel control={<Checkbox checked={choice.excluded} onChange={() => onChange({ ...choice, excluded: !choice.excluded })} />} label="제외" />
      </SpreadRow>
      {scoreCandidate && <AdminTemplateScoreDialog review={review} candidate={scoreCandidate} highScore={highScore} onClose={() => setScoreOpen(false)} />}
    </FadedCard>
  );
};

export default AdminTemplateReviewCard;

/** ───────── styles ───────── */

const FadedCard = styled(ColumnCard, { shouldForwardProp: (prop) => prop !== 'excluded' })<{ excluded: boolean }>(({ theme, excluded }) => ({
  opacity: excluded ? theme.tint.line : 1,
}));

const PreviewImage = styled('img', { shouldForwardProp: (prop) => prop !== 'crop' })<{ crop: boolean }>(({ crop }) => ({
  width: '100%',
  height: '100%',
  objectFit: crop ? 'cover' : 'contain',
  objectPosition: 'top',
}));

const CandidateGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: `repeat(${CANDIDATE_SLOTS}, minmax(0, 1fr))`,
  gap: theme.spacing(theme.space.sm),
}));

/** 후보 칸 (사진이 칸을 꽉 채우도록 카드 안쪽 여백을 없앤다) */
const CandidateCard = styled(SelectableCard)({
  padding: 0,
  overflow: 'hidden',
});

/** 후보 칸 안 사진 틀 (카드 폭을 꽉 채운다) */
const CandidateFrame = styled(ThumbFrame)({
  alignSelf: 'stretch',
});
