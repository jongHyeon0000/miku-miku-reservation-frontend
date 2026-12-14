import UnderConstructionView from '@/app/common/component/UnderConstructionView';
import { Scene } from '@/app/common/style/CommonScene.style';

/**
 * 소개 장면 개편 전까지 "개발중" 간판을 보여 준다. 이전 데모 코드는 아래 주석에 있다.
 */
const WelcomeIntroRegisterScene = () => {
  return (
    <Scene>
      <UnderConstructionView />
    </Scene>
  );
};

export default WelcomeIntroRegisterScene;

/* 이전 데모 코드 (장면 3. 만들어 둔 분류를 골라 상품을 등록하는 모습. 분류를 하나씩 고르면 칩이 붙고, 다 고르면 완성된 상품 카드가 나온다.) */
// import FigureListComponent from '@/app/figure/component/list/FigureListComponent';
// import FigurePickField from '@/app/figure/component/form/FigurePickField';
// import { InfoGroup } from '@/app/figure/style/FigureInfo.style';
// import { FieldStack } from '@/app/common/style/CommonForm.style';
// import { Scene, SceneDemo, SceneDesc, SceneInner } from '@/app/common/style/CommonScene.style';
// import { Highlight } from '@/app/common/style/CommonText.style';
// import { WELCOME_INTRO_PICK_POOLS } from '@/app/welcome-intro/constant/welcomeIntroCategories';
// import { WELCOME_INTRO_REGISTER_FIGURE } from '@/app/welcome-intro/constant/welcomeIntroFigures';
// import CommonSceneTextBlock from '@/app/common/component/CommonSceneTextBlock';
// import useWelcomeIntroRegisterDemo from '@/app/welcome-intro/hook/useWelcomeIntroRegisterDemo';
// import useSceneActive from '@/app/common/hook/useSceneActive';
// import { noop } from '@/app/welcome-intro/utils/WelcomeIntroUtils';
// 
// /**
//  * 장면 3. 만들어 둔 분류를 골라 상품을 등록하는 모습. 분류를 하나씩 고르면 칩이 붙고, 다 고르면 완성된 상품 카드가 나온다.
//  */
// const WelcomeIntroRegisterScene = () => {
//   const { sceneRef, active } = useSceneActive();
//   const { chosen, done } = useWelcomeIntroRegisterDemo(active);
// 
//   return (
//     <Scene ref={sceneRef}>
//       <SceneInner>
//         <CommonSceneTextBlock
//           active={active}
//           eyebrow="02 · 등록"
//           title={
//             <>
//               직접 만든 카테고리에서
//               <br />
//               <Highlight>자유롭게</Highlight> 등록해요
//             </>
//           }
//         >
//           <SceneDesc>굿즈마다 다른 종류, 판매처, 시리즈, 제조사를 내가 만든 분류에서 골라 붙여요.</SceneDesc>
//           <SceneDesc>설명에는 간단한 이미지도 넣을 수 있어요.</SceneDesc>
//         </CommonSceneTextBlock>
// 
//         <SceneDemo>
//           <FieldStack>
//             <InfoGroup>
//               <FigurePickField
//                 label="종류"
//                 dialogTitle="종류 추가"
//                 chips={chosen.productType}
//                 pool={WELCOME_INTRO_PICK_POOLS.productType}
//                 multiple={false}
//                 showGroup
//                 onChange={noop}
//               />
//               <FigurePickField
//                 label="판매처"
//                 dialogTitle="판매처 추가"
//                 chips={chosen.shop}
//                 pool={WELCOME_INTRO_PICK_POOLS.shop}
//                 multiple={false}
//                 showGroup
//                 onChange={noop}
//               />
//               <FigurePickField
//                 label="시리즈"
//                 dialogTitle="시리즈 추가"
//                 chips={chosen.series}
//                 pool={WELCOME_INTRO_PICK_POOLS.series}
//                 multiple
//                 showGroup
//                 onChange={noop}
//               />
//               <FigurePickField
//                 label="제조사"
//                 dialogTitle="제조사 추가"
//                 chips={chosen.maker}
//                 pool={WELCOME_INTRO_PICK_POOLS.maker}
//                 multiple={false}
//                 onChange={noop}
//               />
//             </InfoGroup>
//             {done && <FigureListComponent figures={[WELCOME_INTRO_REGISTER_FIGURE]} blinkUrgent={false} />}
//           </FieldStack>
//         </SceneDemo>
//       </SceneInner>
//     </Scene>
//   );
// };
// 
// export default WelcomeIntroRegisterScene;
