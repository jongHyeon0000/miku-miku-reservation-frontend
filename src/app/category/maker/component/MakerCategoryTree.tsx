import { List, Typography } from '@mui/material';
import { PROTECTED_CATEGORY_NAME, type CategoryLevel } from '@/app/category/common/constant/categoryAxes';
import CategoryChildPanel from '@/app/category/common/component/CategoryChildPanel';
import MakerChildRow from '@/app/category/maker/component/MakerChildRow';
import MakerGroupItem from '@/app/category/maker/component/MakerGroupItem';
import type { MakerGroup } from '@/app/category/maker/interface/MakerGroup';
import type { MakerItem } from '@/app/category/maker/interface/MakerItem';
import useDeleteMakerList from '@/app/category/maker/service/useDeleteMakerList';
import { PanelHeader, PanelTop, TreeLayout } from '@/app/category/common/style/CategoryPanel.style';
import { Panel } from '@/app/common/style/CommonList.style';
import { TonalDangerButton } from '@/app/common/style/CommonButton.style';

interface MakerCategoryTreeProps {
  /** 상위 목록 (하위 포함) */
  groups: MakerGroup[];

  /** 오른쪽에 하위를 펼칠 상위 id. 없으면 첫 번째 상위 */
  selectedGroupId: number | null;

  /** 고른 상위의 이번 페이지 하위 항목 */
  childItems: MakerItem[];

  /** 지금 보는 하위 목록 페이지 (1부터) */
  page: number;

  /** 하위 목록의 전체 페이지 수 */
  totalPages: number;

  /** 왼쪽 목록에서 상위를 골랐을 때 */
  onSelectGroup: (groupId: number) => void;

  /** 페이지 번호를 눌렀을 때 */
  onChangePage: (page: number) => void;

  /** 삭제 버튼을 눌렀을 때 */
  onDelete: (level: CategoryLevel, target: MakerItem) => void;
}

/**
 * 제조사 분류 목록. 왼쪽에 상위 목록, 오른쪽에 고른 상위의 하위 목록(CategoryChildPanel)을 둔다.
 */
const MakerCategoryTree = ({
  groups,
  selectedGroupId,
  childItems,
  page,
  totalPages,
  onSelectGroup,
  onChangePage,
  onDelete,
}: MakerCategoryTreeProps) => {
  const { deleteMakerListLoading, fetchDeleteMakerList } = useDeleteMakerList();

  const selectedGroup = groups.find((group) => group.id === selectedGroupId) ?? groups[0];
  const isGroupProtected = selectedGroup.name === PROTECTED_CATEGORY_NAME;

  return (
    <TreeLayout>
      <Panel>
        <PanelTop>
          <PanelHeader>
            <Typography variant="h6">그룹</Typography>
          </PanelHeader>
        </PanelTop>
        <List disablePadding>
          {groups.map((group) => (
            <MakerGroupItem
              key={group.id}
              group={group}
              selected={group.id === selectedGroup.id}
              onSelect={() => onSelectGroup(group.id)}
            />
          ))}
        </List>
      </Panel>

      {/* 상위나 쪽이 바뀌면 key 가 달라져 패널이 새로 그려지고 선택 모드가 끝난다 */}
      <CategoryChildPanel
        key={`${selectedGroup.id}-${page}`}
        title={selectedGroup.name}
        description={selectedGroup.description}
        renderHeaderActions={(selectMode) =>
          !isGroupProtected &&
          !selectMode && (
            <TonalDangerButton size="small" onClick={() => onDelete('group', selectedGroup)}>
              그룹 삭제
            </TonalDangerButton>
          )
        }
        locked={isGroupProtected}
        childItems={childItems}
        page={page}
        totalPages={totalPages}
        renderRow={(child, select) => (
          <MakerChildRow item={child} onDelete={() => onDelete('child', child)} {...select} />
        )}
        deleteListLoading={deleteMakerListLoading}
        fetchDeleteList={fetchDeleteMakerList}
        onChangePage={onChangePage}
      />
    </TreeLayout>
  );
};

export default MakerCategoryTree;
