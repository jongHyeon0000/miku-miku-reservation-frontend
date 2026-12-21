/** 수정 창에서 고칠 대상 (템플릿 또는 항목) */
export interface AdminTemplateEditTarget {
  /** 무엇을 고치는지 (창 제목) */
  kind: '템플릿' | '항목';

  /** 템플릿(상위) id */
  groupId: number;

  /** 항목(하위) id. 템플릿을 고칠 때는 null */
  itemId: number | null;

  /** 지금 이름 */
  name: string;

  /** 지금 사진 주소 ('/uploads/...'). 없으면 null */
  thumbnailUrl: string | null;

  /** 이름 칸 아래 정보 줄 */
  infoRows: AdminTemplateInfoRow[];
}

/** 수정 창 아래 정보 한 줄 (예: 종류 장르·캐릭터) */
export interface AdminTemplateInfoRow {
  /** 이름표 */
  label: string;

  /** 값 */
  value: string;
}
