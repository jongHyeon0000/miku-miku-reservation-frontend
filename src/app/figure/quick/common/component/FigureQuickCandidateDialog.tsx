import { useState } from 'react';
import { Box, Button, ButtonBase, Dialog, DialogContent, DialogTitle, Typography } from '@mui/material';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import { PanelHeader, PanelTop } from '@/app/category/common/style/CategoryPanel.style';
import EmptyView from '@/app/common/component/EmptyView';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { Pill, SelectableCard } from '@/app/common/style/CommonCard.style';
import { DialogFieldStack, FormActions } from '@/app/common/style/CommonForm.style';
import { Row, TripleGrid } from '@/app/common/style/CommonLayout.style';
import { Panel } from '@/app/common/style/CommonList.style';
import { ThumbAvatar } from '@/app/common/style/CommonMedia.style';
import { BoldText, Highlight, LabelText } from '@/app/common/style/CommonText.style';
import { imageUrl } from '@/app/common/utils/CommonUtils';
import type { PostTabCode } from '@/app/community/interface/PostTab';
import type { QuickRegisterAnswer, QuickRegisterCandidate, QuickRegisterQuestion } from '@/app/figure/quick/common/interface/QuickRegisterFlow';
import { collectHitWords, splitByWords } from '@/app/figure/quick/common/utils/QuickRegisterUtils';
import { alpha, styled } from '@mui/material/styles';

interface FigureQuickCandidateDialogProps {
  /** 묻는 축과 후보 */
  question: QuickRegisterQuestion;

  /** 마지막 팝업인지 (가져오기 버튼이 "완료") */
  isLast: boolean;

  /** 가져오기(마지막이면 완료), 건너뛰기, 취소를 눌렀을 때 */
  onAnswer: (answer: QuickRegisterAnswer) => void;
}

/** 후보 한 줄 */
interface CandidateLineProps {
  /** 후보 */
  candidate: QuickRegisterCandidate;

  /** 칠할 낱말 */
  words: string[];

  /** 체크됐는지 */
  checked: boolean;

  /** 줄을 눌렀을 때 */
  onToggle: () => void;
}

/** 목록에 보여 줄 후보 (all: 전체, mine: 등록됨, template: 템플릿) */
type CandidateView = 'all' | QuickRegisterCandidate['source'];

/** 상위 이름별 후보 묶음 */
interface CandidateGroup {
  /** 상위 이름 */
  groupName: string;

  /** 그 상위의 후보 */
  candidates: QuickRegisterCandidate[];
}

/** 커뮤니티 템플릿 신청 탭의 code */
const TEMPLATE_REQUEST_TAB_CODE: PostTabCode = 'TEMPLATE_REQUEST';

/** 템플릿 추가 요청 버튼이 여는 주소. 커뮤니티 글 쓰기에서 템플릿 신청 탭이 골라진다 */
const TEMPLATE_REQUEST_PATH = `/community/new?tabCode=${TEMPLATE_REQUEST_TAB_CODE}`;

/** 보기에 맞춰 후보를 상위 이름별로 묶는다 (나온 순서 유지) */
const toCandidateGroups = (candidates: QuickRegisterCandidate[], view: CandidateView): CandidateGroup[] => {
  const groups: CandidateGroup[] = [];
  const shown = candidates.filter((candidate) => view === 'all' || candidate.source === view);

  for (const candidate of shown) {
    const found = groups.find((group) => group.groupName === candidate.groupName);

    if (found) {
      found.candidates.push(candidate);
      continue;
    }

    groups.push({ groupName: candidate.groupName ?? '', candidates: [candidate] });
  }

  return groups;
};

/**
 * 걸린 낱말만 금색 굵은 글자로 보여 준 글
 * text: 글, words: 칠할 낱말
 */
const HighlightedText = ({ text, words }: { text: string; words: string[] }) => {
  return (
    <>
      {splitByWords(text, words).map((part, index) => (part.hit ? <Highlight key={index}>{part.text}</Highlight> : part.text))}
    </>
  );
};

