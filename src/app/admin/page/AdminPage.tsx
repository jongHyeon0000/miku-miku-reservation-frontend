import UnderConstructionView from '@/app/common/component/UnderConstructionView';
import { PageContainer } from '@/app/common/style/CommonPage.style';

/**
 * 관리자 화면 (/admin). 탭은 주소 없이 화면 상태로 바꿀 예정이라 서브 라우트가 없다. 아직 만드는 중이라 임시 간판만 보여 준다.
 */
const AdminPage = () => {
  return (
    <PageContainer>
      <UnderConstructionView />
    </PageContainer>
  );
};

export default AdminPage;
