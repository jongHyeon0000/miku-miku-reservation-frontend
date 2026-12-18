import { Button } from '@mui/material';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import { useNavigate, useParams } from 'react-router-dom';
import useAuth from '@/app/auth/service/useAuth';
import ErrorView from '@/app/common/component/ErrorView';
import LoadingOverlay from '@/app/common/component/loading/LoadingOverlay';
import { TonalButton, TonalDangerButton } from '@/app/common/style/CommonButton.style';
import { ColumnStack, Row, SpreadRow } from '@/app/common/style/CommonLayout.style';
import { PageContainer } from '@/app/common/style/CommonPage.style';
import { showConfirmAlert } from '@/app/common/utils/AlertUtils';
import PostCommentSection from '@/app/community/component/comment/PostCommentSection';
import PostDetailCard from '@/app/community/component/detail/PostDetailCard';
import useDeletePost from '@/app/community/service/useDeletePost';
import useReadPost from '@/app/community/service/useReadPost';
import useReadPostCommentList from '@/app/community/service/useReadPostCommentList';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';

/** 삭제 확인창 글자 */
const DELETE_ALERT = {
  title: '해당 글을 삭제할까요?',
  text: '글을 삭제하면 다시 되돌릴 수 없어요.',
  confirmText: '삭제',
};

/** 관리자가 남의 글을 지울 때의 확인창 글자 */
const ADMIN_DELETE_ALERT = {
  title: '관리자 권한으로 이 글을 삭제할까요?',
  text: "작성자와 다른 사용자에게는 '관리자에 의해 삭제된 게시물입니다.'로 보여요. 삭제하면 다시 되돌릴 수 없어요.",
  confirmText: '삭제',
};

/**
 * 게시글 상세 화면 (/community/:postId)
 * 글은 화면에 들어올 때 한 번만 읽는다(읽을 때마다 조회수가 오르므로).
 * 내 글이면 수정, 삭제 버튼이 있고, 관리자가 남의 글을 보면 같은 자리에 관리자 삭제 버튼이 있다(남의 글 수정은 관리자도 못 한다).
 */
const PostDetailPage = () => {
  const navigate = useNavigate();
  const postId = Number(useParams().postId);
  const showResult = useUiStore((state) => state.showResult);
  const { isAdmin } = useAuth();

  const { post, postLoading, fetchReadPost } = useReadPost(postId);
  const { postCommentList, postCommentListLoading, fetchReadPostCommentList } = useReadPostCommentList(postId);
  const { deletePostLoading, fetchDeletePost } = useDeletePost();

  const isOk = post !== undefined && post.code === API_CODE.OK;
  const detail = isOk ? post.data : null;
  const failed = post !== undefined && post.code !== API_CODE.OK ? post : null;
  const mine = detail !== null && detail.mine;
  const adminDeletable = detail !== null && !detail.mine && isAdmin;

  const handleDelete = async () => {
    const alert = mine ? DELETE_ALERT : ADMIN_DELETE_ALERT;
    const confirmed = await showConfirmAlert({ ...alert, danger: true, focusCancel: true });

    if (!confirmed) {
      return;
    }

    const res = await fetchDeletePost(postId);
    showResult(res);

    if (res.code === API_CODE.OK) {
      navigate('/community');
    }
  };

  return (
    <PageContainer>
      <ColumnStack>
        <SpreadRow>
          <Button variant="outlined" color="inherit" onClick={() => navigate('/community')}>
            목록으로
          </Button>
          {mine && (
            <Row>
              <TonalButton onClick={() => navigate(`/community/${postId}/edit`)}>수정</TonalButton>
              <TonalDangerButton onClick={handleDelete}>삭제</TonalDangerButton>
            </Row>
          )}
          {adminDeletable && (
            <TonalDangerButton startIcon={<AdminPanelSettingsOutlinedIcon />} onClick={handleDelete}>
              관리자 삭제
            </TonalDangerButton>
          )}
        </SpreadRow>

        {failed !== null && <ErrorView message={failed.message} onRetry={fetchReadPost} />}
        {detail !== null && <PostDetailCard post={detail} />}

        {detail !== null && <PostCommentSection postId={postId} postCommentList={postCommentList} onRetry={fetchReadPostCommentList} />}
      </ColumnStack>

      <LoadingOverlay open={postLoading || postCommentListLoading || deletePostLoading} />
    </PageContainer>
  );
};

export default PostDetailPage;
