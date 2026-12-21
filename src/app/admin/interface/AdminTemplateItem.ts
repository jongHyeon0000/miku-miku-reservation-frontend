/** 템플릿 항목(하위) 한 줄 (펼친 칸) */
export interface AdminTemplateItem {
  /** 항목(하위) id */
  id: number;

  /** 이름 */
  name: string;

  /** 사진 주소 ('/uploads/...'). 없으면 필드가 빠져 있다 */
  thumbnailUrl?: string;
}
