import { useState } from 'react';
import { Box, Chip, IconButton, Tooltip, Typography } from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import AdminPostTabDialog from '@/app/admin/component/AdminPostTabDialog';
import type { AdminPostTab } from '@/app/admin/interface/AdminPostTab';
import useCreateAdminPostTab from '@/app/admin/service/useCreateAdminPostTab';
import useDeleteAdminPostTab from '@/app/admin/service/useDeleteAdminPostTab';
import useReadAdminPostTabList from '@/app/admin/service/useReadAdminPostTabList';
import useUpdateAdminPostTab from '@/app/admin/service/useUpdateAdminPostTab';
import useUpdateAdminPostTabOrder from '@/app/admin/service/useUpdateAdminPostTabOrder';
import { PanelHeader, PanelTop } from '@/app/category/common/style/CategoryPanel.style';
import { CategoryRowBox } from '@/app/category/common/style/CategoryRow.style';
import ErrorView from '@/app/common/component/ErrorView';
import LoadingOverlay from '@/app/common/component/loading/LoadingOverlay';
import useDragSort from '@/app/common/hook/useDragSort';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { Row } from '@/app/common/style/CommonLayout.style';
import { AddButton, AddRow, DragHandle, DragRowBox, Panel } from '@/app/common/style/CommonList.style';
import { BoldText } from '@/app/common/style/CommonText.style';
import { showConfirmAlert } from '@/app/common/utils/AlertUtils';
import useReadPostTabList from '@/app/community/service/useReadPostTabList';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';

/** 열린 추가, 수정 창. 닫혀 있으면 null */
interface DialogState {
  /** 추가인지 이름 수정인지 */
  mode: 'insert' | 'edit';

  /** 이름을 고칠 탭. 추가면 null */
  target: AdminPostTab | null;
}

/** 탭 삭제 확인창 글자 */
const DELETE_TAB_ALERT = {
  title: (name: string) => `'${name}' 탭을 삭제할까요?`,
  text: '이 탭의 글은 일반 탭으로 옮겨져요. 삭제하면 다시 되돌릴 수 없어요.',
  confirmText: '삭제',
};

/**
 * 관리자 커뮤니티 관리의 탭 목록. 고정 탭(공지, 일반, 템플릿 신청)을 맨 위에 잠긴 줄로 두고, 그 아래 관리자가 만든 탭을 순서대로 보여 준다.
 * 관리자 탭은 손잡이를 끌어 순서를 바꾼 뒤 "순서 저장"으로 한꺼번에 저장하고, 이름 수정과 추가는 창(AdminPostTabDialog), 삭제는 확인창으로 한다.
 * 고정 탭은 사용자 쪽 탭 전체(GET /api/post-tab)에서 code 가 있는 탭을 그대로 그린다.
 */
