/** 고정 탭의 값. GENERAL 일반, NOTICE 공지, TEMPLATE_REQUEST 템플릿 신청 */
export type PostTabCode = 'GENERAL' | 'NOTICE' | 'TEMPLATE_REQUEST';

/** 커뮤니티 탭 한 개 (GET /api/post-tab 한 건). 서버가 순서(sortOrder)대로 준다 */
export interface PostTab {
  /** 탭 id */
  postTabId: number;

  /** 고정 탭의 값. 관리자가 만든 탭은 없다 */
  code?: PostTabCode;

  /** 탭 이름 */
  name: string;

  /** 지금 사용자가 이 탭에 글을 쓸 수 있는지 (공지는 관리자만 true) */
  writable: boolean;

  /** 글 수정 때 이 탭으로 옮기거나 이 탭에서 옮길 수 있는지 (공지, 템플릿 신청은 false) */
  movable: boolean;
}
