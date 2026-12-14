import { useState } from 'react';
import type { CategoryAxisKey } from '@/app/category/common/constant/categoryAxes';
import { WELCOME_INTRO_PRODUCT_TYPE_GROUPS, WELCOME_INTRO_SERIES_GROUPS } from '@/app/welcome-intro/constant/welcomeIntroCategories';
import useWelcomeIntroDemoLoop from '@/app/welcome-intro/hook/useWelcomeIntroDemoLoop';
import { wait } from '@/app/welcome-intro/utils/WelcomeIntroUtils';

/** 분류 화면의 한 모습 (보고 있는 축, 그때까지 만들어진 상위와 하위, 오른쪽에 펼친 상위) */
/** 소개 화면 데모의 상위 한 건 (어느 축이든 같은 모양) */
type DemoGroup = { id: number; name: string; children: { id: number; name: string; groupId?: number }[] };

interface CategoryDemoStep {
  axis: CategoryAxisKey;
  groups: DemoGroup[];
  selectedGroupId: number;
}

/** 상위를 하나 만들고, 그 아래 하위를 하나씩 채우는 모습을 순서대로 만든다 */
const buildSteps = (axis: CategoryAxisKey, groups: DemoGroup[]): CategoryDemoStep[] => {
  return groups.flatMap((group, groupIndex) =>
    Array.from({ length: group.children.length + 1 }, (_, childCount) => ({
      axis,
      groups: [...groups.slice(0, groupIndex), { ...group, children: group.children.slice(0, childCount) }],
      selectedGroupId: group.id,
    })),
  );
};

/** 종류 축을 채운 뒤 시리즈 축으로 넘어간다 */
const STEPS: CategoryDemoStep[] = [
  ...buildSteps('product-type', WELCOME_INTRO_PRODUCT_TYPE_GROUPS),
  ...buildSteps('series', WELCOME_INTRO_SERIES_GROUPS),
];

const STEP_MILLISECONDS = 650;
const AXIS_CHANGE_MILLISECONDS = 1800;

/**
 * 분류 만들기 데모 대본. 돌려주는 step 이 축 탭과 분류 목록에 그대로 쓰인다.
 */
const useWelcomeIntroCategoryDemo = (active: boolean): CategoryDemoStep => {
  const [step, setStep] = useState<CategoryDemoStep>(STEPS[0]);

  useWelcomeIntroDemoLoop(active, async (alive) => {
    for (let i = 0; i < STEPS.length; i++) {
      setStep(STEPS[i]);
      const axisChanges = i + 1 < STEPS.length && STEPS[i + 1].axis !== STEPS[i].axis;
      await wait(axisChanges || i + 1 === STEPS.length ? AXIS_CHANGE_MILLISECONDS : STEP_MILLISECONDS);

      if (!alive()) {
        return;
      }
    }
  });

  return step;
};

export default useWelcomeIntroCategoryDemo;
