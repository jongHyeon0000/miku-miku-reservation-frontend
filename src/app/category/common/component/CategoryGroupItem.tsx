import { ListItemText, Typography } from '@mui/material';
import type { CategoryPanelItem } from '@/app/category/common/component/CategoryChildPanel';
import { GroupButton } from '@/app/category/common/style/CategoryRow.style';

/** 왼쪽 목록이 그릴 수 있는 상위의 최소 모양. 5개 축의 상위가 모두 이 필드를 가진다 */
export interface CategoryPanelGroup extends CategoryPanelItem {
  /** 하위 분류 목록 (없으면 빈 배열) */
  children: CategoryPanelItem[];
}

interface CategoryGroupItemProps {
  /** 상위 분류 (하위 포함) */
  group: CategoryPanelGroup;

  /** 지금 오른쪽에 하위가 펼쳐진 상위인지 */
  selected: boolean;

  /** 눌러서 선택했을 때 */
  onSelect: () => void;
}

/**
 * 분류 화면 왼쪽 상위 목록의 한 줄 (5개 축 공통). 이름과 하위 개수를 보여 주고, 누르면 오른쪽에 그 상위의 하위가 나온다.
 */
const CategoryGroupItem = ({ group, selected, onSelect }: CategoryGroupItemProps) => {
  return (
    <GroupButton selected={selected} onClick={onSelect}>
      <ListItemText primary={group.name} />
      <Typography variant="caption" color="text.secondary">
        {group.children.length}
      </Typography>
    </GroupButton>
  );
};

export default CategoryGroupItem;
