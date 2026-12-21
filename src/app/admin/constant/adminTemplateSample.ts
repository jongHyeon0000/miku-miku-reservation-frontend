import type { CategoryAxisKey } from '@/app/category/common/constant/categoryAxes';
import type { AdminTemplateGroup, AdminTemplateItem, AdminTemplateReview } from '@/app/admin/interface/AdminTemplate';

/*
 * 템플릿 관리 시안용 하드코딩 데이터. 백엔드 API(기획서 10장)가 생기면 서비스 훅으로 바꾸고 이 파일은 지운다.
 */

const CHARACTER_DIR = '/uploads/template/thumbnail-image/template-genre-character';
const TEMPLATE_DIR = '/uploads/template/thumbnail-image/template';

/** 종류별 템플릿 목록 */
export const SAMPLE_GROUPS: Record<CategoryAxisKey, AdminTemplateGroup[]> = {
  'character': [
    { name: '트릭컬', thumbnailUrl: null, itemCount: 1024, status: '검토 대기', received: 0 },
    { name: '스텔라이브(StelLive)', thumbnailUrl: `${TEMPLATE_DIR}/stellive.png`, itemCount: 15, status: '완료', received: 0 },
    { name: '동방프로젝트(東方Project)', thumbnailUrl: `${TEMPLATE_DIR}/touhou.png`, itemCount: 135, status: '사진 받는 중', received: 98 },
    { name: '보카로(ボカロ)', thumbnailUrl: `${TEMPLATE_DIR}/vocaloid.png`, itemCount: 17, status: '완료', received: 0 },
    { name: '블루 아카이브(ブルーアーカイブ)', thumbnailUrl: `${TEMPLATE_DIR}/blue-archive.png`, itemCount: 148, status: '완료', received: 0 },
  ],
  'series': [{ name: '하츠네 미쿠(初音ミク)', thumbnailUrl: null, itemCount: 48, status: '완료', received: 0 }],
  'maker': [{ name: '피규어', thumbnailUrl: null, itemCount: 12, status: '완료', received: 0 }],
  'shop': [{ name: '국내 피규어샵', thumbnailUrl: null, itemCount: 18, status: '완료', received: 0 }],
  'product-type': [{ name: '스케일 피규어', thumbnailUrl: null, itemCount: 14, status: '완료', received: 0 }],
};

/** 이미 있는 템플릿 이름 (JSON 검사에서 새 템플릿 / 기존에 추가를 가른다) */
export const SAMPLE_TEMPLATE_NAMES = Object.values(SAMPLE_GROUPS).flat().map((group) => group.name);

/** 템플릿을 펼쳤을 때 보이는 항목 (템플릿 이름 → 이번 쪽 항목). 없는 템플릿은 빈 목록 */
export const SAMPLE_ITEMS: Record<string, AdminTemplateItem[]> = {
  '트릭컬': [
    { id: 1, name: '에르핀', thumbnailUrl: null },
    { id: 2, name: '마요', thumbnailUrl: null },
    { id: 3, name: '코미', thumbnailUrl: null },
  ],
  '스텔라이브(StelLive)': [
    { id: 11, name: '아야츠노 유니', thumbnailUrl: `${CHARACTER_DIR}/ayatsuno-yuni.png` },
    { id: 12, name: '시라유키 히나', thumbnailUrl: `${CHARACTER_DIR}/shirayuki-hina.png` },
    { id: 13, name: '네네코 마시로', thumbnailUrl: `${CHARACTER_DIR}/neneko-mashiro.png` },
    { id: 14, name: '아카네 리제', thumbnailUrl: `${CHARACTER_DIR}/akane-lize.png` },
    { id: 15, name: '아라하시 타비', thumbnailUrl: `${CHARACTER_DIR}/arahashi-tabi.png` },
    { id: 16, name: '텐코 시부키', thumbnailUrl: `${CHARACTER_DIR}/tenko-shibuki.png` },
    { id: 17, name: '아오쿠모 린', thumbnailUrl: `${CHARACTER_DIR}/aokumo-rin.png` },
  ],
};

/* 점수 내역 줄 (파이썬 score_image 와 같은 항목) */
const TITLE_NEAR = { label: '표 앞쪽에 문서 제목', points: 3 };
const ALT_TITLE = { label: '사진 설명에 문서 제목', points: 3 };
const ALT_PROFILE = { label: '사진 설명에 "프로필"', points: 2 };
const labels = (count: number) => ({ label: `항목 이름 ${count}종`, points: count });
const nth = (order: number) => ({ label: `같은 표의 ${order}번째 사진`, points: -(order - 1) });
const PROFILE_FIXED = { label: '표 밖 프로필 사진 (정해진 점수)', points: 9 };
const OG_FIXED = { label: '문서 대표 이미지 (정해진 점수)', points: 1 };

