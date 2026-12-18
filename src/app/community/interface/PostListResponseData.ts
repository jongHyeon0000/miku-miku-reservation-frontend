import type { PageData } from '@/app/common/interface/PageData';
import type { PostListItem, PostListItemNormal } from '@/app/community/interface/PostListItem';

/** 게시판 목록 응답 (GET /api/post 의 data). 쪽 목록에 강조 글이 따로 붙어 온다 */
export interface PostListResponseData extends PageData<PostListItem> {
  /** 목록 맨 위에 둘 강조 글. 모든 쪽, 모든 탭에 같이 오고 items 와 totalCount 에는 들어 있지 않다. 검색 중이거나 작성자 조건이 있으면 빈 배열 */
  highlights: PostListItemNormal[];
}
