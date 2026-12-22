import { useState, type MouseEvent } from 'react';
import { Typography } from '@mui/material';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { TEMPLATE_COLLECT_PHASE_LABELS, TEMPLATE_STATUS_LABELS } from '@/app/admin/constant/templateCollect';
import type { AdminTemplateEditTarget } from '@/app/admin/interface/AdminTemplateEditTarget';
import type { AdminTemplateGroup } from '@/app/admin/interface/AdminTemplateGroup';
import type { AdminTemplateItem } from '@/app/admin/interface/AdminTemplateItem';
import useReadAdminTemplateItemPage from '@/app/admin/service/useReadAdminTemplateItemPage';
import CategoryRow from '@/app/category/common/component/CategoryRow';
import { CATEGORY_AXIS_NAMES, type CategoryAxisKey } from '@/app/category/common/constant/categoryAxes';
import { RowMetaText } from '@/app/category/common/style/CategoryRow.style';
import PageNumbers from '@/app/common/component/PageNumbers';
import { MutedIconButton, TonalButton, TonalDangerButton } from '@/app/common/style/CommonButton.style';
import { Row } from '@/app/common/style/CommonLayout.style';
import { CompactRowBox, NestedRowGroup, PagerRow } from '@/app/common/style/CommonList.style';

interface AdminTemplateGroupRowProps {
  /** 템플릿 */
  group: AdminTemplateGroup;

  /** 분류 축 (항목 조회 경로, 수정 창 정보 줄) */
  axis: CategoryAxisKey;

  /** 아래로 펼쳤는지 */
  open: boolean;

  /** 받는 중인데 1분 넘게 새로 받은 것이 없는지 (상태 버튼이 진행 멈춤) */
  stalled: boolean;

  /** 줄을 눌렀을 때 (펼치고 접기) */
  onToggle: () => void;

  /** 상태 버튼을 눌렀을 때 */
  onStatusClick: () => void;

  /** 연필을 눌렀을 때 (템플릿이나 항목 수정 창) */
  onEdit: (target: AdminTemplateEditTarget) => void;
}

/** 상태 버튼 글자 (받는 중이면 진행 멈춤이나 단계 글자에 받은 개수를 붙인다. 문서 단계는 받은 문서 수) */
const toStatusLabel = (group: AdminTemplateGroup, stalled: boolean) => {
  const label = TEMPLATE_STATUS_LABELS[group.status];

  if (group.status !== 'COLLECTING') {
    return label;
  }

  if (group.received === undefined || group.total === undefined) {
    return label;
  }

  if (stalled) {
    return `진행 멈춤 ${group.received}/${group.total}`;
  }

  /* 사진 단계는 받은 항목 수 */
  if (group.phase === undefined || group.phase === 'IMAGE' || group.documentReceived === undefined) {
    return `${label} ${group.received}/${group.total}`;
  }

  return `${TEMPLATE_COLLECT_PHASE_LABELS[group.phase]} ${group.documentReceived}/${group.total}`;
};

/**
 * 템플릿 목록 한 줄과 펼친 항목. 줄을 누르면 강조되고 아래 어두운 칸(NestedRowGroup)에 항목 줄과 쪽 번호가 나온다.
 * 줄 오른쪽은 상태 버튼(받기 실패만 붉은 버튼)과 템플릿 연필, 항목 줄 오른쪽은 항목 연필이다. 버튼을 눌러도 줄이 펼쳐지지 않게 막는다.
 */
const AdminTemplateGroupRow = ({ group, axis, open, stalled, onToggle, onStatusClick, onEdit }: AdminTemplateGroupRowProps) => {
  const [page, setPage] = useState<number>(1);
  const { adminTemplateItemPage } = useReadAdminTemplateItemPage(axis, group.id, page, open);
  const itemPageData = adminTemplateItemPage?.data;
  const items = itemPageData ? itemPageData.items : [];
  const totalPages = itemPageData ? itemPageData.totalPages : 0;

  /* 줄 안 버튼은 줄 펼치기와 따로 동작한다 */
  const stopRow = (action: () => void) => (e: MouseEvent) => {
    e.stopPropagation();
    action();
  };

  const toGroupTarget = (): AdminTemplateEditTarget => {
    return {
      kind: '템플릿',
      groupId: group.id,
      itemId: null,
      name: group.name,
      thumbnailUrl: group.thumbnailUrl ?? null,
      infoRows: [
        { label: '종류', value: CATEGORY_AXIS_NAMES[axis] },
        { label: '항목', value: `${group.itemCount.toLocaleString()}개` },
      ],
    };
  };

  const toItemTarget = (item: AdminTemplateItem): AdminTemplateEditTarget => {
    return {
      kind: '항목',
      groupId: group.id,
      itemId: item.id,
      name: item.name,
      thumbnailUrl: item.thumbnailUrl ?? null,
      infoRows: [
        { label: '템플릿', value: group.name },
        { label: '종류', value: CATEGORY_AXIS_NAMES[axis] },
      ],
    };
  };

  return (
    <>
      <CategoryRow
        name={group.name}
        thumbnailUrl={group.thumbnailUrl}
        highlighted={open}
        onClick={onToggle}
        leading={open ? <ExpandLessIcon color="primary" /> : <ExpandMoreIcon color="action" />}
        meta={<RowMetaText variant="mono">{group.itemCount.toLocaleString()}개</RowMetaText>}
        actions={
          <Row>
            {group.status === 'FAILED' ? (
              <TonalDangerButton size="small" onClick={stopRow(onStatusClick)}>
                {toStatusLabel(group, stalled)}
              </TonalDangerButton>
            ) : (
              <TonalButton size="small" onClick={stopRow(onStatusClick)}>
                {toStatusLabel(group, stalled)}
              </TonalButton>
            )}
            <MutedIconButton size="small" aria-label="템플릿 수정" onClick={stopRow(() => onEdit(toGroupTarget()))}>
              <EditOutlinedIcon fontSize="small" />
            </MutedIconButton>
          </Row>
        }
      />
      {open && (
        <NestedRowGroup>
          {items.map((item) => (
            <CategoryRow
              key={item.id}
              nested
              name={item.name}
              thumbnailUrl={item.thumbnailUrl}
              actions={
                <MutedIconButton size="small" aria-label="항목 수정" onClick={() => onEdit(toItemTarget(item))}>
                  <EditOutlinedIcon fontSize="small" />
                </MutedIconButton>
              }
            />
          ))}
          {itemPageData && items.length === 0 && (
            <CompactRowBox>
              <Typography color="textSecondary">항목이 없어요.</Typography>
            </CompactRowBox>
          )}
          {totalPages > 1 && (
            <PagerRow>
              <PageNumbers page={page} totalPages={totalPages} onChange={setPage} />
            </PagerRow>
          )}
        </NestedRowGroup>
      )}
    </>
  );
};

export default AdminTemplateGroupRow;
