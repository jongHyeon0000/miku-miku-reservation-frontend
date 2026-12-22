import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ButtonBase, Typography } from '@mui/material';
import { Row, SpreadRow } from '@/app/common/style/CommonLayout.style';
import { blinkAnimate, blinkOnceTransition } from '@/app/common/style/CommonMotion.style';
import { FillImage, ThumbAvatar } from '@/app/common/style/CommonMedia.style';
import { imageUrl } from '@/app/common/utils/CommonUtils';
import useAuth from '@/app/auth/service/useAuth';
import PostCommentMenu from '@/app/community/component/comment/PostCommentMenu';
import PostAuthorLine from '@/app/community/component/common/PostAuthorLine';
import PostAuthorPopover from '@/app/community/component/common/PostAuthorPopover';
import type { PostComment } from '@/app/community/interface/PostComment';
import type { PostHiddenStatus } from '@/app/community/interface/PostStatus';
import {
  AvatarColumn,
  CommentBody,
  CommentImages,
  CommentRow,
  CommentText,
  HiddenText,
  MentionText,
  Rail,
  ReplyButton,
} from '@/app/community/style/PostComment.style';
import { formatPostDate } from '@/app/community/utils/PostUtils';
import { alpha, styled } from '@mui/material/styles';

interface PostCommentItemProps {
  /** 보여 줄 댓글(또는 답글) */
  comment: PostComment;

  /** 이 댓글에 답글이 달려 있는지 (사진 아래에 답글로 이어지는 줄기를 그린다) */
  hasReplies: boolean;

  /** "답글"을 눌렀을 때 */
  onReply: () => void;

  /** ⋮ 메뉴의 "수정"을 눌렀을 때 (내 댓글에만 있다) */
  onEdit: () => void;

  /** ⋮ 메뉴의 "삭제"(관리자가 남의 댓글을 볼 때는 "관리자 삭제")를 눌렀을 때 */
  onDelete: () => void;

  /** 알림을 눌러 이 댓글로 도착했는지 (한 번 깜빡인다) */
  flash: boolean;
}

/** 삭제, 관리자 삭제, 탈퇴로 가려진 댓글 자리에 보여 줄 글자 */
const HIDDEN_TEXT: Record<PostHiddenStatus, string> = {
  DELETED: '삭제된 댓글입니다.',
  ADMIN_DELETED: '관리자에 의해 삭제된 댓글입니다.',
  WITHDRAWN: '탈퇴한 사용자의 댓글입니다.',
};

/**
 * 댓글 한 줄. 사진, 이름과 날짜, 이미지(글 위), 글을 보여 준다. 답글이면 글 앞에 @이름이 붙는다.
 * 삭제나 탈퇴로 가려진 댓글은 내용 없이 날짜와 안내 글자만 보여 준다.
 * 관리자가 쓴 댓글과 답글은 내용 칸에 포인트 색을 깐다.
 * 정상 댓글은 작성자 사진이나 이름을 누르면 그 자리에 작성자 프로필 팝오버가 뜬다(가려진 댓글은 누를 수 없다).
 * 알림을 눌러 도착한 댓글(flash)은 그려지자마자 그 자리로 바로 이동하고 한 번 깜빡인다.
 * 이미지만 있는 댓글은 글 줄 없이 이미지만 그린다(답글이면 @이름은 남긴다). 내 댓글이면 이름 줄 오른쪽 끝에 ⋮ 메뉴(수정, 삭제)가 있고, 관리자는 남의 댓글에도 ⋮ 메뉴(관리자 삭제)가 있다. "답글" 버튼은 정상 댓글과 가려진 최상위 댓글에 있다(가려진 최상위 댓글 아래에도 서버가 답글을 받는다). 가려진 답글에는 없다.
 */
