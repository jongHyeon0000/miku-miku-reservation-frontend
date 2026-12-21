/** 검토 카드의 사진 후보 하나 */
export interface AdminTemplateCandidate {
  /** 후보 id (저장할 때 고른 후보로 보낸다) */
  collectCandidateId: number;

  /** 서버가 받아 둔 사진 주소 ('/uploads/...'). 사진을 못 받았으면 필드가 빠져 있다 */
  previewUrl?: string;

  /** 찾은 곳 글자 (소개 상자 표, 로고 등) */
  sourceLabel: string;

  /** 점수 (scoreItems 합계) */
  score: number;

  /** 점수 내역 (더하고 뺀 항목) */
  scoreItems: AdminTemplateScoreItem[];

  /** 원본 가로 px. 못 읽었으면 필드가 빠져 있다 */
  width?: number;

  /** 원본 세로 px. 못 읽었으면 필드가 빠져 있다 */
  height?: number;
}

/** 점수 내역 한 줄 */
export interface AdminTemplateScoreItem {
  /** 무엇으로 받았는지 (예: 표 앞쪽에 문서 제목) */
  label: string;

  /** 더하거나 뺀 점수 */
  points: number;
}