/** 후보 한 줄. 줄 전체가 체크칸이라 어디를 눌러도 체크되고, 이름 아래에 상위 이름, 오른쪽에 출처 꼬리표(등록됨, 템플릿에서 즉시 추가) */
const CandidateLine = ({ candidate, words, checked, onToggle }: CandidateLineProps) => {
  return (
    <LineButton role="checkbox" aria-checked={checked} aria-label={`${candidate.name} 선택`} onClick={onToggle}>
      {checked ? <CheckBoxIcon color="primary" /> : <CheckBoxOutlineBlankIcon color="action" />}
      <ThumbAvatar size="md" variant="rounded" src={imageUrl(candidate.thumbnailUrl)}>
        <ImageOutlinedIcon />
      </ThumbAvatar>
      <LineText>
        <BoldText>
          <HighlightedText text={candidate.name} words={words} />
        </BoldText>
        <LabelText>{candidate.groupName}</LabelText>
      </LineText>
      {candidate.source === 'mine' ? (
        <SourceTag source="mine">
          <CheckCircleOutlineIcon fontSize="inherit" />
          등록됨
        </SourceTag>
      ) : (
        <SourceTag source="template">
          <AddCircleOutlineIcon fontSize="inherit" />
          템플릿에서 즉시 추가
        </SourceTag>
      )}
    </LineButton>
  );
};

/**
 * 빠른등록 후보 팝업. 템플릿 가져오기 확인 창과 같은 짜임(제목, 카드 세 칸, 상위별 패널)에 검색어(후보를 찾은 상품 값)와 체크하는 후보 줄을 둔다.
 * 제목은 고를 축 이름이다. 후보가 없으면 목록 자리에 빈 상태와 템플릿 추가 요청 버튼을 둔다(새 탭에 템플릿 신청 탭이 골라진 커뮤니티 글 쓰기를 연다). 한 개만 고르는 축은 다른 것을 체크하면 앞의 체크가 풀린다.
 * 마지막 팝업이면 선택 버튼 이름이 "완료"다. 축 이름은 모두 받침 없이 끝나 조사를 "를", "는"으로 쓴다.
 */
const FigureQuickCandidateDialog = ({ question, isLast, onAnswer }: FigureQuickCandidateDialogProps) => {
  const { axis, candidates, sourceText } = question;
  const [view, setView] = useState<CandidateView>('all');
  const [checkedIds, setCheckedIds] = useState<number[]>(
    candidates.filter((candidate) => candidate.preChecked).map((candidate) => candidate.id),
  );

  const words = collectHitWords(sourceText, candidates);

  const mineCount = candidates.filter((candidate) => candidate.source === 'mine').length;
  const templateCount = candidates.length - mineCount;
  const groups = toCandidateGroups(candidates, view);

  const toggle = (id: number) => {
    if (checkedIds.includes(id)) {
      setCheckedIds(checkedIds.filter((checkedId) => checkedId !== id));
      return;
    }

    setCheckedIds(axis.multiple ? [...checkedIds, id] : [id]);
  };

  /* 쓰던 상품 등록을 잃지 않게 새 탭에서 템플릿 신청 글 쓰기를 연다 */
  const handleTemplateRequest = () => {
    window.open(TEMPLATE_REQUEST_PATH, '_blank', 'noopener');
  };

    const answer = (action: QuickRegisterAnswer['action']) => {
    const picked = candidates.filter((candidate) => checkedIds.includes(candidate.id));
    onAnswer({ action: action, picked: picked });
  };

  return (
    <Dialog open onClose={() => answer('cancel')} fullWidth maxWidth="md">
      <DialogTitle>
        <Typography variant="h5" component="span">
          <TitleName>{axis.label}</TitleName>를 골라 주세요.
        </Typography>
      </DialogTitle>
      <DialogContent>
        <DialogFieldStack>
          <SourceBox>
            <LabelText>검색어</LabelText>
            <Typography variant="body2">
              <HighlightedText text={sourceText} words={words} />
            </Typography>
          </SourceBox>

          <TripleGrid>
            <SelectableCard selected={view === 'all'} onClick={() => setView('all')}>
              <LabelText>전체</LabelText>
              <Typography variant="h5">{candidates.length}개</Typography>
            </SelectableCard>
            <SelectableCard selected={view === 'mine'} disabled={mineCount === 0} onClick={() => setView('mine')}>
              <LabelText>등록됨</LabelText>
              <Typography variant="h5" color="success">
                {mineCount}개
              </Typography>
            </SelectableCard>
            <SelectableCard selected={view === 'template'} disabled={templateCount === 0} onClick={() => setView('template')}>
              <LabelText>템플릿</LabelText>
              <Typography variant="h5" color="primary">
                {templateCount}개
              </Typography>
            </SelectableCard>
          </TripleGrid>

          {candidates.length === 0 && (
            <EmptyView
              message={`현재 미쿠미쿠예약시스템에 등록된 ${axis.label}가 없어요.`}
              description="아래 버튼으로 요청하면 검토 후 템플릿에 반영할 수 있어요."
              action={
                <Button variant="outlined" onClick={handleTemplateRequest}>
                  템플릿 추가 요청하기
                </Button>
              }
            />
          )}

          {groups.map((group) => (
            <Panel key={group.groupName}>
              <PanelTop>
                <PanelHeader>
                  <Typography variant="h6">{group.groupName}</Typography>
                </PanelHeader>
              </PanelTop>
              {group.candidates.map((candidate) => (
                <CandidateLine
                  key={candidate.id}
                  candidate={candidate}
                  words={words}
                  checked={checkedIds.includes(candidate.id)}
                  onToggle={() => toggle(candidate.id)}
                />
              ))}
            </Panel>
          ))}
        </DialogFieldStack>
      </DialogContent>
      <SpreadActions>
        <LabelText>건너뛰면 {axis.label}는 '기타'로 들어가요.</LabelText>
        <Row>
          <TonalButton onClick={() => answer('cancel')}>취소</TonalButton>
          <Button variant="outlined" color="inherit" onClick={() => answer('skip')}>
            건너뛰기
          </Button>
          <Button variant="contained" disabled={checkedIds.length === 0} onClick={() => answer('import')}>
            {isLast ? '완료' : '선택'}
            {checkedIds.length > 0 && ` (${checkedIds.length})`}
          </Button>
        </Row>
      </SpreadActions>
    </Dialog>
  );
};

