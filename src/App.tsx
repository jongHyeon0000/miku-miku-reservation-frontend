import type { ReactNode } from 'react'
import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom'
import { Box } from '@mui/material'
import RequireAuth from '@/app/auth/RequireAuth'
import useInitAuth from '@/app/auth/service/useInitAuth'
import AdminGnb from '@/app/admin/component/AdminGnb'
import GlobalSnackbar from '@/app/common/component/GlobalSnackbar'
import LoadingOverlay from '@/app/common/component/loading/LoadingOverlay'
import UserGnb from '@/app/common/component/UserGnb'
import { APP_ROUTES } from '@/config/route/RoutesConfig'
import { useAuthStore } from '@/store/authStore'

/** 관리자 라우트 (/admin 과 관리자 메뉴). 지금은 로그인만 확인하고, 관리자 권한 확인은 백엔드 role 이 생긴 뒤에 붙인다 */
const ADMIN_ROUTES = APP_ROUTES.filter((route) => route.type === 'admin' || route.type === 'admin-gnb')

/** 사용자 화면 라우트 (관리자 라우트를 뺀 나머지) */
const USER_ROUTES = APP_ROUTES.filter((route) => !ADMIN_ROUTES.includes(route))

/**
 * 라우트 묶음의 틀. 위에 그 묶음의 상단 메뉴를 그리고 아래에 화면을 그린다
 */
const GnbLayout = ({ gnb }: { gnb: ReactNode }) => {
  return (
    <>
      {gnb}
      <Box component="main">
        <Outlet />
      </Box>
    </>
  )
}

const AppContent = () => {
  /* 쿠키 토큰으로 로그인 상태를 복원한다. 끝나기 전에는 화면을 그리지 않는다(로그인 화면이 잠깐 비치는 것을 막는다) */
  useInitAuth()
  const isInitialized = useAuthStore((state) => state.isInitialized)

  if (!isInitialized) {
    return <LoadingOverlay open />
  }

  return (
    <Routes>
      <Route element={<GnbLayout gnb={<UserGnb />} />}>
        {USER_ROUTES.filter((route) => !route.requireAuth).map((route) => (
          <Route key={route.path} path={route.path} element={route.element} />
        ))}
        <Route element={<RequireAuth />}>
          {USER_ROUTES.filter((route) => route.requireAuth).map((route) => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}
        </Route>
      </Route>

      <Route element={<GnbLayout gnb={<AdminGnb />} />}>
        <Route element={<RequireAuth />}>
          {ADMIN_ROUTES.map((route) => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}
        </Route>
      </Route>
    </Routes>
  )
}

const App = () => {
  return (
    <BrowserRouter>
      <AppContent />
      <GlobalSnackbar />
    </BrowserRouter>
  )
}

export default App
