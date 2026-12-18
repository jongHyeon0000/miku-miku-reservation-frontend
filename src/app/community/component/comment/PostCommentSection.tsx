import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Typography } from '@mui/material';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import EmptyView from '@/app/common/component/EmptyView';
import ErrorView from '@/app/common/component/ErrorView';
import LoadingOverlay from '@/app/common/component/loading/LoadingOverlay';
import { ColumnCard } from '@/app/common/style/CommonCard.style';
import { Row } from '@/app/common/style/CommonLayout.style';
import { showConfirmAlert } from '@/app/common/utils/AlertUtils';
import PostCommentForm from '@/app/community/component/comment/PostCommentForm';
import PostCommentThread from '@/app/community/component/comment/PostCommentThread';
import type { PostComment } from '@/app/community/interface/PostComment';
import type { PostCommentComposer } from '@/app/community/interface/PostCommentComposer';
import useDeletePostComment from '@/app/community/service/useDeletePostComment';
import { CommentStack } from '@/app/community/style/PostComment.style';
import { countComments } from '@/app/community/utils/PostUtils';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';

/** 알림을 눌러 글 상세로 올 때 함께 넘어오는 값 (navigate 의 state) */
interface CommentLocationState {
  /** 이동해서 깜빡일 답글 id */
  commentId?: number;
}

interface PostCommentSectionProps {
  /** 댓글을 쓰는 글 */
  postId: number;

  /** 댓글 목록 조회 결과 (읽는 중이면 없다) */
  postCommentList: ApiResponse<PostComment[] | null> | undefined;

  /** 읽기에 실패했을 때 다시 시도를 눌렀을 때 */
  onRetry: () => void;
}

/** 삭제 확인창 글자 */
const DELETE_ALERT = {
  title: '해당 댓글을 삭제할까요?',
  text: '삭제하면 되돌릴 수 없어요. 이 댓글에 달린 답글은 그대로 남아요.',
  confirmText: '삭제',
};

/** 관리자가 남의 댓글을 지울 때의 확인창 글자 */
const ADMIN_DELETE_ALERT = {
  title: '관리자 권한으로 이 댓글을 삭제할까요?',
  text: "작성자와 다른 사용자에게는 '관리자에 의해 삭제된 댓글입니다.'로 보여요. 삭제하면 되돌릴 수 없어요. 이 댓글에 달린 답글은 그대로 남아요.",
  confirmText: '삭제',
};

/** 넘어온 state 에서 답글 id 를 꺼낸다. 없으면 null */
const toFlashCommentId = (state: unknown): number | null => {
  const locationState = state as CommentLocationState | null;

  if (locationState === null || locationState.commentId === undefined) {
    return null;
  }

  return locationState.commentId;
};

/**
 * 글 아래의 댓글 카드. 머리에 댓글 수, 아래에 최상위 댓글 묶음들을 오래된 것부터 보여 주고, 맨 아래에 새 댓글 상자를 둔다.
 * 답글 상자와 수정 상자는 한 번에 하나만 열리며, 어느 것이 열려 있는지는 여기서 한 곳(composer)에 들고 있는다. 삭제도 여기서 처리한다.
 */
const PostCommentSection = ({ postId, postCommentList, onRetry }: PostCommentSectionProps) => {
  const showResult = useUiStore((state) => state.showResult);
  const { deletePostCommentLoading, fetchDeletePostComment } = useDeletePostComment(postId);
  const [composer, setComposer] = useState<PostCommentComposer | null>(null);
  const { state } = useLocation();
  const flashCommentId = toFlashCommentId(state);

  /* 확인창을 거쳐 지운다(남의 댓글이면 관리자 삭제 확인창). 지울 수 없었던 경우(이미 삭제됨 등)에는 목록을 다시 읽어 화면을 서버와 맞춘다 */
  const handleDelete = async (postCommentId: number, mine: boolean) => {
    const alert = mine ? DELETE_ALERT : ADMIN_DELETE_ALERT;
    const confirmed = await showConfirmAlert({ ...alert, danger: true, focusCancel: true });

    if (!confirmed) {
      return;
    }

    const res = await fetchDeletePostComment(postCommentId);
    showResult(res);

    if (res.code !== API_CODE.OK) {
      onRetry();
    }
  };

  if (postCommentList === undefined) {
    return null;
  }

  if (postCommentList.code !== API_CODE.OK || postCommentList.data === null) {
    return (
      <ColumnCard>
        <ErrorView message={postCommentList.message} onRetry={onRetry} />
      </ColumnCard>
    );
  }

  return (
    <ColumnCard>
      <Typography variant="body2" color="textSecondary" component="div">
        <Row>
          <ChatBubbleOutlineIcon fontSize="small" />
          댓글 {countComments(postCommentList.data)}
        </Row>
      </Typography>

      {postCommentList.data.length === 0 && <EmptyView message="아직 댓글이 없어요." />}
      {postCommentList.data.length > 0 && (
        <CommentStack>
          {postCommentList.data.map((comment) => (
            <PostCommentThread
              key={comment.postCommentId}
              postId={postId}
              comment={comment}
              composer={composer}
              onReply={(target) => setComposer({ kind: 'reply', target })}
              onEdit={(postCommentId) => setComposer({ kind: 'edit', postCommentId })}
              onDelete={handleDelete}
              onCloseComposer={() => setComposer(null)}
              flashCommentId={flashCommentId}
            />
          ))}
        </CommentStack>
      )}

      <PostCommentForm postId={postId} />
      <LoadingOverlay open={deletePostCommentLoading} />
    </ColumnCard>
  );
};

export default PostCommentSection;
