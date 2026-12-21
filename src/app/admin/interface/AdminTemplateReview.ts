import type { AdminTemplateCandidate } from '@/app/admin/interface/AdminTemplateCandidate';

/** 검토 카드 하나 (GET /api/admin/template-collect/{collectJobId}/items) */
export interface AdminTemplateReview {
  /** 받기 항목 id */
  collectItemId: number;

  /** 대상 이름 */
  name: string;

  /** 받은 문서 주소 (문서 열기 버튼) */
  pageUrl: string;

  /** 이미 사진이 있던 항목인지 (기본으로 제외된다) */
  hadPhoto: boolean;

  /** 확신이 낮은지 (1등 후보가 기준 미만). 후보가 없으면 필드가 빠져 있다 */
  lowConfidence?: boolean;

  /** 이름과 다른 문서로 넘어갔을 때 그 문서 제목. 아니면 필드가 빠져 있다 */
  movedTitle?: string;

  /** 받기 실패 문구. 아니면 필드가 빠져 있다 */
  failMessage?: string;

  /** 기본 파일 이름. 이름으로 만들 수 없으면 필드가 빠져 있다 */
  fileName?: string;

  /** 사진 후보 (점수순, 최대 5개). 받기 실패나 후보 없음이면 빈 목록 */
  candidates: AdminTemplateCandidate[];
}
