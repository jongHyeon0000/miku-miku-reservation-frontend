import ErrorView from '@/app/common/component/ErrorView';
import LoadingOverlay from '@/app/common/component/loading/LoadingOverlay';
import { PageContainer } from '@/app/common/style/CommonPage.style';
import BudgetIntroPage from '@/app/budget/page/BudgetIntroPage';
import BudgetStatusPage from '@/app/budget/page/BudgetStatusPage';
import useReadBudget from '@/app/budget/service/useReadBudget';
import { API_CODE } from '@/config/axios/constant/apiCode';

/**
 * 예산관리 화면 (/budget). 예산 현황 응답으로 보여 줄 화면을 고른다.
 * 꺼져 있으면 예산 소개(시작하기 또는 다시 켜기), 켜져 있으면 현황이다.
 */
const BudgetPage = () => {
  const { budget, budgetLoading, fetchReadBudget } = useReadBudget();

  if (budgetLoading || !budget) {
    return <LoadingOverlay open />;
  }

  if (budget.code !== API_CODE.OK || budget.data === null) {
    return (
      <PageContainer>
        <ErrorView message={budget.message} onRetry={fetchReadBudget} />
      </PageContainer>
    );
  }

  if (!budget.data.enabled) {
    return <BudgetIntroPage budget={budget.data} />;
  }

  return <BudgetStatusPage budget={budget.data} />;
};

export default BudgetPage;
