import { List, Typography } from '@mui/material';
import type { CategoryPanelItem } from '@/app/category/common/component/CategoryChildPanel';
import CategoryChildPanel from '@/app/category/common/component/CategoryChildPanel';
import type { CategoryPanelGroup } from '@/app/category/common/component/CategoryGroupItem';
import CategoryGroupItem from '@/app/category/common/component/CategoryGroupItem';
import { PROTECTED_CATEGORY_NAME, type CategoryLevel } from '@/app/category/common/constant/categoryAxes';
import { PanelHeader, PanelTop, TreeLayout } from '@/app/category/common/style/CategoryPanel.style';
import { Panel } from '@/app/common/style/CommonList.style';
import { TonalDangerButton } from '@/app/common/style/CommonButton.style';
import type { ApiResponse } from '@/config/axios/interface/ApiResponse';

interface CategoryTreeProps {
  /** 상위 목록 (하위 포함) */
  groups: CategoryPanelGroup[];

  /** 오른쪽에 하위를 펼칠 상위 id. 없으면 첫 번째 상위 */
  selectedGroupId: number | null;

  /** 고른 상위의 이번 페이지 하위 항목 */
  childItems: CategoryPanelItem[];

  /** 지금 보는 하위 목록 페이지 (1부터) */
  page: number;

  /** 하위 목록의 전체 페이지 수 */
  totalPages: number;

  /** 일괄 삭제 요청 중인지 (축의 useDeleteXxxList 값) */
  deleteListLoading: boolean;

  /** 고른 하위를 한 번에 지우는 요청 (축의 useDeleteXxxList 값) */
  fetchDeleteList: (ids: number[]) => Promise<ApiResponse<null>>;

  /** 왼쪽 목록에서 상위를 골랐을 때 */
  onSelectGroup: (groupId: number) => void;

  /** 페이지 번호를 눌렀을 때 */
  onChangePage: (page: number) => void;

  /** 삭제 버튼을 눌렀을 때 */
  onDelete: (level: CategoryLevel, target: CategoryPanelItem) => void;
}

/**
 * 분류 화면 목록 (5개 축 공통). 왼쪽에 상위 목록, 오른쪽에 고른 상위의 하위 목록(CategoryChildPanel)을 둔다.
 * 조회와 삭제 요청은 축의 페이지(XxxCategoryContent)가 자기 훅으로 하고, 이 컴포넌트는 받은 값을 그리기만 한다.
 */
const CategoryTree = ({
  groups,
  selectedGroupId,
  childItems,
  page,
  totalPages,
  deleteListLoading,
  fetchDeleteList,
  onSelectGroup,
  onChangePage,
  onDelete,
}: CategoryTreeProps) => {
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
            <CategoryGroupItem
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
        deleteListLoading={deleteListLoading}
        fetchDeleteList={fetchDeleteList}
        onChangePage={onChangePage}
        onDeleteItem={(child) => onDelete('child', child)}
      />
    </TreeLayout>
  );
};

export default CategoryTree;
