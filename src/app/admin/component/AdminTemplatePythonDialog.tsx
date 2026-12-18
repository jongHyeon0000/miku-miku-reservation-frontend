import { useState, type MouseEvent } from 'react';
import { Dialog, DialogContent, DialogTitle, ToggleButton, Typography } from '@mui/material';
import AdminTemplateCopyBox from '@/app/admin/component/AdminTemplateCopyBox';
import { PYTHON_GUIDES } from '@/app/admin/constant/adminTemplateImport';
import { detectOs } from '@/app/admin/utils/AdminTemplateUtils';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { DialogFieldStack, EqualToggleGroup, FormActions } from '@/app/common/style/CommonForm.style';

/** 운영체제 */
type OsKey = keyof typeof PYTHON_GUIDES;

/**
 * 파이썬 설치 안내 창 (처음 한 번만). 운영체제를 고르면 확인 명령과 설치 명령(winget, brew)이 나온다.
 * onClose: 닫기
 */
const AdminTemplatePythonDialog = ({ onClose }: { onClose: () => void }) => {
  const [os, setOs] = useState<OsKey>(detectOs);
  const guide = PYTHON_GUIDES[os];

  const handleOsChange = (_event: MouseEvent<HTMLElement>, value: OsKey | null) => {
    if (value !== null) {
      setOs(value);
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>파이썬 설치</DialogTitle>
      <DialogContent>
        <DialogFieldStack>
          <EqualToggleGroup exclusive color="primary" value={os} onChange={handleOsChange}>
            <ToggleButton value="win">{PYTHON_GUIDES.win.label}</ToggleButton>
            <ToggleButton value="mac">{PYTHON_GUIDES.mac.label}</ToggleButton>
          </EqualToggleGroup>
          <Typography variant="body2" color="textSecondary">
            {guide.open} 깔려 있는지 확인해요. 버전이 나오면 설치는 건너뛰세요.
          </Typography>
          <AdminTemplateCopyBox text={guide.check} mono />
          <Typography variant="body2" color="textSecondary">
            없으면 설치해요. {guide.afterInstall}
          </Typography>
          <AdminTemplateCopyBox text={guide.install} mono />
        </DialogFieldStack>
      </DialogContent>
      <FormActions>
        <TonalButton onClick={onClose}>닫기</TonalButton>
      </FormActions>
    </Dialog>
  );
};

export default AdminTemplatePythonDialog;
