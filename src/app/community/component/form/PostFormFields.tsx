import { Controller, useWatch, type UseFormReturn } from 'react-hook-form';
import { Box, Checkbox, FormControlLabel, FormHelperText, TextField } from '@mui/material';
import useAuth from '@/app/auth/service/useAuth';
import RichTextEditor from '@/app/common/component/RichTextEditor';
import { ColumnCard } from '@/app/common/style/CommonCard.style';
import PostTabSelect from '@/app/community/component/form/PostTabSelect';
import PostTemplateRequestNotice from '@/app/community/component/form/PostTemplateRequestNotice';
import type { PostSaveRequestBody } from '@/app/community/interface/PostSaveRequestBody';
import type { PostTab } from '@/app/community/interface/PostTab';
import { validatePostContent, validatePostTitle } from '@/app/community/utils/PostUtils';
import { styled } from '@mui/material/styles';

interface PostFormFieldsProps {
  /** 글 쓰기 폼 */
  form: UseFormReturn<PostSaveRequestBody>;

  /** 탭 선택에 보여 줄 탭 */
  postTabList: PostTab[];

  /** 저장 요청 중이면 고칠 수 없다 */
  disabled: boolean;
}

/**
 * 글 쓰기 입력칸. 한 장의 카드 안에 탭 선택과 제목 입력칸이 한 줄, 그 아래 본문 에디터가 있다.
 * 템플릿 신청 탭을 고르면 그 줄과 에디터 사이에 신청 안내가 뜬다. 관리자에게는 에디터 아래에 강조 글 고정 체크칸이 있다.
 * 에디터는 처음 값을 한 번만 받으므로, 수정 화면은 글을 받은 뒤에 이 칸을 그린다.
 */
const PostFormFields = ({ form, postTabList, disabled }: PostFormFieldsProps) => {
  const { register, control, formState } = form;
  const { errors } = formState;
  const { isAdmin } = useAuth();

  /* 고른 탭이 템플릿 신청이면 안내를 보여 준다 */
  const postTabId = useWatch({ control: control, name: 'postTabId' });
  const selectedTab = postTabList.find((postTab) => postTab.postTabId === postTabId);
  const isTemplateRequest = selectedTab !== undefined && selectedTab.code === 'TEMPLATE_REQUEST';

  return (
    <ColumnCard>
      <TabTitleRow>
        <Controller
          name="postTabId"
          control={control}
          render={({ field }) => (
            <PostTabSelect postTabList={postTabList} value={field.value} onChange={field.onChange} disabled={disabled} />
          )}
        />
        <TextField
          label="제목"
          fullWidth
          autoFocus
          disabled={disabled}
          error={!!errors.title}
          helperText={errors.title?.message}
          inputRef={register('title', { validate: validatePostTitle }).ref}
          {...register('title', { validate: validatePostTitle })}
        />
      </TabTitleRow>
      {isTemplateRequest && <PostTemplateRequestNotice />}
      <Controller
        name="content"
        control={control}
        rules={{ validate: validatePostContent }}
        render={({ field, fieldState }) => (
          <>
            <RichTextEditor value={field.value} onChange={field.onChange} placeholder="내용을 입력해 주세요." disabled={disabled} />
            {fieldState.error && <FormHelperText error>{fieldState.error.message}</FormHelperText>}
          </>
        )}
      />
      {isAdmin && (
        <Controller
          name="highlight"
          control={control}
          render={({ field }) => (
            <HighlightLabel
              label="강조 글로 고정"
              disabled={disabled}
              control={<Checkbox checked={field.value === true} onChange={(e) => field.onChange(e.target.checked)} />}
            />
          )}
        />
      )}
    </ColumnCard>
  );
};

export default PostFormFields;

/** ───────── styles ───────── */

/** 탭 선택(고정 폭)과 제목 칸(남은 폭)의 한 줄. 제목 아래 오류 문구가 생겨도 탭 칸이 내려가지 않게 위로 맞춘다. 칸 사이는 카드 안 간격(ColumnCard gap)과 같다 */
const TabTitleRow = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: `${theme.spacing(25)} minmax(0, 1fr)`,
  alignItems: 'start',
  gap: theme.spacing(2),
}));

/** 강조 글 고정 체크칸. 카드 폭만큼 늘어나지 않게 글자 폭만 차지한다(빈 오른쪽을 눌러도 바뀌지 않게) */
const HighlightLabel = styled(FormControlLabel)({
  alignSelf: 'flex-start',
});
