import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Dialog, DialogContent, DialogTitle, TextField } from '@mui/material';
import type { AdminTemplateEditTarget } from '@/app/admin/interface/AdminTemplate';
import ThumbnailUploader from '@/app/common/component/ThumbnailUploader';
import type { ThumbnailChange } from '@/app/common/interface/ThumbnailChange';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { DialogFieldStack, DialogFormBody, FieldStack, FormActions } from '@/app/common/style/CommonForm.style';
import { SplitLayout } from '@/app/common/style/CommonLayout.style';
import { LabelText, LabelValueGrid, LabelValueRow, ValueText } from '@/app/common/style/CommonText.style';
import { validateTemplateName } from '@/app/common/utils/ValidationUtils';
import { useUiStore } from '@/store/uiStore';

/** 템플릿, 항목 수정 폼 값 */
interface AdminTemplateEditFormValues {
  /** 이름 */
  name: string;
}

/** 사진은 건드리지 않은 채로 시작한다 */
const NO_CHANGE: ThumbnailChange = { type: 'none' };

/**
 * 템플릿 수정, 항목 수정 창. 왼쪽은 이름 칸과 정보 줄, 오른쪽은 사진 올리기(상품 폼과 같은 2:1 배치).
 * 시안이라 저장하면 알림만 띄우고 닫는다(API 가 생기면 부른 쪽이 요청한다).
 * target: 고칠 대상, onClose: 닫기
 */
const AdminTemplateEditDialog = ({ target, onClose }: { target: AdminTemplateEditTarget; onClose: () => void }) => {
  const showSnackbar = useUiStore((state) => state.showSnackbar);
  const [thumbnail, setThumbnail] = useState<ThumbnailChange>(NO_CHANGE);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminTemplateEditFormValues>({
    mode: 'onTouched',
    defaultValues: { name: target.name },
  });

  const handleValid = () => {
    showSnackbar('수정했어요.');
    onClose();
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogFormBody noValidate onSubmit={handleSubmit(handleValid)}>
        <DialogTitle>{target.kind} 수정</DialogTitle>
        <DialogContent>
          <DialogFieldStack>
            <SplitLayout>
              <FieldStack>
                <TextField
                  label="이름"
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  inputRef={register('name', { validate: validateTemplateName }).ref}
                  {...register('name', { validate: validateTemplateName })}
                />
                <LabelValueGrid>
                  {target.infoRows.map((row) => (
                    <LabelValueRow key={row.label}>
                      <LabelText>{row.label}</LabelText>
                      <ValueText>{row.value}</ValueText>
                    </LabelValueRow>
                  ))}
                </LabelValueGrid>
              </FieldStack>
              <ThumbnailUploader currentUrl={target.thumbnailUrl} value={thumbnail} onChange={setThumbnail} />
            </SplitLayout>
          </DialogFieldStack>
        </DialogContent>
        <FormActions>
          <TonalButton onClick={onClose}>닫기</TonalButton>
          <Button type="submit" variant="contained">
            저장
          </Button>
        </FormActions>
      </DialogFormBody>
    </Dialog>
  );
};

export default AdminTemplateEditDialog;
