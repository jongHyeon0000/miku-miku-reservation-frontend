import type { Meta, StoryObj } from '@storybook/react-vite'
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import { List, ListItemText, Typography } from '@mui/material'
import { GroupButton, InfoButton, InfoButtonSlot, RowMetaText, RowName, TextBox } from '@/app/category/common/style/CategoryRow.style'
import { Row } from '@/app/common/style/CommonLayout.style'
import { CompactRowBox } from '@/app/common/style/CommonList.style'
import { ThumbAvatar } from '@/app/common/style/CommonMedia.style'

/** 견본 이름은 실제로 쓰이는 곳(화면 > 위치 > 요소)이다. 분류 줄 스타일을 새로 쓰거나 쓰는 곳이 바뀌면 여기도 같이 고친다 */
const meta: Meta = {
  title: '분류/줄 스타일 [CategoryRow.style.tsx]',
}

export default meta

type Story = StoryObj

/**
 * 카테고리 관리 오른쪽 하위 목록의 한 줄(src/app/category/common/component/CategoryRow.tsx).
 * 위아래 여백이 RowBox 보다 좁은 줄에 이름 한 줄, 오른쪽에 설명 (i) 버튼. 설명이 없는 줄은 (i) 자리가 빈 칸이라 (i)가 같은 세로 줄에 선다
 */
export const CategoryRowLine: Story = {
  name: '카테고리 관리 > 우측 하위 목록 > 이름 줄과 (i)',
  render: () => (
    <div>
      <CompactRowBox>
        <ThumbAvatar size="md" variant="rounded">
          <ImageOutlinedIcon />
        </ThumbAvatar>
        <TextBox>
          <RowName>설명이 있는 분류</RowName>
        </TextBox>
        <Row>
          <InfoButton size="small" aria-label="설명">
            <InfoOutlinedIcon fontSize="small" />
          </InfoButton>
        </Row>
      </CompactRowBox>
      <CompactRowBox>
        <ThumbAvatar size="md" variant="rounded">
          <ImageOutlinedIcon />
        </ThumbAvatar>
        <TextBox>
          <RowName>설명이 없는 분류</RowName>
        </TextBox>
        <Row>
          <InfoButtonSlot size="small" disabled aria-hidden>
            <InfoOutlinedIcon fontSize="small" />
          </InfoButtonSlot>
        </Row>
      </CompactRowBox>
    </div>
  ),
}

/**
 * 템플릿 가져오기 창 목록의 이름 옆 개수(src/app/category/template/component/TemplateImportDialog.tsx).
 * 글꼴이 다른 이름과 개수의 글자 가운데가 맞는다
 */
export const TemplateRowMeta: Story = {
  name: '카테고리 관리 > 템플릿 가져오기 창 > 이름 옆 개수',
  render: () => (
    <CompactRowBox>
      <ThumbAvatar size="md" variant="rounded">
        <ImageOutlinedIcon />
      </ThumbAvatar>
      <TextBox>
        <RowName>샘플 템플릿</RowName>
        <RowMetaText variant="mono">
          10개
        </RowMetaText>
      </TextBox>
    </CompactRowBox>
  ),
}

/**
 * 카테고리 화면 왼쪽 상위 목록의 한 줄(src/app/category/common/component/CategoryGroupItem.tsx, 5개 축 공통).
 * 고른 상위는 포인트 색 글자와 한 단계 밝은 면으로 보인다
 */
export const CategoryGroupButton: Story = {
  name: '카테고리 > 좌측 > 상위 목록 줄',
  render: () => (
    <List disablePadding>
      <GroupButton selected>
        <ListItemText primary="고른 상위" />
        <Typography variant="caption" color="textSecondary">
          3
        </Typography>
      </GroupButton>
      <GroupButton>
        <ListItemText primary="고르지 않은 상위" />
        <Typography variant="caption" color="textSecondary">
          1
        </Typography>
      </GroupButton>
    </List>
  ),
}
