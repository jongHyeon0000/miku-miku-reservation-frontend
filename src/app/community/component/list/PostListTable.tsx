import type { KeyboardEvent } from 'react';
import { Box, Typography } from '@mui/material';
import PageNumbers from '@/app/common/component/PageNumbers';
import { ClickableRowBox, PagerRow, Panel } from '@/app/common/style/CommonList.style';
import { ThumbAvatar } from '@/app/common/style/CommonMedia.style';
import { Highlight, LabelText } from '@/app/common/style/CommonText.style';
import { imageUrl } from '@/app/common/utils/CommonUtils';
import type { PostListItem, PostListItemNormal } from '@/app/community/interface/PostListItem';
import type { PostHiddenStatus } from '@/app/community/interface/PostStatus';
import { formatPostDate } from '@/app/community/utils/PostUtils';
import { styled } from '@mui/material/styles';

interface PostListTableProps {
  /** 맨 위에 둘 강조 글. 없으면 빈 배열 */
  highlights: PostListItemNormal[];

  /** 이번 쪽의 글 (삭제, 탈퇴한 글 포함) */
  items: PostListItem[];

  /** 지금 보는 쪽 (1부터) */
  page: number;

  /** 전체 쪽 수 */
  totalPages: number;

  /** 정상 글을 눌렀을 때 */
  onOpen: (postId: number) => void;

  /** 쪽 번호를 눌렀을 때 */
  onChangePage: (page: number) => void;
}

/** 삭제, 관리자 삭제, 탈퇴한 글 자리에 보여 줄 문구 */
const HIDDEN_TEXT: Record<PostHiddenStatus, string> = {
  DELETED: '[삭제된 게시글입니다.]',
  ADMIN_DELETED: '[관리자에 의해 삭제된 게시물입니다.]',
  WITHDRAWN: '[탈퇴 처리된 사용자의 게시물입니다.]',
};

/**
 * 게시판 목록. 작성자 사진, 제목, 닉네임, 조회, 날짜 칸을 모든 줄이 같이 써서 세로로 맞는다.
 * 맨 위에 강조 글 줄이 줄무늬 대신 포인트 색 바탕으로 오고, 그 아래에 이번 쪽의 글이 이어진다.
 * 제목 앞에 [탭 이름]이 흐린 글자로 붙고, 관리자가 쓴 글은 [탭 이름]과 제목이 금색 굵은 글자다.
 * 삭제, 탈퇴한 글은 문구와 날짜만 보이고 누를 수 없다.
 */
const PostListTable = ({ highlights, items, page, totalPages, onOpen, onChangePage }: PostListTableProps) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>, postId: number) => {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();
    onOpen(postId);
  };

  /* 정상 글 한 줄. 강조 글이면 줄 바탕이 포인트 색이다 */
  const renderPostRow = (item: PostListItemNormal, highlighted: boolean) => {
    return (
      <PostRow
        key={item.postId}
        highlighted={highlighted}
        role="button"
        tabIndex={0}
        onClick={() => onOpen(item.postId)}
        onKeyDown={(event) => handleKeyDown(event, item.postId)}
      >
        <AuthorAvatar size="sm" src={imageUrl(item.authorThumbnailUrl)} />
        <TitleCell>
          {item.authorAdmin ? (
            <Highlight>
              [{item.postTabName}] {item.title}
            </Highlight>
          ) : (
            <>
              <LabelText>[{item.postTabName}]</LabelText> {item.title}
            </>
          )}
          <CommentCount>[{item.commentCount}]</CommentCount>
        </TitleCell>
        <Typography variant="body2" color="textSecondary">
          {item.authorName}
        </Typography>
        <ViewCell variant="body2" color="textSecondary">
          조회 {item.viewCount}
        </ViewCell>
        <DateCell variant="body2" color="textSecondary">
          {formatPostDate(item.createdAt)}
        </DateCell>
      </PostRow>
    );
  };

  return (
    <Panel>
      <PostGrid>
        {highlights.map((item) => renderPostRow(item, true))}
        {items.map((item) => {
          if (item.status !== 'NORMAL') {
            return (
              <HiddenRow key={item.postId}>
                <TitleCell color="textSecondary">{HIDDEN_TEXT[item.status]}</TitleCell>
                <DateCell variant="body2" color="textSecondary">
                  {formatPostDate(item.createdAt)}
                </DateCell>
              </HiddenRow>
            );
          }

          return renderPostRow(item, false);
        })}
      </PostGrid>
      {totalPages > 1 && (
        <PagerRow>
          <PageNumbers page={page} totalPages={totalPages} onChange={onChangePage} />
        </PagerRow>
      )}
    </Panel>
  );
};

export default PostListTable;

/** ───────── styles ───────── */

/** 칸 5개(사진, 제목, 닉네임, 조회, 날짜)를 정한다. 사진, 닉네임, 조회, 날짜 칸 폭은 그 쪽에서 가장 긴 내용에 맞춰진다 */
const PostGrid = styled(Box)({
  display: 'grid',
  gridTemplateColumns: 'auto 1fr auto auto auto',
});

/** 한 줄이 PostGrid 의 칸을 그대로 쓰게 한다 */
const PostRow = styled(ClickableRowBox)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn: '1 / -1',
  columnGap: theme.spacing(2),
}));

/** 눌리지 않는 줄. 마우스를 올려도 줄무늬 색이 그대로다 */
const HiddenRow = styled(PostRow)(({ theme }) => ({
  cursor: 'default',
  '&:nth-of-type(odd):hover': { backgroundColor: theme.palette.rowStripe },
  '&:nth-of-type(even):hover': { backgroundColor: theme.palette.rowStripeAlt },
}));

/** 작성자 사진. 줄 가장자리와 제목에 조금 더 붙인다(줄 안쪽 여백과 칸 간격을 같은 값만큼 줄임. -1 은 너무 붙고 0 은 너무 멀어서 중간) */
const AuthorAvatar = styled(ThumbAvatar)(({ theme }) => ({
  marginInline: theme.spacing(-0.5),
}));

/** 제목은 두 번째 칸이다(삭제, 탈퇴한 줄은 사진 칸이 비어 있다). 한 줄로 보여 주고, 길면 …로 줄인다 */
const TitleCell = styled(Typography)({
  gridColumn: 2,
  minWidth: 0,
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
}) as typeof Typography;

const CommentCount = styled(Highlight)(({ theme }) => ({
  marginLeft: theme.spacing(0.75),
  fontSize: theme.typography.meta.fontSize,
}));

const ViewCell = styled(Typography)({
  textAlign: 'right',
}) as typeof Typography;

/** 날짜는 항상 다섯 번째 칸이다(삭제, 탈퇴한 줄은 닉네임과 조회 칸이 비어 있다) */
const DateCell = styled(Typography)({
  gridColumn: 5,
}) as typeof Typography;
