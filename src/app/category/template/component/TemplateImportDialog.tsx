import { useState, type SyntheticEvent } from 'react';
import { Button, Dialog, DialogContent, DialogTitle, Tab } from '@mui/material';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import CategoryRow from '@/app/category/common/component/CategoryRow';
import { RowMetaText } from '@/app/category/common/style/CategoryRow.style';
import { CATEGORY_AXIS_NAMES } from '@/app/category/common/constant/categoryAxes';
import { Panel } from '@/app/common/style/CommonList.style';
import TemplateFoundItems from '@/app/category/template/component/TemplateFoundItems';
import TemplateImportConfirmDialog from '@/app/category/template/component/TemplateImportConfirmDialog';
import { DEFAULT_TEMPLATE_SEARCH_TYPE, TEMPLATE_SEARCH_TYPE_OPTIONS, type TemplateSearchType } from '@/app/category/template/constant/templateSearchTypes';
import { TEMPLATE_TYPE_AXES, TEMPLATE_TYPES, type TemplateType } from '@/app/category/template/constant/templateType';
import type { Template } from '@/app/category/template/interface/Template';
import type { TemplateImportPreview } from '@/app/category/template/interface/TemplateImportPreview';
import type { TemplateSearchValues } from '@/app/category/template/interface/TemplateSearchValues';
import useImportTemplate from '@/app/category/template/service/useImportTemplate';
import useReadTemplateImportPreview from '@/app/category/template/service/useReadTemplateImportPreview';
import useReadTemplateList from '@/app/category/template/service/useReadTemplateList';
import CommonSearchBar from '@/app/common/component/CommonSearchBar';
import EmptyView from '@/app/common/component/EmptyView';
import ErrorView from '@/app/common/component/ErrorView';
import LoadingOverlay from '@/app/common/component/loading/LoadingOverlay';
import type { CommonSearchValues } from '@/app/common/interface/CommonSearchValues';
import { TonalButton } from '@/app/common/style/CommonButton.style';
import { FieldStack, FormActions } from '@/app/common/style/CommonForm.style';
import { UnderlineTabs } from '@/app/common/style/CommonTabs.style';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';

/** 창을 열 때와 초기화했을 때의 검색 조건 (검색 없음) */
const INITIAL_TEMPLATE_SEARCH: TemplateSearchValues = { searchType: DEFAULT_TEMPLATE_SEARCH_TYPE, keyword: '' };

interface TemplateImportDialogProps {
  /** 닫기 */
  onClose: () => void;
}

/** 확인 창에 띄울 것. 미리보기까지 읽은 템플릿 */
interface ConfirmState {
  template: Template;
  preview: TemplateImportPreview;
}

interface ImportButtonProps {
  /** true 면 꽉 찬 버튼 ("전체" 줄) */
  highlighted: boolean;

  /** 누르면 */
  onClick: () => void;
}

/** 줄 오른쪽 가져오기 버튼. "전체" 줄은 꽉 찬 버튼, 나머지는 은은한 버튼 */
const ImportButton = ({ highlighted, onClick }: ImportButtonProps) => {
  if (highlighted) {
    return (
        <Button variant="contained" size="small" onClick={onClick}>
          가져오기
        </Button>
    );
  }

  return (
      <TonalButton size="small" onClick={onClick}>
        가져오기
      </TonalButton>
  );
};

/**
 * 템플릿 목록 창. 종류 탭으로 나눠 보고, 템플릿마다 이름 옆에 개수, 오른쪽에 가져오기 버튼이 있다.
 * 탭 이름은 그 종류가 채우는 분류 축의 이름(판매처, 시리즈 등)을 쓴다.
 * 창이 열릴 때 목록을 읽는다. 탭 아래 검색 줄로 템플릿 이름이나 그 안의 항목 이름으로 찾을 수 있고, 검색 결과도 탭으로 나눠 본다.
 * 항목 이름으로 걸린 템플릿은 개수 뒤에 검색된 항목 칩이 붙는다. 가져오기를 누르면 미리보기를 읽어 확인 창을 띄우고, 확인하면 가져온다.
 * 검색 중이 아니면 서버가 탭마다 맨 앞에 "전체" 줄을 넣어 주고, 이 줄은 포인트 색으로 강조한다.
 */