const PostCommentItem = ({ comment, hasReplies, onReply, onEdit, onDelete, flash }: PostCommentItemProps) => {
  const [profileAnchorEl, setProfileAnchorEl] = useState<HTMLElement | null>(null);
  const { isAdmin } = useAuth();
  const canReply = comment.status === 'NORMAL' || comment.parentPostCommentId === undefined;
  const rowRef = useRef<HTMLDivElement>(null);
  const flashAnimate = flash ? blinkAnimate : undefined;

  /* 알림을 눌러 도착한 답글이면 그려지자마자 이 줄로 바로 이동한다(애니메이션 없음) */
  useEffect(() => {
    if (!flash) {
      return;
    }

    rowRef.current?.scrollIntoView({ block: 'start' });
  }, [flash]);

  const replyButton = canReply && (
    <Row>
      <ReplyButton type="button" onClick={onReply}>
        답글
      </ReplyButton>
    </Row>
  );

  if (comment.status !== 'NORMAL') {
    return (
      <CommentRow ref={rowRef} animate={flashAnimate} transition={blinkOnceTransition}>
        <AvatarColumn>
          <ThumbAvatar size="sm" />
          {hasReplies && <Rail />}
        </AvatarColumn>
        <CommentBody>
          <Typography variant="body2" color="textSecondary">
            {formatPostDate(comment.createdAt)}
          </Typography>
          <HiddenText>{HIDDEN_TEXT[comment.status]}</HiddenText>
          {replyButton}
        </CommentBody>
      </CommentRow>
    );
  }

  const handleOpenProfile = (e: MouseEvent<HTMLElement>) => {
    setProfileAnchorEl(e.currentTarget);
  };

  const hasImages = comment.images.length > 0;
  const hasMention = comment.mentionUserName !== undefined;
  const hasContent = comment.content !== undefined && comment.content !== '';

  /* 내 댓글이면 수정, 삭제. 관리자는 남의 댓글에도 관리자 삭제가 보인다 */
  const showMenu = comment.mine || isAdmin;

  /* 관리자가 쓴 댓글은 내용 칸에 포인트 색을 깐다 */
  const BodyBox = comment.authorAdmin ? AdminCommentBody : CommentBody;

  return (
    <CommentRow ref={rowRef} animate={flashAnimate} transition={blinkOnceTransition}>
      <AvatarColumn>
        <ButtonBase onClick={handleOpenProfile}>
          <ThumbAvatar size="sm" src={imageUrl(comment.authorThumbnailUrl)} />
        </ButtonBase>
        {hasReplies && <Rail />}
      </AvatarColumn>
      <BodyBox>
        <SpreadRow>
          <PostAuthorLine
            name={comment.authorName}
            createdAt={comment.createdAt}
            updatedAt={comment.updatedAt}
            onOpenProfile={handleOpenProfile}
            profileOpen={profileAnchorEl !== null}
          />
          {showMenu && <PostCommentMenu mine={comment.mine} onEdit={onEdit} onDelete={onDelete} />}
        </SpreadRow>
        {hasImages && (
          <CommentImages>
            {comment.images.map((image) => (
              <FillImage key={image.postCommentImageId} src={imageUrl(image.url)} alt="" />
            ))}
          </CommentImages>
        )}
        {(hasMention || hasContent) && (
          <CommentText>
            {hasMention && <MentionText>@{comment.mentionUserName}</MentionText>}
            {comment.content}
          </CommentText>
        )}
        {replyButton}
      </BodyBox>
      <PostAuthorPopover userId={comment.userId} anchorEl={profileAnchorEl} onClose={() => setProfileAnchorEl(null)} />
    </CommentRow>
  );
};

export default PostCommentItem;

/** ───────── styles ───────── */

/** 관리자가 쓴 댓글의 내용 칸. 안쪽 여백을 두고 포인트 색을 깐다(커뮤니티 목록의 강조 글 줄과 같은 진하기) */
const AdminCommentBody = styled(CommentBody)(({ theme }) => ({
  padding: theme.spacing(theme.rowPadding.compact),
  backgroundColor: alpha(theme.palette.primary.main, theme.tint.tonal),
  borderRadius: theme.shape.borderRadius,
}));
