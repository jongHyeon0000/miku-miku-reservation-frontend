/** 판매처 한 건 (서버가 주는 모양 그대로) */
export interface ShopItem {
  /** 분류 id */
  id: number;

  /** 이름 (100자 이하) */
  name: string;

  /** 설명. 없으면 필드가 빠져 있다 */
  description?: string;

  /** 썸네일 주소 ('/uploads/...' 상대 경로). 없으면 필드가 빠져 있다 */
  thumbnailUrl?: string;

  /** 판매처 바로가기 주소. 없으면 필드가 빠져 있다 */
  url?: string;

  /** 상위 분류 id. 하위에만 있다 */
  groupId?: number;

  /** 서버가 삭제를 막아 둔 기본 항목(기타)인지. 상위는 축마다 하나, 하위는 상위마다 하나 */
  isDefault: boolean;
}
