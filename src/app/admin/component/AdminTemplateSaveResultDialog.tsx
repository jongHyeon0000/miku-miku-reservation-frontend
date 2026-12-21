import { Button, Chip, Dialog, DialogContent, DialogTitle } from '@mui/material';
import type { AdminTemplateSaveResult } from '@/app/admin/interface/AdminTemplateSaveResult';
import CategoryRow from '@/app/category/common/component/CategoryRow';
import { DialogFieldStack, FormActions } from '@/app/common/style/CommonForm.style';
import { Panel } from '@/app/common/style/CommonList.style';

interface AdminTemplateSaveResultDialogProps {
  /** 서버가 돌려준 항목별 저장 결과 */
  results: AdminTemplateSaveResult[];

  /** 닫기 (목록으로 간다) */
  onClose: () => void;
}

/**
 * 검토 저장 결과 창 (검토 화면). 항목 이름과 결과 칩(저장됨, 사진 교체, 사진 없이 남음, 변환 실패) 줄, 목록으로 버튼.
 */
const AdminTemplateSaveResultDialog = ({ results, onClose }: AdminTemplateSaveResultDialogProps) => {
  return (
    <Dialog open fullWidth maxWidth="sm" onClose={onClose}>
      <DialogTitle>저장 결과</DialogTitle>
      <DialogContent>
        <DialogFieldStack>
          <Panel>
            {results.map((item) => (
              <CategoryRow key={item.collectItemId} name={item.name} actions={<Chip label={item.result} size="small" variant="outlined" />} />
            ))}
          </Panel>
        </DialogFieldStack>
      </DialogContent>
      <FormActions>
        <Button variant="contained" onClick={onClose}>
          목록으로
        </Button>
      </FormActions>
    </Dialog>
  );
};

export default AdminTemplateSaveResultDialog;
