import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Chip, IconButton } from '@mui/material'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined'
import CategoryRow from '@/app/category/common/component/CategoryRow'
import { RowMetaText } from '@/app/category/common/style/CategoryRow.style'
import { MutedIconButton, TonalButton } from '@/app/common/style/CommonButton.style'
import { SelectCheck } from '@/app/common/style/CommonList.style'

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 분류 줄을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta<typeof CategoryRow> = {
  title: '분류/분류 줄 [CategoryRow.tsx]',
  component: CategoryRow,
  /* 조작 패널(Controls)에 보이는 칸 이름 */
  argTypes: {
    name: { name: '이름' },
    description: { name: '설명' },
    thumbnailUrl: { name: '썸네일 주소' },
    /* 화면 조각(JSX)은 입력칸으로 바꿀 수 없어서 조작 칸을 끈다 */
    leading: { name: '왼쪽 칸', control: false },
    meta: { name: '이름 옆 칸', control: false },
    actions: { name: '오른쪽 칸', control: false },
    struck: { name: '취소선' },
    highlighted: { name: '강조' },
    placeholderIcon: { name: '썸네일 없을 때 아이콘', control: false },
    onClick: { name: '줄 누르기', control: false },
    nested: { name: '펼친 하위 줄' },
  },
  args: {
    name: '샘플 분류',
    description: '분류 설명 한 줄입니다',
  },
}

export default meta

type Story = StoryObj<typeof CategoryRow>

/** 카테고리 화면 오른쪽 하위 목록의 기본 줄 (판매처, 종류, 시리즈, 장르·캐릭터, 제조사 공통). 오른쪽에 삭제 버튼 */
export const CategoryChildRow: Story = {
  name: '카테고리 > 우측 > 기본 줄',
  args: {
    actions: (
      <IconButton size="small" color="error" aria-label="삭제">
        <DeleteOutlinedIcon fontSize="small" />
      </IconButton>
    ),
  },
}

/** 카테고리 화면의 일괄 삭제 선택 모드. 왼쪽에 체크칸이 생기고 삭제 버튼은 숨는다 */
export const CategorySelectMode: Story = {
  name: '카테고리 > 우측 > 선택 모드',
  args: {
    leading: <SelectCheck />,
  },
}

/** 카테고리 화면의 기본 항목(기타). 서버가 막아 둔 항목이라 버튼 대신 표시만 둔다 */
export const CategoryProtectedRow: Story = {
  name: '카테고리 > 우측 > 기본 항목',
  args: {
    name: '기타',
    description: undefined,
    actions: <Chip label="기본 항목" size="small" variant="outlined" />,
  },
}

/** 템플릿 가져오기 창의 템플릿 목록. 이름 옆에 항목 개수, 오른쪽에 (i)와 가져오기 버튼 */
export const TemplateListRow: Story = {
  name: '템플릿 창 > 목록 > 가져오기',
  args: {
    name: '샘플 템플릿',
    meta: (
      <RowMetaText variant="mono">
        12개
      </RowMetaText>
    ),
    actions: <TonalButton size="small">가져오기</TonalButton>,
  },
}

/** 템플릿 가져오기 창 목록 맨 앞의 "전체" 줄. 포인트 색으로 강조하고 썸네일 대신 층 아이콘, 꽉 찬 가져오기 버튼 */
export const TemplateAllRow: Story = {
  name: '템플릿 창 > 목록 > 전체 줄',
  args: {
    name: '전체 시리즈',
    description: undefined,
    highlighted: true,
    placeholderIcon: <LayersOutlinedIcon />,
    meta: (
      <RowMetaText variant="mono">
        92개
      </RowMetaText>
    ),
    actions: (
      <Button variant="contained" size="small">
        가져오기
      </Button>
    ),
  },
}

/** 템플릿 가져오기 확인 창에서 이미 있어서 제외되는 항목 목록. 오른쪽 칸 없음 */
export const TemplateExcludedRow: Story = {
  name: '템플릿 확인 창 > 제외 항목',
}

/** 템플릿 가져오기 확인 창의 전체 보기에서 이미 있어서 제외되는 항목. 이름에 취소선이 그어진다(설명은 (i) 툴팁) */
export const TemplateImportSkippedRow: Story = {
  name: '템플릿 가져오기 > 확인 창 > 제외 항목 줄',
  args: {
    struck: true,
  },
}

/** 관리자 템플릿 관리 목록의 템플릿 줄. 누르면 아래로 항목이 펼쳐지고, 펼친 동안 강조된다. 오른쪽에 상태 버튼과 수정 연필 */
export const AdminTemplateGroupRow: Story = {
  name: '관리자 템플릿 관리 > 목록 > 펼친 템플릿 줄',
  args: {
    name: '스텔라이브(StelLive)',
    description: undefined,
    highlighted: true,
    onClick: () => undefined,
    leading: <ExpandLessIcon color="primary" />,
    meta: <RowMetaText variant="mono">15개</RowMetaText>,
    actions: (
      <>
        <TonalButton size="small">다시 받기</TonalButton>
        <MutedIconButton size="small" aria-label="템플릿 수정">
          <EditOutlinedIcon fontSize="small" />
        </MutedIconButton>
      </>
    ),
  },
}

/** 관리자 템플릿 관리 목록에서 펼친 항목 줄 (어두운 묶음 안, 줄무늬 없음). 오른쪽에 수정 연필 */
export const AdminTemplateItemRow: Story = {
  name: '관리자 템플릿 관리 > 목록 > 펼친 항목 줄',
  args: {
    name: '아야츠노 유니',
    description: undefined,
    nested: true,
    actions: (
      <MutedIconButton size="small" aria-label="항목 수정">
        <EditOutlinedIcon fontSize="small" />
      </MutedIconButton>
    ),
  },
}
