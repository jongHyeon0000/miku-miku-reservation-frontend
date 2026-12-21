/** 검토 카드 하나에서 관리자가 고른 값 */
export interface AdminTemplateReviewChoice {
  /** 고른 후보 순번 */
  pick: number;

  /** 정사각형으로 잘라 넣을지 */
  crop: boolean;

  /** 저장에서 뺄지 */
  excluded: boolean;

  /** 파일 이름 (처음은 서버가 정한 기본 이름) */
  fileName: string;
}
