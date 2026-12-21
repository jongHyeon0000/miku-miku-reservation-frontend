/** 검토 저장 요청의 고른 값 한 줄 (PUT /api/admin/template-collect/{collectJobId} 본문 { picks } 의 한 칸) */
export interface AdminTemplateSavePick {
  /** 받기 항목 id */
  collectItemId: number;

  /** 고른 후보 id. 후보가 없으면 뺀다 */
  candidateId?: number;

  /** 정사각형으로 잘라 넣을지 */
  crop: boolean;

  /** 저장에서 뺄지 */
  excluded: boolean;

  /** 파일 이름 */
  fileName: string;
}
