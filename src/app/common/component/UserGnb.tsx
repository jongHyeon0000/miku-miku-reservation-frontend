import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button, Tab } from '@mui/material';
import useAuth from '@/app/auth/service/useAuth';
import { PROTECTED_CATEGORY_NAME } from '@/app/category/common/constant/categoryAxes';
import type { ShopGroup } from '@/app/category/shop/interface/ShopGroup';
import useReadShopList from '@/app/category/shop/service/useReadShopList';
import CommonGnb from '@/app/common/component/CommonGnb';
import GnbShopPanel from '@/app/common/component/GnbShopPanel';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { APP_ROUTES } from '@/config/route/RoutesConfig';

/**
* 상단 메뉴에 나올 라우트 (APP_ROUTES 에서 type 이 gnb 인 것)
* */
const USER_GNB_ROUTES = APP_ROUTES.filter((route) => route.type === 'gnb');

/** 판매처 이동 탭은 이동하는 주소가 없어서 라우트 표에 없다. 라우트 탭들 뒤에 붙인다 */
/** 기본 분류 '기타'와, 빠진 뒤 하위가 하나도 없는 상위를 뺀 판매처 목록 */
const toVisibleShopGroups = (groups: ShopGroup[]): ShopGroup[] => {
  const namedGroups = groups.filter((group) => group.name !== PROTECTED_CATEGORY_NAME);
  const trimmedGroups = namedGroups.map((group) => ({
    ...group,
    children: group.children.filter((shop) => shop.name !== PROTECTED_CATEGORY_NAME),
  }));

  return trimmedGroups.filter((group) => group.children.length > 0);
};

/** 탭에서 패널로 마우스가 건너가는 사이에 닫히지 않도록 닫기를 미루는 시간(ms) */
const SHOP_CLOSE_DELAY = 150;

/**
 * 사용자 화면의 상단 고정 메뉴바 (관리자 화면은 AdminGnb)
 * 로그인하면 메뉴 탭, 판매처 이동 탭과 패널, 관리자 이동 탭(관리자만), 프로필 메뉴가, 하지 않았으면 로그인 버튼이 보인다.
 */
const UserGnb = () => {
  const { user, isAuthenticated } = useAuth();
  const { shopList } = useReadShopList(isAuthenticated);
  const [shopOpen, setShopOpen] = useState<boolean>(false);
  const shopCloseTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(shopCloseTimer.current), []);

  /* 기본 분류 '기타'와, 빠진 뒤 하위가 하나도 없는 상위는 패널에 보이지 않는다 */
  const shopGroups = shopList?.code === API_CODE.OK ? toVisibleShopGroups(shopList.data ?? []) : [];

  const handleShopEnter = () => {
    window.clearTimeout(shopCloseTimer.current);
    setShopOpen(true);
  };

  const handleShopLeave = () => {
    window.clearTimeout(shopCloseTimer.current);
    shopCloseTimer.current = window.setTimeout(() => setShopOpen(false), SHOP_CLOSE_DELAY);
  };

  const isAdmin = user?.role === 'ADMIN';

  /* 판매처 이동은 보여 줄 판매처가 있을 때만, 관리자 이동은 관리자일 때만 붙인다 */
  const extraTabs: ReactNode[] = [];

  if (shopGroups.length > 0) {
    extraTabs.push(
      <Tab
        key="shop"
        value="shop"
        label="판매처 이동"
        className={shopOpen ? 'shop-open' : undefined}
        onMouseEnter={handleShopEnter}
        onMouseLeave={handleShopLeave}
      />,
    );
  }

  if (isAdmin) {
    extraTabs.push(<Tab key="admin" value="/admin" label="관리자 이동" component={Link} to="/admin" />);
  }

  return (
    <CommonGnb
      homePath="/"
      routes={USER_GNB_ROUTES}
      extraTabs={extraTabs}
      panel={<GnbShopPanel groups={shopGroups} open={shopOpen} onMouseEnter={handleShopEnter} onMouseLeave={handleShopLeave} />}
      guestAction={
        <Button color="primary" component={Link} to="/login">
          로그인
        </Button>
      }
    />
  );
};

export default UserGnb;
