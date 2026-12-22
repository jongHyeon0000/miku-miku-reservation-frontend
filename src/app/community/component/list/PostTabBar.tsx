import type { SyntheticEvent } from 'react';
import { Tab } from '@mui/material';
import { UnderlineTabs } from '@/app/common/style/CommonTabs.style';
import useReadPostTabList from '@/app/community/service/useReadPostTabList';
import { API_CODE } from '@/config/axios/constant/apiCode';

interface PostTabBarProps {
  /** 지금 보고 있는 탭 id. 전체면 null */
  postTabId: number | null;

  /** 탭을 눌렀을 때 (전체면 null) */
  onChange: (postTabId: number | null) => void;
}

/** 전체 탭의 값. 탭 id 는 1부터라 겹치지 않는다 */
const ALL_TAB_VALUE = 0;

/**
 * 커뮤니티 목록의 탭 줄 (제목 줄 아래). 맨 앞에 전체 탭이 있고, 나머지는 서버가 준 순서(고정 탭 뒤에 관리자가 정한 순서) 그대로다.
 * 탭 목록을 읽기 전이나 읽지 못하면 전체 탭만 보인다.
 */
const PostTabBar = ({ postTabId, onChange }: PostTabBarProps) => {
  const { postTabList } = useReadPostTabList();

  const isOk = postTabList !== undefined && postTabList.code === API_CODE.OK;
  const tabList = isOk && postTabList.data !== null ? postTabList.data : [];

  /* 주소의 탭이 목록에 없으면(지워진 탭 등) 아직 고른 탭이 없는 것처럼 둔다 */
  const matched = tabList.some((postTab) => postTab.postTabId === postTabId);
  const selectedValue = postTabId !== null && matched ? postTabId : ALL_TAB_VALUE;

  const handleTabChange = (_event: SyntheticEvent, value: number) => {
    if (value === ALL_TAB_VALUE) {
      onChange(null);
      return;
    }

    onChange(value);
  };

  return (
    <UnderlineTabs value={selectedValue} onChange={handleTabChange}>
      <Tab value={ALL_TAB_VALUE} label="전체" />
      {tabList.map((postTab) => (
        <Tab key={postTab.postTabId} value={postTab.postTabId} label={postTab.name} />
      ))}
    </UnderlineTabs>
  );
};

export default PostTabBar;
