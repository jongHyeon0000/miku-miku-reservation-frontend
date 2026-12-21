import { useState, type MouseEvent } from 'react';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { SAMPLE_ITEMS } from '@/app/admin/constant/adminTemplateSample';
import type { AdminTemplateEditTarget, AdminTemplateGroup, AdminTemplateItem } from '@/app/admin/interface/AdminTemplate';
import CategoryRow from '@/app/category/common/component/CategoryRow';
import { RowMetaText } from '@/app/category/common/style/CategoryRow.style';
import PageNumbers from '@/app/common/component/PageNumbers';
import { MutedIconButton, TonalButton } from '@/app/common/style/CommonButton.style';
import { Row } from '@/app/common/style/CommonLayout.style';
import { NestedRowGroup, PagerRow } from '@/app/common/style/CommonList.style';

interface AdminTemplateGroupRowProps {
  /** 템플릿 */
  group: AdminTemplateGroup;

  /** 종류 이름 (수정 창 정보 줄) */
  axisName: string;

  /** 아래로 펼쳤는지 */
  open: boolean;

  /** 줄을 눌렀을 때 (펼치고 접기) */
  onToggle: () => void;

  /** 상태 버튼을 눌렀을 때 */
  onStatusClick: () => void;

  /** 연필을 눌렀을 때 (템플릿이나 항목 수정 창) */
  onEdit: (target: AdminTemplateEditTarget) => void;
}

/** 펼친 칸 한 쪽에 보이는 항목 수 */
const ITEM_PAGE_SIZE = 7;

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

/**
 * 템플릿 목록 한 줄과 펼친 항목. 줄을 누르면 강조되고 아래 어두운 칸(NestedRowGroup)에 항목 줄과 쪽 번호가 나온다.
 * 줄 오른쪽은 상태 버튼과 템플릿 연필, 항목 줄 오른쪽은 항목 연필이다. 버튼을 눌러도 줄이 펼쳐지지 않게 막는다.
 */
const AdminTemplateGroupRow = ({ group, axisName, open, onToggle, onStatusClick, onEdit }: AdminTemplateGroupRowProps) => {
  const [page, setPage] = useState(1);
  const items = SAMPLE_ITEMS[group.name] ?? [];
  const totalPages = Math.max(Math.ceil(group.itemCount / ITEM_PAGE_SIZE), 1);

  /* 줄 안 버튼은 줄 펼치기와 따로 동작한다 */
  const stopRow = (action: () => void) => (e: MouseEvent) => {
    e.stopPropagation();
    action();
  };

  const toGroupTarget = (): AdminTemplateEditTarget => {
    return {
      kind: '템플릿',
      name: group.name,
      thumbnailUrl: group.thumbnailUrl,
      infoRows: [
        { label: '종류', value: axisName },
        { label: '항목', value: `${group.itemCount.toLocaleString()}개` },
      ],
    };
  };

  const toItemTarget = (item: AdminTemplateItem): AdminTemplateEditTarget => {
    return {
      kind: '항목',
      name: item.name,
      thumbnailUrl: item.thumbnailUrl,
      infoRows: [
        { label: '템플릿', value: group.name },
        { label: '종류', value: axisName },
      ],
    };
  };

  return (
    <>
      <CategoryRow
        name={group.name}
        thumbnailUrl={group.thumbnailUrl ?? undefined}
        highlighted={open}
        onClick={onToggle}
        leading={open ? <ExpandLessIcon color="primary" /> : <ExpandMoreIcon color="action" />}
        meta={<RowMetaText variant="mono">{group.itemCount.toLocaleString()}개</RowMetaText>}
        actions={
          <Row>
            <TonalButton size="small" onClick={stopRow(onStatusClick)}>
              {toStatusLabel(group)}
            </TonalButton>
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
              thumbnailUrl={item.thumbnailUrl ?? undefined}
              actions={
                <MutedIconButton size="small" aria-label="항목 수정" onClick={() => onEdit(toItemTarget(item))}>
                  <EditOutlinedIcon fontSize="small" />
                </MutedIconButton>
              }
            />
          ))}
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
