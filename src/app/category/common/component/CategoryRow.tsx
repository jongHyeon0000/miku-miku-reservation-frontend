import type { ReactNode } from 'react';
import { Tooltip } from '@mui/material';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { InfoButton, InfoButtonSlot, RowName, RowThumb, StruckText, TextBox } from '@/app/category/common/style/CategoryRow.style';
import { Row } from '@/app/common/style/CommonLayout.style';
import { ClickableCompactRowBox, CompactRowBox, NestedRowBox } from '@/app/common/style/CommonList.style';
import { TooltipText } from '@/app/common/style/CommonTooltip.style';
import { imageUrl } from '@/app/common/utils/CommonUtils';

interface CategoryRowProps {
  /** 이름 */
  name: string;

  /** 설명. 오른쪽 (i) 버튼에 마우스를 올리면 툴팁으로 보인다. 없으면 (i) 자리만 비워 둔다 */
  description?: string;

  /** 썸네일 주소. 없으면 이미지 아이콘 */
  thumbnailUrl?: string;

  /** 줄 맨 왼쪽(썸네일 앞)에 둘 것 (선택 모드의 체크칸). 없으면 비어 있다 */
  leading?: ReactNode;

  /** 이름 바로 옆에 둘 것 (템플릿 목록의 개수와 검색된 항목 칩). 이름과 세로 가운데가 맞는다. 없으면 이름만 */
  meta?: ReactNode;

  /** 줄 오른쪽 (i) 버튼 뒤에 둘 것 (삭제 버튼, 기본 항목 칩, 가져오기 버튼 등). 없으면 (i)만 있다 */
  actions?: ReactNode;

  /** true 면 이름에 취소선을 긋는다 (가져올 때 제외되는 항목). 기본은 꺼짐 */
  struck?: boolean;

  /** true 면 줄 바탕, 이름, 썸네일을 포인트 색으로 강조한다 (템플릿 목록의 "전체" 줄). 기본은 꺼짐 */
  highlighted?: boolean;

  /** 썸네일이 없을 때 보일 아이콘. 없으면 이미지 아이콘 */
  placeholderIcon?: ReactNode;

  /** 줄을 눌렀을 때 (관리자 템플릿 목록의 펼치기). 있으면 줄 전체가 눌리는 모양이 된다. 없으면 누를 수 없다 */
  onClick?: () => void;

  /** true 면 펼친 묶음(NestedRowGroup) 안의 하위 줄 모양으로 그린다 (관리자 템플릿 목록의 항목). 기본은 꺼짐 */
  nested?: boolean;
}

/**
 * 줄 오른쪽 맨 앞의 설명 (i) 버튼. 툴팁은 버튼 왼쪽으로 열린다. 설명이 없으면 같은 크기의 빈 칸만 둔다
 * description: 툴팁에 보일 설명. 없으면 빈 칸
 */
const RowInfo = ({ description }: { description?: string }) => {
  if (!description) {
    return (
      <InfoButtonSlot size="small" disabled aria-hidden>
        <InfoOutlinedIcon fontSize="small" />
      </InfoButtonSlot>
    );
  }

  return (
    <Tooltip title={<TooltipText>{description}</TooltipText>} placement="left-start">
      <InfoButton size="small" aria-label="설명">
        <InfoOutlinedIcon fontSize="small" />
      </InfoButton>
    </Tooltip>
  );
};

/**
 * 분류 한 줄. 썸네일과 이름 한 줄을 보여 주고(highlighted 면 포인트 색으로 강조), 설명은 오른쪽 (i) 버튼의 툴팁으로만 보여 준다.
 * (i)는 모든 줄에서 같은 세로 줄에 서도록 설명이 없는 줄도 같은 크기의 빈 칸을 둔다. 이름 옆과 오른쪽 칸은 부르는 쪽이 정한다.
 * 5개 분류 축의 목록 줄과 템플릿 목록, 가져오기 때 제외되는 항목 목록, 관리자 템플릿 목록(누르는 줄, 펼친 하위 줄)이 같이 쓴다.
 */
const CategoryRow = ({
  name,
  description,
  thumbnailUrl,
  leading,
  meta,
  actions,
  struck = false,
  highlighted = false,
  placeholderIcon = <ImageOutlinedIcon />,
  onClick,
  nested = false,
}: CategoryRowProps) => {
  /* 줄 바탕: 하위 줄 > 누르는 줄 > 기본 줄 */
  let RowContainer = CompactRowBox;

  if (onClick) {
    RowContainer = ClickableCompactRowBox;
  }

  if (nested) {
    RowContainer = NestedRowBox;
  }

  return (
    <RowContainer highlighted={highlighted} onClick={onClick}>
      {leading}
      <RowThumb size="md" variant="rounded" src={imageUrl(thumbnailUrl)} highlighted={highlighted}>
        {placeholderIcon}
      </RowThumb>
      <TextBox>
        <RowName highlighted={highlighted}>
          <StruckText struck={struck}>{name}</StruckText>
        </RowName>
        {meta}
      </TextBox>
      <Row>
        <RowInfo description={description} />
        {actions}
      </Row>
    </RowContainer>
  );
};

export default CategoryRow;
