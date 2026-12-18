import { Tab } from '@mui/material';
import AdminPostTabPanel from '@/app/admin/component/AdminPostTabPanel';
import { PageContainer, PageHeader, PageTitle } from '@/app/common/style/CommonPage.style';
import { UnderlineTabs } from '@/app/common/style/CommonTabs.style';

/**
 * 커뮤니티 관리 화면 (/admin/community). 제목 아래 탭 줄에 관리 메뉴를 두고(지금은 탭 관리 하나), 그 아래에 고른 메뉴의 화면을 그린다.
 * 탭 관리는 커뮤니티 탭의 추가, 이름 수정, 삭제, 순서 바꾸기를 한다.
 */
const AdminCommunityPage = () => {
  return (
    <PageContainer>
      <PageHeader>
        <PageTitle variant="h4" component="h1">
          커뮤니티 관리
        </PageTitle>
      </PageHeader>

      <UnderlineTabs value="post-tab">
        <Tab value="post-tab" label="탭 관리" />
      </UnderlineTabs>

      <AdminPostTabPanel />
    </PageContainer>
  );
};

export default AdminCommunityPage;
