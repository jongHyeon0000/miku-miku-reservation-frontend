import { useState, type MouseEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AppBar, Button, IconButton, Tab, Toolbar, Typography } from '@mui/material';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import useAuth from '@/app/auth/service/useAuth';
import CommonProfilePopover from '@/app/common/component/CommonProfilePopover';
import mainIcon from '@/assets/common/main-icon.png';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { Row } from '@/app/common/style/CommonLayout.style';
import { ThumbAvatar } from '@/app/common/style/CommonMedia.style';
import { HoverTabs } from '@/app/common/style/CommonTabs.style';
import { imageUrl } from '@/app/common/utils/CommonUtils';
import NotificationBell from '@/app/notification/component/NotificationBell';
import type { RouteType } from '@/config/route/RoutesConfig';
import { useUiStore } from '@/store/uiStore';
import { styled } from '@mui/material/styles';

/** 화면에 보이는 앱 이름. index.html 의 <title> 은 코드가 아니라서 같은 글자를 따로 적는다 */
const APP_NAME = '미쿠미쿠예약시스템';

interface CommonGnbProps {
  /** 로고를 누르면 가는 주소 */
  homePath: string;

  /** 메뉴 탭으로 보여 줄 라우트 */
  routes: readonly RouteType[];

  /** 알림 종 왼쪽에 회색 글자로 보이는 모드 이름 (예: 관리자 모드) */
  modeText?: string;

  /** 라우트 탭들 뒤에 붙는 탭 목록 (예: 판매처 이동, 관리자 이동). Tabs 는 Fragment 안의 탭을 알아보지 못해서 배열로 받는다 */
  extraTabs?: ReactNode[];

  /** 메뉴 줄 아래로 펼쳐지는 패널 (예: 판매처 이동 패널) */
  panel?: ReactNode;

  /** 로그인하지 않았을 때 오른쪽 끝에 보이는 버튼 (예: 로그인) */
  guestAction?: ReactNode;
}

/**
 * 상단 고정 메뉴바의 공통 틀 (UserGnb, AdminGnb 가 쓴다)
 * 로고, 메뉴 탭 줄, 알림 종, 프로필 사진과 팝오버(내 프로필 보기, 로그아웃)를 그리고, 메뉴와 덧붙는 칸은 쓰는 쪽이 넘긴다.
 */
const CommonGnb = ({ homePath, routes, modeText, extraTabs, panel, guestAction }: CommonGnbProps) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const showSnackbar = useUiStore((state) => state.showSnackbar);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  /* 현재 주소가 속한 메뉴 탭 (상품 상세 같은 하위 주소도 '상품' 탭으로 본다) */
  const activeRoute = routes.find((route) => pathname === route.path || pathname.startsWith(`${route.path}/`));

  const handleOpenMenu = (event: MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleCloseMenu = () => setAnchorEl(null);

  const handleMyPage = () => {
    handleCloseMenu();
    navigate('/my-page');
  };

  const handleLogout = () => {
    handleCloseMenu();
    logout();
    navigate('/intro', { replace: true });
    showSnackbar('로그아웃되었습니다.', 'success');
  };

  return (
    <GnbBar position="sticky" elevation={0}>
      <Toolbar>
        <Brand variant="h6" component={Link} to={homePath}>
          <BrandIcon src={mainIcon} alt="" />
          {APP_NAME}
        </Brand>

        {isAuthenticated ? (
          <>
            <NavTabs value={activeRoute?.path ?? false}>
              {routes.map((route) => (
                <Tab key={route.path} value={route.path} label={route.nameKr} component={Link} to={route.path} />
              ))}
              {extraTabs}
            </NavTabs>

            {modeText && (
              <ModeText variant="body2">
                {modeText}
              </ModeText>
            )}
            <NotificationBell />
            <IconButton aria-label="프로필 메뉴" onClick={handleOpenMenu}>
              {user!.thumbnailUrl ? (
                <ThumbAvatar size="sm" src={imageUrl(user!.thumbnailUrl)} />
              ) : (
                <AccountCircleOutlinedIcon />
              )}
            </IconButton>
            <CommonProfilePopover
              anchorEl={anchorEl}
              align="right"
              onClose={handleCloseMenu}
              profile={user!}
              actions={
                <Row>
                  <TonalButton fullWidth onClick={handleMyPage}>
                    내 프로필 보기
                  </TonalButton>
                  <Button variant="outlined" color="inherit" fullWidth onClick={handleLogout}>
                    로그아웃
                  </Button>
                </Row>
              }
            />
          </>
        ) : (
          <>
            <Spacer />
            {guestAction}
          </>
        )}
      </Toolbar>
      {isAuthenticated && panel}
    </GnbBar>
  );
};

export default CommonGnb;

/** ───────── styles ───────── */

const GnbBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  borderBottom: `1px solid ${theme.palette.divider}`,
}));

const Brand = styled(Typography)(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  color: theme.palette.primary.main,
  textDecoration: 'none',
})) as typeof Typography;

/** 글자 높이에 가깝게 rem 으로 정한다 */
const BrandIcon = styled('img')(({ theme }) => ({
  height: '2rem',
  borderRadius: theme.shape.borderRadius,
}));

const Spacer = styled('div')({ flexGrow: 1 });

/** 알림 종 왼쪽 모드 이름. 종 버튼 안쪽 여백에 기본 간격을 더해 살짝 띄운다 */
const ModeText = styled(Typography)(({ theme }) => ({
  marginRight: theme.spacing(1),
  color: theme.palette.text.secondary,
}));

/** 상단 메뉴 탭 줄. 남는 폭을 차지하고 로고와 간격을 둔다 */
const NavTabs = styled(HoverTabs)(({ theme }) => ({
  flexGrow: 1,
  marginLeft: theme.spacing(3),
}));
