import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, Dialog, DialogContent, DialogTitle, TextField } from '@mui/material';
import type { AdminTemplateEditTarget } from '@/app/admin/interface/AdminTemplateEditTarget';
import useDeleteAdminTemplateGroupImage from '@/app/admin/service/useDeleteAdminTemplateGroupImage';
import useDeleteAdminTemplateItemImage from '@/app/admin/service/useDeleteAdminTemplateItemImage';
import useUpdateAdminTemplateGroup from '@/app/admin/service/useUpdateAdminTemplateGroup';
import useUpdateAdminTemplateItem from '@/app/admin/service/useUpdateAdminTemplateItem';
import type { CategoryAxisKey } from '@/app/category/common/constant/categoryAxes';
import ThumbnailUploader from '@/app/common/component/ThumbnailUploader';
import type { ThumbnailChange } from '@/app/common/interface/ThumbnailChange';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { DialogFieldStack, DialogFormBody, FieldStack, FormActions } from '@/app/common/style/CommonForm.style';
import { SplitLayout } from '@/app/common/style/CommonLayout.style';
import { LabelText, LabelValueGrid, LabelValueRow, ValueText } from '@/app/common/style/CommonText.style';
import { validateTemplateName } from '@/app/common/utils/ValidationUtils';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';

interface AdminTemplateEditDialogProps {
  /** 고칠 대상 */
  target: AdminTemplateEditTarget;

  /** 분류 축 (요청 경로의 종류) */
  axis: CategoryAxisKey;

  /** 닫기 */
  onClose: () => void;
}

/** 템플릿, 항목 수정 폼 값 */
interface AdminTemplateEditFormValues {
  /** 이름 */
  name: string;
}

/** 사진은 건드리지 않은 채로 시작한다 */
const NO_CHANGE: ThumbnailChange = { type: 'none' };

/**
 * 템플릿 수정, 항목 수정 창. 왼쪽은 이름 칸과 정보 줄, 오른쪽은 사진 올리기(상품 폼과 같은 2:1 배치).
 * 저장하면 이름과(늘) 새로 고른 사진(있을 때만)을 보내고, 지우기를 골랐으면 이어서 사진을 지운다. 이름이 저장되면 닫는다(사진만 실패하면 경고).
 */
const AdminTemplateEditDialog = ({ target, axis, onClose }: AdminTemplateEditDialogProps) => {
  const showSnackbar = useUiStore((state) => state.showSnackbar);
  const showResult = useUiStore((state) => state.showResult);
  const { updateAdminTemplateGroupLoading, fetchUpdateAdminTemplateGroup } = useUpdateAdminTemplateGroup();
  const { updateAdminTemplateItemLoading, fetchUpdateAdminTemplateItem } = useUpdateAdminTemplateItem();
  const { deleteAdminTemplateGroupImageLoading, fetchDeleteAdminTemplateGroupImage } = useDeleteAdminTemplateGroupImage();
  const { deleteAdminTemplateItemImageLoading, fetchDeleteAdminTemplateItemImage } = useDeleteAdminTemplateItemImage();
  const saving =
    updateAdminTemplateGroupLoading ||
    updateAdminTemplateItemLoading ||
    deleteAdminTemplateGroupImageLoading ||
    deleteAdminTemplateItemImageLoading;
  const [thumbnail, setThumbnail] = useState<ThumbnailChange>(NO_CHANGE);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminTemplateEditFormValues>({
    mode: 'onTouched',
    defaultValues: { name: target.name },
  });

  /* 지우기를 골랐으면 사진을 지운다. 지울 것이 없으면 null */
  const deleteImage = async () => {
    if (thumbnail.type !== 'delete') {
      return null;
    }

    return target.itemId === null
      ? fetchDeleteAdminTemplateGroupImage(axis, target.groupId)
      : fetchDeleteAdminTemplateItemImage(axis, target.groupId, target.itemId);
  };

  const handleValid = async (values: AdminTemplateEditFormValues) => {
    const file = thumbnail.type === 'upload' ? thumbnail.file : null;
    const res =
      target.itemId === null
        ? await fetchUpdateAdminTemplateGroup(axis, target.groupId, values.name, file)
        : await fetchUpdateAdminTemplateItem(axis, target.groupId, target.itemId, values.name, file);

    if (res.code !== API_CODE.OK) {
      showResult(res);
      return;
    }

    const imageRes = await deleteImage();

    if (imageRes !== null && imageRes.code !== API_CODE.OK) {
      showSnackbar(`저장했지만 이미지는 처리하지 못했어요. ${imageRes.message}`, 'warning');
    } else {
      showResult(res);
    }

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
              <ThumbnailUploader currentUrl={target.thumbnailUrl} value={thumbnail} onChange={setThumbnail} disabled={saving} />
            </SplitLayout>
          </DialogFieldStack>
        </DialogContent>
        <FormActions>
          <TonalButton onClick={onClose}>닫기</TonalButton>
          <Button type="submit" variant="contained" disabled={saving}>
            저장
          </Button>
        </FormActions>
      </DialogFormBody>
    </Dialog>
  );
};

export default AdminTemplateEditDialog;
