/** 관리자가 만든 커뮤니티 탭 한 개 (GET /api/admin/post-tab 한 건, 추가와 수정 응답도 같은 모양). 고정 탭(공지, 일반, 템플릿 신청)은 오지 않는다 */
export interface AdminPostTab {
  /** 탭 id */
  postTabId: number;

  /** 탭 이름 */
  name: string;

  /** 탭 순서 (작을수록 앞. 고정 탭 뒤부터 매긴다). 목록은 이미 이 순서로 온다 */
  sortOrder: number;

  /** 만든 날 */
  createdAt: string;

  /** 고친 날 */
  updatedAt: string;
}
