import { useForm } from 'react-hook-form';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import useAuth from '@/app/auth/service/useAuth';
import ErrorView from '@/app/common/component/ErrorView';
import LoadingOverlay from '@/app/common/component/loading/LoadingOverlay';
import { FormBody } from '@/app/common/style/CommonForm.style';
import { EndRow } from '@/app/common/style/CommonLayout.style';
import { PageContainer, PageHeader, PageTitle } from '@/app/common/style/CommonPage.style';
import PostFormActions, { POST_FORM_ID } from '@/app/community/component/form/PostFormActions';
import PostFormFields from '@/app/community/component/form/PostFormFields';
import type { PostDetail } from '@/app/community/interface/PostDetail';
import type { PostSaveRequestBody } from '@/app/community/interface/PostSaveRequestBody';
import type { PostTab } from '@/app/community/interface/PostTab';
import useCreatePost from '@/app/community/service/useCreatePost';
import useReadPost from '@/app/community/service/useReadPost';
import useReadPostTabList from '@/app/community/service/useReadPostTabList';
import useUpdatePost from '@/app/community/service/useUpdatePost';
import { toDefaultPostTabId, toSelectablePostTabList } from '@/app/community/utils/PostUtils';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';

interface PostFormContentProps {
  mode: 'insert' | 'edit';

  /** 수정할 글. 글 쓰기면 없다 */
  post?: PostDetail;

  /** 커뮤니티 탭 전체 */
  postTabList: PostTab[];

  /** 글 쓰기 처음에 고를 탭 code (주소의 ?tabCode=). 없으면 null */
  tabCode: string | null;

  saving: boolean;
  onSubmit: (values: PostSaveRequestBody) => void;
  onCancel: () => void;
}

/**
 * 폼의 처음 값. 수정이면 받은 글, 글 쓰기면 주소로 받은 탭(없으면 일반 탭)과 빈 칸이다.
 * 강조 여부는 관리자일 때만 넣는다(일반 사용자는 보내지 않아서 서버가 강조 값을 그대로 둔다).
 */
const toFormValues = (postTabList: PostTab[], tabCode: string | null, isAdmin: boolean, post?: PostDetail): PostSaveRequestBody => {
  if (post === undefined) {
    const emptyValues = { postTabId: toDefaultPostTabId(postTabList, tabCode), title: '', content: '' };
    return isAdmin ? { ...emptyValues, highlight: false } : emptyValues;
  }

  const postValues = { postTabId: post.postTabId, title: post.title, content: post.content };
  return isAdmin ? { ...postValues, highlight: post.highlight } : postValues;
};

/**
 * 폼 본체. 처음 값(수정이면 받은 글, 글 쓰기면 일반 탭)을 한 번만 받으므로, 글과 탭을 받은 뒤에 그린다.
 */
const PostFormContent = ({ mode, post, postTabList, tabCode, saving, onSubmit, onCancel }: PostFormContentProps) => {
  const { isAdmin } = useAuth();
  const form = useForm<PostSaveRequestBody>({
    mode: 'onTouched',
    defaultValues: toFormValues(postTabList, tabCode, isAdmin, post),
  });

  /* 수정이면 처음 탭을 기준으로 옮길 수 있는 탭만 보여 준다 */
  const originalPostTabId = post !== undefined ? post.postTabId : null;
  const selectablePostTabList = toSelectablePostTabList(postTabList, originalPostTabId);

  return (
    <FormBody id={POST_FORM_ID} noValidate onSubmit={form.handleSubmit(onSubmit)}>
      <PostFormFields form={form} postTabList={selectablePostTabList} disabled={saving} />
      <EndRow>
        <PostFormActions mode={mode} saving={saving} showSubmit onCancel={onCancel} />
      </EndRow>
    </FormBody>
  );
};

/**
 * 게시글 쓰기, 수정 화면 (/community/new, /community/:postId/edit). 글 쓰기는 ?tabCode= 로 처음 탭을 받을 수 있다(빠른등록의 템플릿 추가 요청)
 * 수정은 상세 때 받아 둔 글을 그대로 쓴다(보관된 값이 없을 때만 서버에서 읽는다). 탭 선택에 쓸 탭 목록도 받은 뒤에 폼을 그린다.
 * mode: insert: 글 쓰기, edit: 글 수정
 */
const PostFormPage = ({ mode }: { mode: 'insert' | 'edit' }) => {
  const navigate = useNavigate();
  const postId = Number(useParams().postId);
  const [searchParams] = useSearchParams();
  const tabCode = searchParams.get('tabCode');
  const showResult = useUiStore((state) => state.showResult);
  const isEdit = mode === 'edit';

  const { post, postLoading, fetchReadPost } = useReadPost(postId, isEdit);
  const { createPostLoading, fetchCreatePost } = useCreatePost();
  const { updatePostLoading, fetchUpdatePost } = useUpdatePost();
  const { postTabList, postTabListLoading, fetchReadPostTabList } = useReadPostTabList();

  const saving = createPostLoading || updatePostLoading;
  const isOk = post !== undefined && post.code === API_CODE.OK;
  const detail = isOk ? post.data : null;
  const failed = isEdit && post !== undefined && post.code !== API_CODE.OK ? post : null;
  const tabOk = postTabList !== undefined && postTabList.code === API_CODE.OK;
  const tabList = tabOk ? postTabList.data : null;
  const tabFailed = postTabList !== undefined && postTabList.code !== API_CODE.OK ? postTabList : null;
  const loaded = tabList !== null && (!isEdit || detail !== null);

  const handleCancel = () => navigate(isEdit ? `/community/${postId}` : '/community');

  const handleSave = async (values: PostSaveRequestBody) => {
    const res = isEdit ? await fetchUpdatePost(postId, values) : await fetchCreatePost(values);
    showResult(res);

    if (res.code !== API_CODE.OK) {
      return;
    }

    navigate(`/community/${res.data!.postId}`);
  };

  /* 남의 글은 고칠 수 없으므로 상세로 돌려보낸다(서버도 저장 때 403 을 준다) */
  if (isEdit && detail !== null && !detail.mine) {
    return <Navigate to={`/community/${postId}`} replace />;
  }

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle variant="h4" component="h1">
          {isEdit ? '글 수정' : '글 쓰기'}
        </PageTitle>
        <PostFormActions mode={mode} saving={saving} showSubmit={loaded} onCancel={handleCancel} />
      </PageHeader>

      {failed !== null && <ErrorView message={failed.message} onRetry={fetchReadPost} />}
      {tabFailed !== null && <ErrorView message={tabFailed.message} onRetry={fetchReadPostTabList} />}
      {loaded && tabList !== null && (
        <PostFormContent
          mode={mode}
          post={detail !== null ? detail : undefined}
          postTabList={tabList}
          tabCode={tabCode}
          saving={saving}
          onSubmit={handleSave}
          onCancel={handleCancel}
        />
      )}

      <LoadingOverlay open={postLoading || postTabListLoading || saving} />
    </PageContainer>
  );
};

export default PostFormPage;
