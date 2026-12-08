/**
* 썸네일을 붙일 대상 종류 (서버의 ThumbnailTarget 과 같은 값, 요청 경로에 그대로 들어간다)
* 상품, 계정(프로필 이미지). 분류 썸네일은 템플릿 가져오기로만 붙어서 대상이 아니다
* */
export const THUMBNAIL_TARGETS = [
  'figure',
  'user',
] as const;

export type ThumbnailTarget = (typeof THUMBNAIL_TARGETS)[number];