/** 받은 결과 검토 카드 */
export const SAMPLE_REVIEWS: AdminTemplateReview[] = [
  {
    id: 1, name: '네네코 마시로', wikiUrl: 'https://namu.wiki/w/네네코 마시로', hadPhoto: false, lowConfidence: true, movedTitle: '', failMessage: '', fileName: 'neneko-mashiro',
    candidates: [
      { imageUrl: `${CHARACTER_DIR}/neneko-mashiro.png`, source: '소개 상자 표', score: 6, size: '600×1040', scoreItems: [TITLE_NEAR, labels(3)] },
      { imageUrl: `${CHARACTER_DIR}/akane-lize.png`, source: '소개 상자 표', score: 5, size: '800×800', scoreItems: [TITLE_NEAR, labels(3), nth(2)] },
      { imageUrl: `${CHARACTER_DIR}/hanako-nana.png`, source: '문서 대표', score: 1, size: '1200×630', scoreItems: [OG_FIXED] },
    ],
  },
  {
    id: 2, name: '아카네 리제', wikiUrl: 'https://namu.wiki/w/아카네 리제', hadPhoto: false, lowConfidence: false, movedTitle: '아카네 리제(동음이의어)', failMessage: '', fileName: 'akane-lize',
    candidates: [
      { imageUrl: `${CHARACTER_DIR}/akane-lize.png`, source: '소개 상자 표', score: 12, size: '600×1040', scoreItems: [TITLE_NEAR, labels(6), ALT_TITLE] },
      { imageUrl: `${CHARACTER_DIR}/yuzuha-riko.png`, source: '소개 상자 표', score: 11, size: '800×800', scoreItems: [TITLE_NEAR, labels(6), ALT_TITLE, nth(2)] },
    ],
  },
  { id: 3, name: '시스트', wikiUrl: 'https://namu.wiki/w/시스트(트릭컬 리바이브)', hadPhoto: false, lowConfidence: false, movedTitle: '', failMessage: '받기 실패: 404 Not Found', fileName: 'syst', candidates: [] },
  { id: 4, name: '벨라', wikiUrl: 'https://namu.wiki/w/벨라(트릭컬 리바이브)', hadPhoto: false, lowConfidence: false, movedTitle: '', failMessage: '', fileName: 'bella', candidates: [] },
  {
    id: 5, name: '아라하시 타비', wikiUrl: 'https://namu.wiki/w/아라하시 타비', hadPhoto: false, lowConfidence: false, movedTitle: '', failMessage: '', fileName: 'arahashi-tabi',
    candidates: [
      { imageUrl: `${CHARACTER_DIR}/arahashi-tabi.png`, source: '소개 상자 표', score: 15, size: '600×1040', scoreItems: [TITLE_NEAR, labels(7), ALT_TITLE, ALT_PROFILE] },
      { imageUrl: `${CHARACTER_DIR}/tenko-shibuki.png`, source: '프로필 사진', score: 9, size: '800×800', scoreItems: [PROFILE_FIXED] },
      { imageUrl: `${CHARACTER_DIR}/aokumo-rin.png`, source: '소개 상자 표', score: 9, size: '800×800', scoreItems: [TITLE_NEAR, labels(7), nth(2)] },
      { imageUrl: `${CHARACTER_DIR}/shizuki-toa.png`, source: '문서 대표', score: 1, size: '1200×630', scoreItems: [OG_FIXED] },
    ],
  },
  {
    id: 6, name: '사키하네 후야', wikiUrl: 'https://namu.wiki/w/사키하네 후야', hadPhoto: false, lowConfidence: false, movedTitle: '', failMessage: '', fileName: 'sakihane-huya',
    candidates: [{ imageUrl: `${CHARACTER_DIR}/sakihane-huya.png`, source: '소개 상자 표', score: 14, size: '600×1040', scoreItems: [TITLE_NEAR, labels(6), ALT_TITLE, ALT_PROFILE] }],
  },
  {
    id: 7, name: '아야츠노 유니', wikiUrl: 'https://namu.wiki/w/아야츠노 유니', hadPhoto: true, lowConfidence: false, movedTitle: '', failMessage: '', fileName: 'ayatsuno-yuni',
    candidates: [
      { imageUrl: `${CHARACTER_DIR}/ayatsuno-yuni.png`, source: '소개 상자 표', score: 13, size: '600×1040', scoreItems: [TITLE_NEAR, labels(5), ALT_TITLE, ALT_PROFILE] },
      { imageUrl: `${CHARACTER_DIR}/cogane-rang.png`, source: '프로필 사진', score: 9, size: '800×800', scoreItems: [PROFILE_FIXED] },
    ],
  },
];
