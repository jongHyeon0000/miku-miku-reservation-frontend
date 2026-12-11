import { useState } from 'react';
import type { CategoryLevel } from '@/app/category/common/constant/categoryAxes';
import CategoryTree from '@/app/category/common/component/CategoryTree';
import type { FigureTypeItem } from '@/app/category/figure-type/interface/FigureTypeItem';
import useDeleteFigureTypeGroup from '@/app/category/figure-type/service/useDeleteFigureTypeGroup';
import useDeleteFigureTypeList from '@/app/category/figure-type/service/useDeleteFigureTypeList';
import useDeleteFigureType from '@/app/category/figure-type/service/useDeleteFigureType';
import useReadFigureTypeList from '@/app/category/figure-type/service/useReadFigureTypeList';
import useReadFigureTypeChildList from '@/app/category/figure-type/service/useReadFigureTypeChildList';
import useReadFigureTypeGroupUsage from '@/app/category/figure-type/service/useReadFigureTypeGroupUsage';
import useReadFigureTypeUsage from '@/app/category/figure-type/service/useReadFigureTypeUsage';
import ErrorView from '@/app/common/component/ErrorView';
import LoadingOverlay from '@/app/common/component/loading/LoadingOverlay';
import { showConfirmAlert } from '@/app/common/utils/AlertUtils';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';

/**
 * 종류 분류 목록과 삭제. 상태(조회 결과, 고른 상위)는 이 컴포넌트가 들고 있다.
 * 분류는 템플릿 가져오기로만 들어오고 여기서는 지우기만 한다. 화면은 공통 CategoryTree 가 그리고, 하위 일괄 삭제의 선택과 확인창은 CategoryChildPanel 이 맡는다.
 * 삭제 훅이 성공하면 키를 울려서 목록이 새 값으로 다시 그려진다.
 */
const FigureTypeCategoryContent = () => {
  const showResult = useUiStore((state) => state.showResult);

  const { figureTypeList, figureTypeListLoading, fetchReadFigureTypeList } = useReadFigureTypeList();
  const { deleteFigureTypeGroupLoading, fetchDeleteFigureTypeGroup } = useDeleteFigureTypeGroup();
  const { figureTypeGroupUsageLoading, fetchReadFigureTypeGroupUsage } = useReadFigureTypeGroupUsage();
  const { deleteFigureTypeLoading, fetchDeleteFigureType } = useDeleteFigureType();
  const { figureTypeUsageLoading, fetchReadFigureTypeUsage } = useReadFigureTypeUsage();
  const { deleteFigureTypeListLoading, fetchDeleteFigureTypeList } = useDeleteFigureTypeList();

  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [page, setPage] = useState<number>(1);

  const groups = figureTypeList?.data ?? [];

  /* 오른쪽에 펼칠 상위. 고른 것이 없으면 첫 번째 상위 (Tree 와 같은 규칙) */
  const hasGroup = groups.length > 0;
  const selectedGroup = groups.find((group) => group.id === selectedGroupId) ?? groups[0];
  const childGroupId = hasGroup ? selectedGroup.id : 0;
  const { figureTypeChildPage, figureTypeChildLoading } = useReadFigureTypeChildList(childGroupId, page, hasGroup);
  const childPageData = figureTypeChildPage?.data;
  const childItems = childPageData ? childPageData.items : [];
  const totalPages = childPageData ? childPageData.totalPages : 0;

  const isBusy =
    figureTypeListLoading ||
    figureTypeChildLoading ||
    deleteFigureTypeGroupLoading ||
    figureTypeGroupUsageLoading ||
    deleteFigureTypeLoading ||
    figureTypeUsageLoading;

  /* 상위를 바꾸면 하위 목록은 1쪽부터 다시 본다 */
  const handleSelectGroup = (groupId: number) => {
    setSelectedGroupId(groupId);
    setPage(1);
  };

  const handleDelete = async (level: CategoryLevel, target: FigureTypeItem) => {
    const usageRes = level === 'group' ? await fetchReadFigureTypeGroupUsage(target.id) : await fetchReadFigureTypeUsage(target.id);

    if (usageRes.code !== API_CODE.OK) {
      showResult(usageRes);
      return;
    }

    const usageText =
      usageRes.data!.count === 0
        ? '이 분류를 쓰는 상품은 없어요.'
        : `이 분류를 쓰는 상품 ${usageRes.data!.count}개는 '기타'로 옮겨져요.`;
    const groupText = level === 'group' ? ' 하위 분류도 함께 \'기타\'로 옮겨져요.' : '';

    const confirmed = await showConfirmAlert({
      title: `'${target.name}'을(를) 삭제할까요?`,
      text: `${usageText}${groupText} 삭제하면 되돌릴 수 없어요.`,
      confirmText: '삭제',
      danger: true,
      focusCancel: true,
    });

    if (!confirmed) {
      return;
    }

    const res = level === 'group' ? await fetchDeleteFigureTypeGroup(target.id) : await fetchDeleteFigureType(target.id);
    showResult(res);

    if (res.code !== API_CODE.OK) {
      return;
    }

    /* 마지막 쪽의 마지막 항목을 지웠으면 그 쪽이 비므로 앞 쪽으로 돌아간다 */
    if (level === 'child' && childItems.length === 1 && page > 1) {
      setPage(page - 1);
    }

    if (level === 'group' && target.id === selectedGroupId) {
      setSelectedGroupId(null);
      setPage(1);
    }
  };

  return (
    <>
      {figureTypeList && figureTypeList.code !== API_CODE.OK && <ErrorView message={figureTypeList.message} onRetry={fetchReadFigureTypeList} />}
      {figureTypeList?.code === API_CODE.OK && hasGroup && (
        <CategoryTree
          groups={groups}
          selectedGroupId={selectedGroupId}
          childItems={childItems}
          page={page}
          totalPages={totalPages}
          deleteListLoading={deleteFigureTypeListLoading}
          fetchDeleteList={fetchDeleteFigureTypeList}
          onSelectGroup={handleSelectGroup}
          onChangePage={setPage}
          onDelete={handleDelete}
        />
      )}

      <LoadingOverlay open={isBusy} />
    </>
  );
};

export default FigureTypeCategoryContent;
