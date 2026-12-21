/** 검토 저장 결과 한 줄 */
export interface AdminTemplateSaveResult {
  /** 받기 항목 id */
  collectItemId: number;

  /** 대상 이름 */
  name: string;

  /** 결과 (저장됨, 사진 교체, 사진 없이 남음, 변환 실패: 이유) */
  result: string;
}
