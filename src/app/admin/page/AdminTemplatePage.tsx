import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Typography } from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import AdminTemplateEditDialog from '@/app/admin/component/AdminTemplateEditDialog';
import AdminTemplateGroupRow from '@/app/admin/component/AdminTemplateGroupRow';
import AdminTemplateProgressDialog from '@/app/admin/component/AdminTemplateProgressDialog';
import { TEMPLATE_COLLECT_BUSY_MESSAGE, TEMPLATE_COLLECT_START_MESSAGES } from '@/app/admin/constant/templateCollect';
import useTemplateCollectClock from '@/app/admin/hook/useTemplateCollectClock';
import type { AdminTemplateEditTarget } from '@/app/admin/interface/AdminTemplateEditTarget';
import type { AdminTemplateGroup } from '@/app/admin/interface/AdminTemplateGroup';
import useCreateAdminTemplateCollect from '@/app/admin/service/useCreateAdminTemplateCollect';
import useReadAdminTemplateList from '@/app/admin/service/useReadAdminTemplateList';
import { isCollectStalled, requestTemplateCollect } from '@/app/admin/utils/TemplateCollectUtils';
import CategoryAxisTabs from '@/app/category/common/component/CategoryAxisTabs';
import { CATEGORY_AXIS_NAMES, type CategoryAxisKey } from '@/app/category/common/constant/categoryAxes';
import { AXIS_TEMPLATE_TYPES } from '@/app/category/template/constant/templateType';
import ErrorView from '@/app/common/component/ErrorView';
import LoadingOverlay from '@/app/common/component/loading/LoadingOverlay';
import { ColumnStack } from '@/app/common/style/CommonLayout.style';
import { CompactRowBox, Panel, PanelHeader, PanelTop } from '@/app/common/style/CommonList.style';
import { PageContainer, PageHeader, PageTitle } from '@/app/common/style/CommonPage.style';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';

/**
 * 템플릿 관리 화면 (/admin/templates). 종류 탭과 템플릿 목록. 모든 줄 같은 자리에 상태 버튼(사진 받는 중, 검토 대기, 다시 받기)을 둔다.
 * 템플릿 줄을 누르면 아래로 항목이 펼쳐지고(AdminTemplateGroupRow), 연필은 템플릿·항목 수정 창이다.
 * 사진 받는 중(진행 멈춤 포함)과 받기 실패를 누르면 진행 창, 검토 대기를 누르면 검토 화면, 완료(다시 받기)를 누르면 저장된 나무위키 주소로 받기 작업을 만들고 확장 프로그램에 받기 시작을 보낸다.
 * 진행 멈춤은 1초마다 다시 판단하고, 진행 창에서 [다시 시도]를 누르면 그 템플릿은 누른 시각부터 다시 잰다.
 */
