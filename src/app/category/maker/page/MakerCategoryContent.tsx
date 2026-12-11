import { useState } from 'react';
import type { CategoryLevel } from '@/app/category/common/constant/categoryAxes';
import CategoryTree from '@/app/category/common/component/CategoryTree';
import type { MakerItem } from '@/app/category/maker/interface/MakerItem';
import useDeleteMakerGroup from '@/app/category/maker/service/useDeleteMakerGroup';
import useDeleteMakerList from '@/app/category/maker/service/useDeleteMakerList';
import useDeleteMaker from '@/app/category/maker/service/useDeleteMaker';
import useReadMakerList from '@/app/category/maker/service/useReadMakerList';
import useReadMakerChildList from '@/app/category/maker/service/useReadMakerChildList';
import useReadMakerGroupUsage from '@/app/category/maker/service/useReadMakerGroupUsage';
import useReadMakerUsage from '@/app/category/maker/service/useReadMakerUsage';
import ErrorView from '@/app/common/component/ErrorView';
import LoadingOverlay from '@/app/common/component/loading/LoadingOverlay';
import { showConfirmAlert } from '@/app/common/utils/AlertUtils';
import { API_CODE } from '@/config/axios/constant/apiCode';
import { useUiStore } from '@/store/uiStore';

/**
 * 제조사 분류 목록과 삭제. 상태(조회 결과, 고른 상위)는 이 컴포넌트가 들고 있다.
 * 분류는 템플릿 가져오기로만 들어오고 여기서는 지우기만 한다. 화면은 공통 CategoryTree 가 그리고, 하위 일괄 삭제의 선택과 확인창은 CategoryChildPanel 이 맡는다.
 * 삭제 훅이 성공하면 키를 울려서 목록이 새 값으로 다시 그려진다.
 */
const MakerCategoryContent = () => {
  const showResult = useUiStore((state) => state.showResult);

  const { makerList, makerListLoading, fetchReadMakerList } = useReadMakerList();
  const { deleteMakerGroupLoading, fetchDeleteMakerGroup } = useDeleteMakerGroup();
  const { makerGroupUsageLoading, fetchReadMakerGroupUsage } = useReadMakerGroupUsage();
  const { deleteMakerLoading, fetchDeleteMaker } = useDeleteMaker();
  const { makerUsageLoading, fetchReadMakerUsage } = useReadMakerUsage();
  const { deleteMakerListLoading, fetchDeleteMakerList } = useDeleteMakerList();

  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [page, setPage] = useState<number>(1);

  const groups = makerList?.data ?? [];

  /* 오른쪽에 펼칠 상위. 고른 것이 없으면 첫 번째 상위 (Tree 와 같은 규칙) */
  const hasGroup = groups.length > 0;
  const selectedGroup = groups.find((group) => group.id === selectedGroupId) ?? groups[0];
  const childGroupId = hasGroup ? selectedGroup.id : 0;
  const { makerChildPage, makerChildLoading } = useReadMakerChildList(childGroupId, page, hasGroup);
  const childPageData = makerChildPage?.data;
  const childItems = childPageData ? childPageData.items : [];
  const totalPages = childPageData ? childPageData.totalPages : 0;

  const isBusy =
    makerListLoading ||
    makerChildLoading ||
    deleteMakerGroupLoading ||
    makerGroupUsageLoading ||
    deleteMakerLoading ||
    makerUsageLoading;

  /* 상위를 바꾸면 하위 목록은 1쪽부터 다시 본다 */
  const handleSelectGroup = (groupId: number) => {
    setSelectedGroupId(groupId);
    setPage(1);
  };

  const handleDelete = async (level: CategoryLevel, target: MakerItem) => {
    const usageRes = level === 'group' ? await fetchReadMakerGroupUsage(target.id) : await fetchReadMakerUsage(target.id);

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

    const res = level === 'group' ? await fetchDeleteMakerGroup(target.id) : await fetchDeleteMaker(target.id);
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
      {makerList && makerList.code !== API_CODE.OK && <ErrorView message={makerList.message} onRetry={fetchReadMakerList} />}
      {makerList?.code === API_CODE.OK && hasGroup && (
        <CategoryTree
          groups={groups}
          selectedGroupId={selectedGroupId}
          childItems={childItems}
          page={page}
          totalPages={totalPages}
          deleteListLoading={deleteMakerListLoading}
          fetchDeleteList={fetchDeleteMakerList}
          onSelectGroup={handleSelectGroup}
          onChangePage={setPage}
          onDelete={handleDelete}
        />
      )}

      <LoadingOverlay open={isBusy} />
    </>
  );
};

export default MakerCategoryContent;
