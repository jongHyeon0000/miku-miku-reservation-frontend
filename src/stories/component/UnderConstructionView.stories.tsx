import type { Meta, StoryObj } from '@storybook/react-vite'
import UnderConstructionView from '@/app/common/component/UnderConstructionView'

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 개발중 화면을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta<typeof UnderConstructionView> = {
  title: '공통 컴포넌트/개발중 화면 [UnderConstructionView.tsx]',
  component: UnderConstructionView,
}

export default meta

type Story = StoryObj<typeof UnderConstructionView>

/** 통계 화면(src/app/stats/page/StatsPage.tsx) 본문 전체 */
export const StatsBody: Story = {
  name: '통계 > 본문 > 화면 전체',
}

/** 소개 화면의 분류, 등록, 검색, 상태 전이, 알림 장면(src/app/welcome-intro/component/WelcomeIntro*Scene.tsx) 전체. 장면 개편 전까지 쓴다 */
export const WelcomeIntroScene: Story = {
  name: '소개 > 2~6번 장면 > 화면 전체',
}

/** 관리자 로그인 화면(src/app/admin/page/AdminLoginPage.tsx) 본문 전체 */
export const AdminLoginBody: Story = {
  name: '관리자 로그인 > 본문 > 화면 전체',
}

/** 회원 관리 화면(src/app/admin/page/AdminMemberPage.tsx) 본문 전체 */
export const AdminMemberBody: Story = {
  name: '회원 관리 > 본문 > 화면 전체',
}

/** 커뮤니티 관리 화면(src/app/admin/page/AdminPostListPage.tsx) 본문 전체 */
export const AdminPostListBody: Story = {
  name: '커뮤니티 관리 > 본문 > 화면 전체',
}

/** 템플릿 관리 화면(src/app/admin/page/AdminTemplatePage.tsx) 본문 전체 */
export const AdminTemplateBody: Story = {
  name: '템플릿 관리 > 본문 > 화면 전체',
}
