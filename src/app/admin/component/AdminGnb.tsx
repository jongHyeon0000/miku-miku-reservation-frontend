import { Link } from 'react-router-dom';
import { Tab } from '@mui/material';
import CommonGnb from '@/app/common/component/CommonGnb';
import { APP_ROUTES } from '@/config/route/RoutesConfig';

/**
* 관리자 상단 메뉴에 나올 라우트 (APP_ROUTES 에서 type 이 admin-gnb 인 것)
* */
const ADMIN_GNB_ROUTES = APP_ROUTES.filter((route) => route.type === 'admin-gnb');

/**
 * 관리자 메뉴 화면의 상단 고정 메뉴바 (사용자 화면은 UserGnb)
 * 알림 종 왼쪽에 회색 글자로 관리자 모드가 보이고, 메뉴는 회원 관리, 커뮤니티 관리, 템플릿 관리, 사용자 이동(사용자 화면으로)이다.
 */
const AdminGnb = () => {
  return (
    <CommonGnb
      homePath="/admin"
      routes={ADMIN_GNB_ROUTES}
      extraTabs={[<Tab key="user" value="/" label="사용자 이동" component={Link} to="/" />]}
      modeText="관리자 모드"
    />
  );
};

export default AdminGnb;
