/** 템플릿 넣기 상태 (사진 받는 중 → 검토 대기 → 완료) */
export type AdminTemplateStatus = '사진 받는 중' | '검토 대기' | '완료';

/** 템플릿(상위) 하나 (목록) */
export interface AdminTemplateGroup {
  /** 이름 */
  name: string;

  /** 대표 사진 주소. 없으면 null */
  thumbnailUrl: string | null;

  /** 항목 수 */
  itemCount: number;

  /** 넣기 상태 */
  status: AdminTemplateStatus;

  /** 지금까지 받은 개수 (사진 받는 중일 때만 쓴다) */
  received: number;
}

/** 템플릿 항목(하위) 하나 (목록에서 펼쳤을 때) */
export interface AdminTemplateItem {
  /** 번호 */
  id: number;

  /** 이름 */
  name: string;

  /** 사진 주소 ('/uploads/...'). 없으면 null */
  thumbnailUrl: string | null;
}

/** 수정 창 아래 정보 한 줄 (예: 종류 장르·캐릭터) */
export interface AdminTemplateInfoRow {
  /** 이름표 */
  label: string;

  /** 값 */
  value: string;
}

/** 수정 창에서 고칠 대상 (템플릿 또는 항목) */
export interface AdminTemplateEditTarget {
  /** 무엇을 고치는지 (창 제목) */
  kind: '템플릿' | '항목';

  /** 지금 이름 */
  name: string;

  /** 지금 사진 주소 ('/uploads/...'). 없으면 null */
  thumbnailUrl: string | null;

  /** 이름 칸 아래 정보 줄 */
  infoRows: AdminTemplateInfoRow[];
}

/** 넣을 수 있는 것 (파이썬 도구 하나 = 하나) */
export type AdminTemplateImportKey = 'character' | 'series' | 'maker' | 'shop' | 'template-image';

/** 넣을 것 하나의 이름, JSON 목록 키, 형식, 프롬프트 규칙 */
export interface AdminTemplateImportKind {
  /** 고르는 칸 이름 */
  label: string;

  /** JSON 안 항목 목록 키 (characters, series 등). 이 키로 무엇을 넣는지 알아낸다 */
  listKey: string;

  /** JSON 형식 예시 */
  format: string;

  /** 프롬프트 규칙 줄 */
  rules: string;
}

/** 붙여넣은 JSON 검사 결과 */
export interface AdminTemplateJsonCheck {
  /** 템플릿 이름 (진행 창 제목) */
  templateName: string;

  /** 한 줄 요약 (예: 장르·캐릭터 · 스텔라이브 · 14개 · 새 템플릿) */
  summary: string;

  /** 항목 수 */
  itemCount: number;

  /** 오류 문구 목록. 없으면 명령을 보여 준다 */
  errors: string[];
}

/** 검토 카드의 사진 후보 하나 */
export interface AdminTemplateCandidate {
  /** 사진 주소 */
  imageUrl: string;

  /** 찾은 곳 (소개 상자, 문서 앞쪽 사진 등) */
  source: string;

  /** 점수 */
  score: number;

  /** 원본 크기 (가로×세로) */
  size: string;

  /** 점수 내역 (더하고 뺀 항목). 합이 score 다 */
  scoreItems: AdminTemplateScoreItem[];
}

/** 점수 내역 한 줄 */
export interface AdminTemplateScoreItem {
  /** 무엇으로 받았는지 (예: 표 앞쪽에 문서 제목) */
  label: string;

  /** 더하거나 뺀 점수 */
  points: number;
}

/** 점수 기준 표 한 줄 */
export interface AdminTemplateScoreRule {
  /** 평가 */
  label: string;

  /** 그렇게 매기는 이유. 없으면 빈 문자열 */
  reason: string;

  /** 점수 글자 (모두 짧은 같은 형식: +3, +1 ~ +8, −1 / 장, 9) */
  points: string;
}

/** 검토 카드 하나 (받은 항목 하나) */
export interface AdminTemplateReview {
  /** 번호 */
  id: number;

  /** 이름 */
  name: string;

  /** 나무위키 주소 */
  wikiUrl: string;

  /** 이미 사진이 있던 항목인지 (기본으로 제외된다) */
  hadPhoto: boolean;

  /** 사진 후보 (점수순). 받기 실패나 후보 없음이면 빈 목록 */
  candidates: AdminTemplateCandidate[];

  /** 확신이 낮은지 (8점 미만) */
  lowConfidence: boolean;

  /** 이름과 다른 문서로 넘어갔을 때 그 문서 제목. 아니면 빈 문자열 */
  movedTitle: string;

  /** 받기 실패 문구. 아니면 빈 문자열 */
  failMessage: string;

  /** 기본 파일 이름 */
  fileName: string;
}