export default FigureQuickCandidateDialog;

/** ───────── styles ───────── */

/** 제목 안의 이름 (포인트 색) */
const TitleName = styled('span')(({ theme }) => ({
  color: theme.palette.primary.main,
}));

/** 검색한 상품명 상자 (어두운 면) */
const SourceBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.25),
  padding: theme.spacing(1.5, 2),
  backgroundColor: theme.palette.surfaceSunken,
  borderRadius: theme.shape.borderRadius,
}));

/** 후보 한 줄 (누르면 체크). 줄무늬와 줄 사이 선은 목록 줄과 같다 */
const LineButton = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
  width: '100%',
  padding: theme.spacing(1.25, 2),
  textAlign: 'left',
  borderTop: `1px solid ${theme.palette.lineSubtle}`,
  '&:nth-of-type(odd)': { backgroundColor: theme.palette.surfaceRaised },
}));

/** 이름과 상위 이름 */
const LineText = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
  minWidth: 0,
});

/** 출처 꼬리표 (테두리 없는 옅은 면, 아이콘 + 글자). 등록됨은 초록, 템플릿에서 즉시 추가는 금색 */
const SourceTag = styled(Pill, { shouldForwardProp: (prop) => prop !== 'source' })<{ source: QuickRegisterCandidate['source'] }>(
  ({ theme, source }) => {
    const color = source === 'mine' ? theme.palette.success.main : theme.palette.primary.main;

    return {
      flexShrink: 0,
      gap: theme.spacing(0.5),
      padding: theme.spacing(0.25, 1),
      fontSize: '0.75rem',
      color: color,
      backgroundColor: alpha(color, 0.16),
      borderRadius: theme.shape.borderRadius,
    };
  },
);

/** 버튼 줄: 왼쪽에 건너뛰기 안내, 오른쪽에 버튼 */
const SpreadActions = styled(FormActions)(({ theme }) => ({
  justifyContent: 'space-between',
  padding: theme.spacing(1.5, 3, 2.5),
}));
