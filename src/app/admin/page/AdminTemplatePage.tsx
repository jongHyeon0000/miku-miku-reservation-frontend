import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Typography } from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import AdminTemplateProgressDialog from '@/app/admin/component/AdminTemplateProgressDialog';
import { SAMPLE_GROUPS } from '@/app/admin/constant/adminTemplateSample';
import type { AdminTemplateGroup } from '@/app/admin/interface/AdminTemplate';
import CategoryAxisTabs from '@/app/category/common/component/CategoryAxisTabs';
import CategoryRow from '@/app/category/common/component/CategoryRow';
import { CATEGORY_AXIS_NAMES, type CategoryAxisKey } from '@/app/category/common/constant/categoryAxes';
import { RowMetaText } from '@/app/category/common/style/CategoryRow.style';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { ColumnStack } from '@/app/common/style/CommonLayout.style';
import { Panel, PanelHeader, PanelTop } from '@/app/common/style/CommonList.style';
import { PageContainer, PageHeader, PageTitle } from '@/app/common/style/CommonPage.style';
import { imageUrl } from '@/app/common/utils/CommonUtils';
import { useUiStore } from '@/store/uiStore';

/** 상태 버튼 글자 (받는 중이면 받은 개수를 붙이고, 완료면 다시 받기) */
const toStatusLabel = (group: AdminTemplateGroup) => {
  if (group.status === '사진 받는 중') {
    return `사진 받는 중 ${group.received}/${group.itemCount}`;
  }

  if (group.status === '완료') {
    return '다시 받기';
  }

  return group.status;
};

/** 시안: 다시 받기를 누른 템플릿을 받는 중으로 바꿔 그린다 */
const toRestarted = (group: AdminTemplateGroup): AdminTemplateGroup => {
  return { ...group, status: '사진 받는 중', received: 0 };
};

/**
 * 템플릿 관리 화면 (/admin/templates). 종류 탭과 템플릿 목록. 모든 줄 같은 자리에 상태 버튼(사진 받는 중, 검토 대기, 다시 받기)을 둔다.
 * 사진 받는 중을 누르면 진행 창, 검토 대기를 누르면 검토 화면, 완료(다시 받기)를 누르면 저장된 데이터로 바로 다시 받는다. 지금은 시안이라 하드코딩 데이터(adminTemplateSample)를 그린다.
 */
const AdminTemplatePage = () => {
  const navigate = useNavigate();
  const [axis, setAxis] = useState<CategoryAxisKey>('character');
  const showSnackbar = useUiStore((state) => state.showSnackbar);
  const [progressTarget, setProgressTarget] = useState<AdminTemplateGroup | null>(null);
  const [restartedNames, setRestartedNames] = useState<string[]>([]);
  const groups = SAMPLE_GROUPS[axis].map((group) => (restartedNames.includes(group.name) ? toRestarted(group) : group));

  /* 상태 버튼을 누르면 (완료는 저장된 데이터로 바로 다시 받는다) */
  const handleStatusClick = (group: AdminTemplateGroup) => {
    if (group.status === '완료') {
      setRestartedNames([...restartedNames, group.name]);
      showSnackbar('PC가 연결돼서 사진을 받기 시작했어요. 이 화면을 나가도 계속 받아요.');
    }

    if (group.status === '사진 받는 중') {
      setProgressTarget(group);
    }

    if (group.status === '검토 대기') {
      navigate('/admin/templates/review');
    }
  };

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
        <CategoryAxisTabs axis={axis} onChange={setAxis} />

        <Panel>
          <PanelTop>
            <PanelHeader>
              <Typography variant="h6">{CATEGORY_AXIS_NAMES[axis]}</Typography>
            </PanelHeader>
          </PanelTop>
          {groups.map((group) => (
            <CategoryRow
              key={group.name}
              name={group.name}
              thumbnailUrl={group.thumbnailUrl ? imageUrl(group.thumbnailUrl) : undefined}
              meta={<RowMetaText variant="mono">{group.itemCount.toLocaleString()}개</RowMetaText>}
              actions={
                <TonalButton size="small" onClick={() => handleStatusClick(group)}>
                  {toStatusLabel(group)}
                </TonalButton>
              }
            />
          ))}
        </Panel>
      </ColumnStack>

      {progressTarget && (
        <AdminTemplateProgressDialog templateName={progressTarget.name} total={progressTarget.itemCount} received={progressTarget.received} onClose={() => setProgressTarget(null)} />
      )}
    </PageContainer>
  );
};

export default AdminTemplatePage;
