import type { AdminTemplateScoreRule } from '@/app/admin/interface/AdminTemplate';

/** 1등 후보가 이 점수 이상이면 확신 높음 (파이썬 HIGH_SCORE) */
export const HIGH_SCORE = 8;

/** 소개 상자 표 안의 사진에 더하고 빼는 점수 (파이썬 score_image, 이유는 코드 주석과 계산 방식) */
export const SCORE_ADD_RULES: AdminTemplateScoreRule[] = [
  { label: '표 앞쪽에 문서 제목', reason: '소개 상자는 캐릭터 이름으로 시작해서, 그 표가 프로필일 가능성이 높아요.', points: '+3' },
  { label: '항목 이름 종류 수 (본명, 출생, 성우, 종족 등)', reason: '프로필 칸이 많을수록 소개 상자예요. 종류마다 1점이에요.', points: '+1 ~ +8' },
  { label: '사진 설명에 문서 제목', reason: '그 캐릭터 사진이라고 직접 적혀 있어요.', points: '+3' },
  { label: '사진 설명에 "프로필"', reason: '프로필용 사진이라고 적혀 있어요. 유튜브 프로필은 채널 아이콘이라 빼요.', points: '+2' },
  { label: '같은 표의 둘째 사진부터', reason: '첫 사진이 대표이고, 뒤는 의상이나 다른 모습일 때가 많아요. 0점 이하는 버려요.', points: '−1 / 장' },
];

/** 표 밖에서 찾은 사진의 정해진 점수 */
export const SCORE_FIXED_RULES: AdminTemplateScoreRule[] = [
  { label: '표 밖 프로필 사진', reason: '소개 상자가 표가 아닌 문서에서도 확실한 프로필이라, 확신 높음(8점)을 넘게 줘요.', points: '9' },
  { label: '문서 대표 이미지', reason: '공유용 썸네일이라 로고나 배너일 때가 많아요. 가장 뒤로 보내요.', points: '1' },
  { label: '문서 앞쪽 사진', reason: '아무것도 못 찾았을 때 마지막 수단이에요. 앞쪽일수록 높고, 늘 확신 낮음이에요. 아이콘, 국기, 로고는 빼요.', points: '3 → 1' },
];

/** 확신과 후보 순서 */
export const SCORE_ORDER_RULES: AdminTemplateScoreRule[] = [
  { label: '확신 높음', reason: '1등 후보가 8점 이상', points: `${HIGH_SCORE}+` },
  { label: '확신 낮음', reason: '1등 후보가 8점 미만. 확인 필요 탭으로 가요.', points: `< ${HIGH_SCORE}` },
  { label: '후보 순서', reason: '점수가 높은 순이고, 같으면 큰 사진이 먼저예요.', points: '점수순' },
  { label: '후보 수', reason: '많아도 5장까지만 보여 줘요.', points: '5장' },
];
