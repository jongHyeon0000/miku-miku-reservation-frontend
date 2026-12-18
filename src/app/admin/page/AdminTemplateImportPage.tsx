import { useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, TextField, ToggleButton, Typography } from '@mui/material';
import AdminTemplateCopyBox from '@/app/admin/component/AdminTemplateCopyBox';
import AdminTemplatePythonDialog from '@/app/admin/component/AdminTemplatePythonDialog';
import { IMPORT_KINDS } from '@/app/admin/constant/adminTemplateImport';
import type { AdminTemplateImportKey } from '@/app/admin/interface/AdminTemplate';
import { checkTemplateJson, toImportPrompt } from '@/app/admin/utils/AdminTemplateUtils';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { ColumnCard, SectionTitle } from '@/app/common/style/CommonCard.style';
import { EqualToggleGroup, FieldStack } from '@/app/common/style/CommonForm.style';
import { ColumnStack, EndRow } from '@/app/common/style/CommonLayout.style';
import { PageContainer, PageHeader, PageTitle } from '@/app/common/style/CommonPage.style';
import { useUiStore } from '@/store/uiStore';

/** 고른 값이 넣을 것 이름인지 */
const isImportKey = (value: string): value is AdminTemplateImportKey => {
  return value in IMPORT_KINDS;
};

/**
 * 템플릿 넣기 화면 (/admin/templates/import). 카드 두 장: 프롬프트 복사 → JSON 붙여넣기(바로 검사) → 사진 받기 시작.
 * 시작하면 템플릿 관리로 넘어가고 아래 알림을 띄운다(진행은 목록의 사진 받는 중 버튼으로 본다). 파이썬 설치 안내는 제목 줄 오른쪽 버튼의 창이다.
 */
const AdminTemplateImportPage = () => {
  const navigate = useNavigate();
  const showSnackbar = useUiStore((state) => state.showSnackbar);
  const [kind, setKind] = useState<AdminTemplateImportKey>('character');
  const [templateName, setTemplateName] = useState('');
  const [jsonText, setJsonText] = useState('');
  const [pythonOpen, setPythonOpen] = useState(false);
  const checked = jsonText.trim() === '' ? null : checkTemplateJson(jsonText);
  const ready = checked !== null && checked.errors.length === 0;

  /* 받기가 시작되면 목록으로 보내고 아래 알림을 띄운다 */
  const handleStart = () => {
    showSnackbar('PC가 연결돼서 사진을 받기 시작했어요. 이 화면을 나가도 계속 받아요.');
    navigate('/admin/templates');
  };

  const handleKindChange = (_event: MouseEvent<HTMLElement>, value: string | null) => {
    if (value !== null && isImportKey(value)) {
      setKind(value);
    }
  };

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle variant="h4" component="h1">
          템플릿 넣기
        </PageTitle>
        <TonalButton onClick={() => setPythonOpen(true)}>파이썬이 없나요?</TonalButton>
      </PageHeader>

      <ColumnStack space="xl">
        <ColumnCard>
          <SectionTitle variant="h6" component="h3">
            생성형 AI에게 전달할 프롬프트 생성
          </SectionTitle>
          <FieldStack>
            <EqualToggleGroup exclusive color="primary" value={kind} onChange={handleKindChange}>
              {Object.entries(IMPORT_KINDS).map(([key, importKind]) => (
                <ToggleButton key={key} value={key}>
                  {importKind.label}
                </ToggleButton>
              ))}
            </EqualToggleGroup>
            <TextField label="템플릿 이름" placeholder="예: 스텔라이브" value={templateName} onChange={(e) => setTemplateName(e.target.value)} />
            <AdminTemplateCopyBox text={toImportPrompt(kind, templateName)} mono={false} />
          </FieldStack>
        </ColumnCard>

        <ColumnCard>
          <SectionTitle variant="h6" component="h3">
            응답 JSON 붙여넣기
          </SectionTitle>
          <FieldStack>
            <TextField label="JSON" multiline minRows={6} maxRows={12} value={jsonText} onChange={(e) => setJsonText(e.target.value)} />
            {checked && checked.errors.map((error) => (
              <Typography key={error} variant="body2" color="error">
                {error}
              </Typography>
            ))}
            {ready && (
              <Typography variant="body2" color="success">
                {checked.summary}
              </Typography>
            )}
          </FieldStack>
          <EndRow>
            <Button variant="contained" disabled={!ready} onClick={handleStart}>
              사진 받기 시작
            </Button>
          </EndRow>
        </ColumnCard>
      </ColumnStack>

      {pythonOpen && <AdminTemplatePythonDialog onClose={() => setPythonOpen(false)} />}
    </PageContainer>
  );
};

export default AdminTemplateImportPage;
