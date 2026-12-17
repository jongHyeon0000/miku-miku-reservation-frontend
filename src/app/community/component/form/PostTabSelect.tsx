import { useRef } from 'react';
import { List, ListItemText, MenuItem, TextField } from '@mui/material';
import CommonFilterMenu from '@/app/common/component/CommonFilterMenu';
import useFilterMenu from '@/app/common/hook/useFilterMenu';
import { FilterColumn, FilterItem } from '@/app/common/style/CommonFilter.style';
import type { PostTab } from '@/app/community/interface/PostTab';

interface PostTabSelectProps {
  /** 보여 줄 탭 (toSelectablePostTabList 로 고른 것) */
  postTabList: PostTab[];

  /** 지금 고른 탭 id */
  value: number;

  /** 탭을 골랐을 때 */
  onChange: (postTabId: number) => void;

  /** 저장 요청 중이면 고칠 수 없다 */
  disabled: boolean;
}

/**
 * 글 쓰기, 수정의 탭 선택 (제목 칸 왼쪽). 칸은 제목 칸과 같은 입력칸 모양이고,
 * 펼친 목록은 MUI 기본 목록 대신 한 줄 목록 필터(CommonFlatFilter)와 같은 공통 목록 틀(CommonFilterMenu)과 필터 목록 모양이다.
 * 고를 탭이 하나뿐이면(옮길 수 없는 공지, 템플릿 신청 글 수정) 잠근다.
 */
const PostTabSelect = ({ postTabList, value, onChange, disabled }: PostTabSelectProps) => {
  const fieldRef = useRef<HTMLDivElement>(null);
  const menu = useFilterMenu();
  const locked = postTabList.length <= 1;

  /* 목록은 칸 전체(라벨 포함 입력칸) 아래에 칸과 같은 폭으로 띄운다 */
  const handleOpen = () => {
    if (fieldRef.current === null) {
      return;
    }

    menu.openMenu(fieldRef.current);
  };

  const handleTabSelect = (postTabId: number) => {
    onChange(postTabId);
    menu.closeMenu();
  };

  return (
    <>
      {/* MUI 기본 목록은 열지 않는다. 안의 MenuItem 은 칸에 고른 탭 이름을 보여 주는 데만 쓴다 */}
      <TextField
        ref={fieldRef}
        select
        label="탭"
        fullWidth
        value={value}
        disabled={disabled || locked}
        slotProps={{ select: { open: false, onOpen: handleOpen } }}
      >
        {postTabList.map((postTab) => (
          <MenuItem key={postTab.postTabId} value={postTab.postTabId}>
            {postTab.name}
          </MenuItem>
        ))}
      </TextField>

      <CommonFilterMenu menu={menu}>
        <FilterColumn>
          <List disablePadding>
            {postTabList.map((postTab) => (
              <FilterItem key={postTab.postTabId} selected={postTab.postTabId === value} onClick={() => handleTabSelect(postTab.postTabId)}>
                <ListItemText primary={postTab.name} />
              </FilterItem>
            ))}
          </List>
        </FilterColumn>
      </CommonFilterMenu>
    </>
  );
};

export default PostTabSelect;