const TemplateImportDialog = ({ onClose }: TemplateImportDialogProps) => {
  const [search, setSearch] = useState<TemplateSearchValues>(INITIAL_TEMPLATE_SEARCH);
  const { templateList, templateListLoading, fetchReadTemplateList } = useReadTemplateList(search);
  const { templateImportPreviewLoading, fetchReadTemplateImportPreview } = useReadTemplateImportPreview();
  const { importTemplateLoading, fetchImportTemplate } = useImportTemplate();
  const showSnackbar = useUiStore((state) => state.showSnackbar);
  const showResult = useUiStore((state) => state.showResult);

  const [tab, setTab] = useState<TemplateType>(TEMPLATE_TYPES[0]);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);

  const searching = search.keyword.trim() !== '';
  const allTemplates = templateList?.data ?? [];

  /* 고른 탭의 종류만 남긴다 */
  const templates = allTemplates.filter((template) => template.templateType === tab);

  const handleTabChange = (_event: SyntheticEvent, value: TemplateType) => setTab(value);

  const handleSearch = (values: CommonSearchValues) => {
    const searchType = values.searchType as TemplateSearchType;
    setSearch({ searchType: searchType, keyword: values.keyword });
  };

  const handleSearchReset = () => setSearch(INITIAL_TEMPLATE_SEARCH);

  const handleImportClick = async (template: Template) => {
    const res = await fetchReadTemplateImportPreview(template.templateType, template.templateId);

    if (res.code !== API_CODE.OK) {
      showResult(res);
      return;
    }

    setConfirm({ template: template, preview: res.data! });
  };

  /* 성공하면 확인 창만 닫는다. 목록 창은 열어 두어 이어서 다른 템플릿을 가져올 수 있다 */
  const handleConfirm = async () => {
    if (confirm === null) {
      return;
    }

    const res = await fetchImportTemplate(confirm.template.templateType, confirm.template.templateId);

    if (res.code !== API_CODE.OK) {
      showResult(res);
      return;
    }

    showSnackbar(`${res.data!.addedCount}개를 가져왔어요.`, 'success');
    setConfirm(null);
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>템플릿 가져오기</DialogTitle>
      <DialogContent>
        <UnderlineTabs value={tab} onChange={handleTabChange}>
          {TEMPLATE_TYPES.map((type) => (
            <Tab key={type} value={type} label={CATEGORY_AXIS_NAMES[TEMPLATE_TYPE_AXES[type]]} />
          ))}
        </UnderlineTabs>

        {/* 검색 줄과 목록(또는 빈 화면, 오류) 사이를 띄운다 */}
        <FieldStack>
          <CommonSearchBar
            key={`${search.searchType}:${search.keyword}`}
            options={TEMPLATE_SEARCH_TYPE_OPTIONS}
            value={search}
            onSearch={handleSearch}
            onReset={handleSearchReset}
          />

          {templateList && templateList.code !== API_CODE.OK && (
            <ErrorView message={templateList.message} onRetry={fetchReadTemplateList} />
          )}
          {templateList?.code === API_CODE.OK && templates.length === 0 && (
            <EmptyView message={searching ? '검색 결과가 없어요' : '가져올 수 있는 템플릿이 없어요'} />
          )}
          {templates.length > 0 && (
            <Panel>
              {templates.map((template) => {
                /* 서버가 id 없이 주는 줄이 그 종류 전체를 가져오는 "전체" 줄이다 */
                const isAll = template.templateId === undefined;

                /* 한 탭(종류) 안에서는 이름이 겹치지 않는다 (서버의 종류+이름 유일 조건) */
                return (
                  <CategoryRow
                    key={template.name}
                    name={template.name}
                    description={template.description}
                    thumbnailUrl={template.thumbnailUrl}
                    highlighted={isAll}
                    placeholderIcon={isAll ? <LayersOutlinedIcon /> : undefined}
                    meta={
                      <>
                        <RowMetaText variant="mono">
                          {template.itemCount}개
                        </RowMetaText>
                        <TemplateFoundItems template={template} />
                      </>
                    }
                    actions={<ImportButton highlighted={isAll} onClick={() => handleImportClick(template)} />}
                  />
                );
              })}
            </Panel>
          )}
        </FieldStack>
      </DialogContent>
      <FormActions>
        <TonalButton onClick={onClose}>닫기</TonalButton>
      </FormActions>
      {confirm && (
        <TemplateImportConfirmDialog
          template={confirm.template}
          preview={confirm.preview}
          loading={importTemplateLoading}
          onConfirm={handleConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
      <LoadingOverlay open={templateListLoading || templateImportPreviewLoading || importTemplateLoading} />
    </Dialog>
  );
};

export default TemplateImportDialog;
