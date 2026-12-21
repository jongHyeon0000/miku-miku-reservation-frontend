import { Dialog, DialogContent, DialogTitle, Typography } from '@mui/material';
import { SCORE_ADD_RULES, SCORE_FIXED_RULES, SCORE_LOGO_RULES, SCORE_ORDER_RULES } from '@/app/admin/constant/adminTemplateScore';
import type { AdminTemplateScoreRule } from '@/app/admin/interface/AdminTemplateScoreRule';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { SectionTitle } from '@/app/common/style/CommonCard.style';
import { DialogFieldStack, FormActions } from '@/app/common/style/CommonForm.style';
import { ColumnStack } from '@/app/common/style/CommonLayout.style';
import { Panel, RowBox } from '@/app/common/style/CommonList.style';

/**
 * 점수 기준 표 하나 (줄무늬 줄, 왼쪽 평가와 아래 이유, 오른쪽 점수)
 * rules: 표 줄
 */
const RuleTable = ({ rules }: { rules: AdminTemplateScoreRule[] }) => {
  return (
    <Panel>
      {rules.map((rule) => (
        <RowBox key={rule.label}>
          <ColumnStack space="none">
            <Typography variant="body2">{rule.label}</Typography>
            <Typography variant="caption" color="textSecondary">
              {rule.reason}
            </Typography>
          </ColumnStack>
          <Typography variant="mono" color="primary" noWrap>
            {rule.points}
          </Typography>
        </RowBox>
      ))}
    </Panel>
  );
};

/**
 * 점수 기준 창 (검토 화면 제목 줄의 점수 기준 버튼). 소개 상자 점수, 로고 점수, 정해진 점수, 확신과 후보 순서. 네 구역 모두 같은 표다.
 * onClose: 닫기
 */
const AdminTemplateScoreRuleDialog = ({ onClose }: { onClose: () => void }) => {
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>점수 기준</DialogTitle>
      <DialogContent>
        <DialogFieldStack>
          <ColumnStack space="sm">
            <SectionTitle variant="h6" component="h3">
              소개 상자 표 안의 사진 (더해서 최고 16점)
            </SectionTitle>
            <RuleTable rules={SCORE_ADD_RULES} />
          </ColumnStack>
          <ColumnStack space="sm">
            <SectionTitle variant="h6" component="h3">
              로고 (제조사, 판매처, 템플릿 사진)
            </SectionTitle>
            <RuleTable rules={SCORE_LOGO_RULES} />
          </ColumnStack>
          <ColumnStack space="sm">
            <SectionTitle variant="h6" component="h3">
              표 밖에서 찾은 사진 (정해진 점수)
            </SectionTitle>
            <RuleTable rules={SCORE_FIXED_RULES} />
          </ColumnStack>
          <ColumnStack space="sm">
            <SectionTitle variant="h6" component="h3">
              확신과 후보 순서
            </SectionTitle>
            <RuleTable rules={SCORE_ORDER_RULES} />
          </ColumnStack>
        </DialogFieldStack>
      </DialogContent>
      <FormActions>
        <TonalButton onClick={onClose}>닫기</TonalButton>
      </FormActions>
    </Dialog>
  );
};

export default AdminTemplateScoreRuleDialog;