const AdminPostTabPanel = () => {
  const showResult = useUiStore((state) => state.showResult);
  const [dialog, setDialog] = useState<DialogState | null>(null);

  const { postTabList } = useReadPostTabList();
  const { adminPostTabList, adminPostTabListLoading, fetchReadAdminPostTabList } = useReadAdminPostTabList();
  const { createAdminPostTabLoading, fetchCreateAdminPostTab } = useCreateAdminPostTab();
  const { updateAdminPostTabLoading, fetchUpdateAdminPostTab } = useUpdateAdminPostTab();
  const { updateAdminPostTabOrderLoading, fetchUpdateAdminPostTabOrder } = useUpdateAdminPostTabOrder();
  const { deleteAdminPostTabLoading, fetchDeleteAdminPostTab } = useDeleteAdminPostTab();

  /* 고정 탭은 code 가 있는 탭이다(사용자 쪽 탭 줄과 같은 보관 값이라 다시 읽지 않는다) */
  const tabOk = postTabList !== undefined && postTabList.code === API_CODE.OK;
  const tabList = tabOk && postTabList.data !== null ? postTabList.data : [];
  const fixedTabs = tabList.filter((postTab) => postTab.code !== undefined);

  const adminOk = adminPostTabList !== undefined && adminPostTabList.code === API_CODE.OK;
  const adminTabs = adminOk && adminPostTabList.data !== null ? adminPostTabList.data : [];
  const noAdminTabs = adminOk && adminTabs.length === 0;
  const { sortedItems, changed, dragRowProps, resetOrder } = useDragSort(adminTabs, (tab) => tab.postTabId);

  const saving = createAdminPostTabLoading || updateAdminPostTabLoading;
  const loading = adminPostTabListLoading || updateAdminPostTabOrderLoading || deleteAdminPostTabLoading;

  const handleSaveOrder = async () => {
    const postTabIds = sortedItems.map((tab) => tab.postTabId);
    const res = await fetchUpdateAdminPostTabOrder(postTabIds);
    showResult(res);

    if (res.code === API_CODE.OK) {
      resetOrder();
    }
  };

  const handleDelete = async (tab: AdminPostTab) => {
    const confirmed = await showConfirmAlert({
      title: DELETE_TAB_ALERT.title(tab.name),
      text: DELETE_TAB_ALERT.text,
      confirmText: DELETE_TAB_ALERT.confirmText,
      danger: true,
      focusCancel: true,
    });

    if (!confirmed) {
      return;
    }

    const res = await fetchDeleteAdminPostTab(tab.postTabId);
    showResult(res);
  };

  /* 창의 이름을 받아 추가나 수정을 부르고, 성공하면 창을 닫는다 */
  const handleSubmitDialog = async (name: string) => {
    if (dialog === null) {
      return;
    }

    let res: ApiResponse<AdminPostTab | null>;

    if (dialog.target === null) {
      res = await fetchCreateAdminPostTab(name);
    } else {
      res = await fetchUpdateAdminPostTab(dialog.target.postTabId, name);
    }

    showResult(res);

    if (res.code === API_CODE.OK) {
      setDialog(null);
    }
  };

  if (adminPostTabList !== undefined && adminPostTabList.code !== API_CODE.OK) {
    return <ErrorView message={adminPostTabList.message} onRetry={fetchReadAdminPostTabList} />;
  }

  return (
    <>
      <Panel>
        <PanelTop>
          <PanelHeader>
            <Typography variant="h6">탭 목록</Typography>
            <TonalButton disabled={!changed} onClick={handleSaveOrder}>
              순서 저장
            </TonalButton>
          </PanelHeader>
        </PanelTop>
        <Box>
          {fixedTabs.map((postTab) => (
            <CategoryRowBox key={postTab.postTabId}>
              <Row>
                <LockOutlinedIcon fontSize="small" color="disabled" />
                <Typography color="textSecondary">{postTab.name}</Typography>
              </Row>
              <Chip label="고정 탭" size="small" variant="outlined" />
            </CategoryRowBox>
          ))}
          {sortedItems.map((tab) => (
            <DragRowBox key={tab.postTabId} {...dragRowProps(tab.postTabId)}>
              <Row>
                <DragHandle fontSize="small" />
                <BoldText>{tab.name}</BoldText>
              </Row>
              <Row>
                <Tooltip title="이름 수정">
                  <IconButton size="small" aria-label="이름 수정" onClick={() => setDialog({ mode: 'edit', target: tab })}>
                    <EditOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="삭제">
                  <IconButton size="small" color="error" aria-label="삭제" onClick={() => handleDelete(tab)}>
                    <DeleteOutlinedIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Row>
            </DragRowBox>
          ))}
          {noAdminTabs && (
            <CategoryRowBox>
              <Typography color="textSecondary">아직 만든 탭이 없어요.</Typography>
            </CategoryRowBox>
          )}
        </Box>
        <AddRow>
          <AddButton variant="outlined" size="small" startIcon={<AddOutlinedIcon />} onClick={() => setDialog({ mode: 'insert', target: null })}>
            탭 추가
          </AddButton>
        </AddRow>
      </Panel>

      {dialog !== null && (
        <AdminPostTabDialog mode={dialog.mode} target={dialog.target} loading={saving} onSubmit={handleSubmitDialog} onClose={() => setDialog(null)} />
      )}

      <LoadingOverlay open={loading} />
    </>
  );
};

export default AdminPostTabPanel;
