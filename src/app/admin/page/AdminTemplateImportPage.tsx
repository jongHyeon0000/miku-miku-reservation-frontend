import { useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, TextField, ToggleButton, Typography } from '@mui/material';
import AdminTemplateCopyBox from '@/app/admin/component/AdminTemplateCopyBox';
import { IMPORT_KINDS } from '@/app/admin/constant/adminTemplateImport';
import { TEMPLATE_COLLECT_BUSY_MESSAGE, TEMPLATE_COLLECT_START_MESSAGES } from '@/app/admin/constant/templateCollect';
import type { AdminTemplateImportKey } from '@/app/admin/interface/AdminTemplateImportKind';
import type { AdminTemplateImportRequestBody } from '@/app/admin/interface/AdminTemplateImportRequestBody';
import useCreateAdminTemplate from '@/app/admin/service/useCreateAdminTemplate';
import useCreateAdminTemplateCollect from '@/app/admin/service/useCreateAdminTemplateCollect';
import { checkTemplateJson, toImportPrompt } from '@/app/admin/utils/AdminTemplateUtils';
import { requestTemplateCollect } from '@/app/admin/utils/TemplateCollectUtils';
import LoadingOverlay from '@/app/common/component/loading/LoadingOverlay';
import { ColumnCard, SectionTitle } from '@/app/common/style/CommonCard.style';
import { EqualToggleGroup, FieldStack } from '@/app/common/style/CommonForm.style';
import { ColumnStack, EndRow } from '@/app/common/style/CommonLayout.style';
import { PageContainer, PageHeader, PageTitle } from '@/app/common/style/CommonPage.style';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';

/** 고른 값이 넣을 것 이름인지 */
const isImportKey = (value: string): value is AdminTemplateImportKey => {
  return value in IMPORT_KINDS;
};

/**
 * 템플릿 넣기 화면 (/admin/templates/import). 카드 두 장: 프롬프트 복사 → JSON 붙여넣기(바로 검사) → 사진 받기 시작.
 * 사진 받기 시작은 JSON 넣기 → 받기 작업 만들기 → 확장 프로그램에 받기 시작 순서다. 서버 검사에 걸리면 문구를 JSON 칸 아래에 그대로 보여 준다.
 * 시작하면 템플릿 관리로 넘어가고 아래 알림을 띄운다(진행은 목록의 사진 받는 중 버튼으로 본다).
 */
const AdminTemplateImportPage = () => {
  const navigate = useNavigate();
  const showSnackbar = useUiStore((state) => state.showSnackbar);
  const showResult = useUiStore((state) => state.showResult);
  const { createAdminTemplateLoading, fetchCreateAdminTemplate } = useCreateAdminTemplate();
  const { createAdminTemplateCollectLoading, fetchCreateAdminTemplateCollect } = useCreateAdminTemplateCollect();
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [kind, setKind] = useState<AdminTemplateImportKey>('character');
  const [templateName, setTemplateName] = useState<string>('');
  const [jsonText, setJsonText] = useState<string>('');
  const checked = jsonText.trim() === '' ? null : checkTemplateJson(jsonText);
  const checkPassed = checked !== null && checked.errors.length === 0;
  const ready = checkPassed && serverErrors.length === 0;

  /* 넣기 → 받기 작업 → 확장 프로그램 순서로 보내고, 목록으로 넘어가 아래 알림을 띄운다 */
  const handleStart = async () => {
    /* 버튼은 검사를 통과했을 때만 눌리므로, 서버가 받는 모양이다 */
    const body: AdminTemplateImportRequestBody = JSON.parse(jsonText);
    const imported = await fetchCreateAdminTemplate(body);

    if (imported.code !== API_CODE.OK || imported.data === null) {
      setServerErrors(imported.message.split('\n'));
      return;
    }

    const created = await fetchCreateAdminTemplateCollect(imported.data);

    /* 템플릿은 이미 들어갔으므로 받기 작업을 못 만들어도 목록으로 간다 (예: 다른 템플릿을 받는 중, 나무위키 주소가 하나도 없음) */
    if (created.code === API_CODE.TEMPLATE_COLLECT_BUSY) {
      showSnackbar(TEMPLATE_COLLECT_BUSY_MESSAGE, 'warning');
      navigate('/admin/templates');
      return;
    }

    if (created.code !== API_CODE.OK || created.data === null) {
      showResult(created);
      navigate('/admin/templates');
      return;
    }

    const result = await requestTemplateCollect(created.data.map((job) => job.collectJobId));
    const { message, severity } = TEMPLATE_COLLECT_START_MESSAGES[result];

    showSnackbar(message, severity);
    navigate('/admin/templates');
  };

  /* JSON 을 고치면 지난 서버 검사 문구는 지운다 */
  const handleJsonChange = (value: string) => {
    setJsonText(value);
    setServerErrors([]);
  };

  /* 넣을 것을 고르면 프롬프트가 바뀐다 */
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
            <AdminTemplateCopyBox text={toImportPrompt(kind, templateName)} />
          </FieldStack>
        </ColumnCard>

        <ColumnCard>
          <SectionTitle variant="h6" component="h3">
            응답 JSON 붙여넣기
          </SectionTitle>
          <FieldStack>
            <TextField label="JSON" multiline minRows={6} maxRows={12} value={jsonText} onChange={(e) => handleJsonChange(e.target.value)} />
            {checked && checked.errors.map((error) => (
              <Typography key={error} variant="body2" color="error">
                {error}
              </Typography>
            ))}
            {serverErrors.map((error) => (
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

      <LoadingOverlay open={createAdminTemplateLoading || createAdminTemplateCollectLoading} />
    </PageContainer>
  );
};

export default AdminTemplateImportPage;