const AdminTemplatePage = () => {
  const navigate = useNavigate();
  const showSnackbar = useUiStore((state) => state.showSnackbar);
  const showResult = useUiStore((state) => state.showResult);
  const [axis, setAxis] = useState<CategoryAxisKey>('character');
  const [progressTarget, setProgressTarget] = useState<AdminTemplateGroup | null>(null);
  const [openIds, setOpenIds] = useState<number[]>([]);
  const [editTarget, setEditTarget] = useState<AdminTemplateEditTarget | null>(null);
  const [retriedAts, setRetriedAts] = useState<Record<number, number>>({});
  const { adminTemplateList, adminTemplateListLoading, fetchReadAdminTemplateList } = useReadAdminTemplateList(axis);
  const { createAdminTemplateCollectLoading, fetchCreateAdminTemplateCollect } = useCreateAdminTemplateCollect();
  const groups = adminTemplateList?.data ?? [];
  const now = useTemplateCollectClock(groups.some((group) => group.status === 'COLLECTING'));

  /* 종류를 바꾸면 펼친 줄은 접는다 (줄 번호는 종류마다 따로다) */
  const handleAxisChange = (value: CategoryAxisKey) => {
    setAxis(value);
    setOpenIds([]);
  };

  /* 템플릿 줄을 누르면 항목을 펼치고 접는다 */
  const handleToggle = (groupId: number) => {
    if (openIds.includes(groupId)) {
      setOpenIds(openIds.filter((openId) => openId !== groupId));
      return;
    }

    setOpenIds([...openIds, groupId]);
  };

  /* 다시 받기: 저장된 나무위키 주소로 받기 작업을 만들고 확장 프로그램에 받기 시작을 보낸다 */
  const handleRestart = async (group: AdminTemplateGroup) => {
    const res = await fetchCreateAdminTemplateCollect({ templateType: AXIS_TEMPLATE_TYPES[axis], scope: 'ITEMS', groupIds: [group.id] });

    if (res.code === API_CODE.TEMPLATE_COLLECT_BUSY) {
      showSnackbar(TEMPLATE_COLLECT_BUSY_MESSAGE, 'warning');
      return;
    }

    if (res.code !== API_CODE.OK || res.data === null) {
      showResult(res);
      return;
    }

    const result = await requestTemplateCollect(res.data.map((job) => job.collectJobId));
    const { message, severity } = TEMPLATE_COLLECT_START_MESSAGES[result];

    showSnackbar(message, severity);
  };

  /* 상태 버튼을 누르면 (완료는 다시 받기) */
  const handleStatusClick = (group: AdminTemplateGroup) => {
    if (group.status === 'DONE') {
      handleRestart(group);
      return;
    }

    /* 받는 중, 검토 대기는 받기 작업이 있어야 열 수 있다 */
    if (group.collectJobId === undefined) {
      return;
    }

    if (group.status === 'COLLECTING' || group.status === 'FAILED') {
      setProgressTarget(group);
      return;
    }

    navigate(`/admin/templates/review/${group.collectJobId}`);
  };

  if (adminTemplateList !== undefined && adminTemplateList.code !== API_CODE.OK) {
    return <ErrorView message={adminTemplateList.message} onRetry={fetchReadAdminTemplateList} />;
  }

  const showEmpty = adminTemplateList !== undefined && groups.length === 0;

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle variant="h4" component="h1">
          템플릿 관리
        </PageTitle>
        <Button variant="contained" startIcon={<AddOutlinedIcon />} onClick={() => navigate('/admin/templates/import')}>
          템플릿 넣기
        </Button>
      </PageHeader>

      <ColumnStack space="xl">
        <CategoryAxisTabs axis={axis} onChange={handleAxisChange} />

        <Panel>
          <PanelTop>
            <PanelHeader>
              <Typography variant="h6">{CATEGORY_AXIS_NAMES[axis]}</Typography>
            </PanelHeader>
          </PanelTop>
          {groups.map((group) => (
            <AdminTemplateGroupRow
              key={group.id}
              group={group}
              axis={axis}
              open={openIds.includes(group.id)}
              stalled={isCollectStalled(group.lastReceivedAt, retriedAts[group.id], now)}
              onToggle={() => handleToggle(group.id)}
              onStatusClick={() => handleStatusClick(group)}
              onEdit={setEditTarget}
            />
          ))}
          {showEmpty && (
            <CompactRowBox>
              <Typography color="textSecondary">아직 넣은 템플릿이 없어요.</Typography>
            </CompactRowBox>
          )}
        </Panel>
      </ColumnStack>

      {editTarget && <AdminTemplateEditDialog target={editTarget} axis={axis} onClose={() => setEditTarget(null)} />}
      {progressTarget && (
        <AdminTemplateProgressDialog
          group={progressTarget}
          retriedAt={retriedAts[progressTarget.id]}
          onRetry={() => setRetriedAts({ ...retriedAts, [progressTarget.id]: Date.now() })}
          onClose={() => setProgressTarget(null)}
        />
      )}

      <LoadingOverlay open={adminTemplateListLoading || createAdminTemplateCollectLoading} />
    </PageContainer>
  );
};

export default AdminTemplatePage;
