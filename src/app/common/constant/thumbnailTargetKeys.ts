import type { QueryKey } from '@tanstack/react-query';
import type { ThumbnailTarget } from '@/app/common/constant/thumbnailTarget';
import { figureKeys } from '@/app/figure/constant/figureQueryKeys';

/** 썸네일이 바뀌면 낡아지는 키 */
export const THUMBNAIL_QUERY_KEYS: Record<ThumbnailTarget, (targetId: number) => QueryKey[]> = {
  'figure': (targetId) => [figureKeys.detail(targetId), figureKeys.list()],
  'user': () => [],
};
