import { useForm } from 'react-hook-form';
import { Button, Dialog, DialogContent, DialogTitle, TextField } from '@mui/material';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { DialogFieldStack, DialogFormBody, FormActions } from '@/app/common/style/CommonForm.style';
import { validatePostTabName } from '@/app/common/utils/ValidationUtils';
import type { AdminPostTab } from '@/app/admin/interface/AdminPostTab';

/** 탭 추가, 이름 수정 폼 값 */
interface AdminPostTabFormValues {
  /** 탭 이름 */
  name: string;
}

interface AdminPostTabDialogProps {
  /** 추가인지 이름 수정인지 */
  mode: 'insert' | 'edit';

  /** 이름을 고칠 탭. 추가면 null */
  target: AdminPostTab | null;

  /** 요청 중이면 버튼을 막는다 */
  loading: boolean;

  /** 입력이 통과했을 때 (앞뒤 공백을 뺀 이름. 서버 요청은 부른 쪽이 한다) */
  onSubmit: (name: string) => void;

  /** 닫기 */
  onClose: () => void;
}

/** 폼 처음 값. 수정이면 지금 이름, 추가면 빈 칸 */
const toFormValues = (target: AdminPostTab | null): AdminPostTabFormValues => {
  if (target === null) {
    return { name: '' };
  }

  return { name: target.name };
};

/**
 * 커뮤니티 탭 추가, 이름 수정 창. 탭 이름 한 칸이다.
 * 열릴 때마다 새로 그려지므로 처음 값으로 시작한다.
 */
const AdminPostTabDialog = ({ mode, target, loading, onSubmit, onClose }: AdminPostTabDialogProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminPostTabFormValues>({
    mode: 'onTouched',
    defaultValues: toFormValues(target),
  });

  const handleValid = (values: AdminPostTabFormValues) => {
    onSubmit(values.name.trim());
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogFormBody noValidate onSubmit={handleSubmit(handleValid)}>
        <DialogTitle>{mode === 'insert' ? '탭 추가' : '탭 이름 수정'}</DialogTitle>
        <DialogContent>
          <DialogFieldStack>
            <TextField
              label="탭 이름"
              autoFocus
              error={!!errors.name}
              helperText={errors.name?.message}
              inputRef={register('name', { validate: validatePostTabName }).ref}
              {...register('name', { validate: validatePostTabName })}
            />
          </DialogFieldStack>
        </DialogContent>
        <FormActions>
          <TonalButton onClick={onClose}>닫기</TonalButton>
          <Button type="submit" variant="contained" disabled={loading}>
            {mode === 'insert' ? '추가' : '저장'}
          </Button>
        </FormActions>
      </DialogFormBody>
    </Dialog>
  );
};

export default AdminPostTabDialog;
