import type { Decorator, Meta, StoryObj } from '@storybook/react-vite'
import { Button, Tab } from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import CommonGnb from '@/app/common/component/CommonGnb'
import { notificationKeys } from '@/app/notification/constant/notificationQueryKeys'
import type { NotificationUnreadCountResponseData } from '@/app/notification/interface/NotificationUnreadCountResponseData'
import type { UserInfo } from '@/app/auth/interface/UserInfo'
import { API_CODE } from '@/config/axios/constant/apiCode'
import type { ApiResponse } from '@/config/axios/interface/ApiResponse'
import { APP_ROUTES } from '@/config/route/RoutesConfig'
import { useAuthStore } from '@/store/authStore'
import { setAccessToken } from '@/utils/cookieUtils'

/** 견본에 쓰는 가짜 사용자 (프로필 이미지 없음) */
const SAMPLE_USER: UserInfo = {
  userId: 1,
  loginId: 'sample',
  email: 'sample@example.com',
  name: '샘플 사용자',
  postCount: 0,
  commentCount: 0,
  createdAt: '2026-01-01T00:00:00',
  updatedAt: '2026-01-01T00:00:00',
  role: 'USER',
}

/** 견본에 쓰는 가짜 안 읽은 알림 수 (GET /api/notification/unread-count 응답과 같은 모양) */
const SAMPLE_UNREAD_COUNT_RESPONSE: ApiResponse<NotificationUnreadCountResponseData> = {
  code: API_CODE.OK,
  message: '',
  data: { unreadCount: 3 },
}

/**
 * 로그인 상태(쿠키 토큰 + user)와 안 읽은 알림 수 보관값을 미리 채워 둔 틀을 씌운다.
 * 서버가 없어서 다시 읽으면 값이 덮어써지므로, 보관값이 항상 새것으로 보이게 staleTime 을 끝없이 둔다.
 */
const withLoggedIn: Decorator = (Story) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } })

  setAccessToken('storybook-token')
  queryClient.setQueryData(notificationKeys.unreadCount(), SAMPLE_UNREAD_COUNT_RESPONSE)
  useAuthStore.setState({ user: SAMPLE_USER })

  return (
    <QueryClientProvider client={queryClient}>
      <Story />
    </QueryClientProvider>
  )
}

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 상단 메뉴 틀을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta<typeof CommonGnb> = {
  title: '공통 컴포넌트/상단 메뉴 틀 [CommonGnb.tsx]',
  component: CommonGnb,
  decorators: [withLoggedIn],
  argTypes: {
    routes: { control: false },
    extraTabs: { control: false },
    panel: { control: false },
    guestAction: { control: false },
  },
}

export default meta

type Story = StoryObj<typeof CommonGnb>

/** 사용자 상단 메뉴(common/component/UserGnb.tsx)가 쓰는 모양. 사용자 메뉴 탭과 로그인 버튼을 넘긴다(판매처 이동 탭과 패널, 관리자 이동 탭은 사용자 상단 메뉴 견본에서 본다) */
export const UserGnbFrame: Story = {
  name: '사용자 화면 > 맨 위 > 메뉴 틀',
  args: {
    homePath: '/',
    routes: APP_ROUTES.filter((route) => route.type === 'gnb'),
    guestAction: <Button color="primary">로그인</Button>,
  },
}

/** 관리자 상단 메뉴(admin/component/AdminGnb.tsx)가 쓰는 모양. 알림 종 왼쪽 회색 글자 관리자 모드와 관리자 메뉴 탭(회원 관리, 커뮤니티 관리, 템플릿 관리, 사용자 이동) */
export const AdminGnbFrame: Story = {
  name: '관리자 화면 > 맨 위 > 메뉴 틀',
  args: {
    homePath: '/admin',
    routes: APP_ROUTES.filter((route) => route.type === 'admin-gnb'),
    extraTabs: [<Tab key="user" value="/" label="사용자 이동" />],
    modeText: '관리자 모드',
  },
}
