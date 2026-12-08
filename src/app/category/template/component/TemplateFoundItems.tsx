import { List, ListItemText, Tooltip, tooltipClasses, type TooltipProps } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import SubdirectoryArrowRightIcon from '@mui/icons-material/SubdirectoryArrowRight';
import { alpha, styled } from '@mui/material/styles';
import { Pill } from '@/app/common/style/CommonCard.style';
import { FilterColumn, FilterItem } from '@/app/common/style/CommonFilter.style';
import type { Template } from '@/app/category/template/interface/Template';

/** 목록 카드를 칩 왼쪽 끝보다 조금 더 왼쪽으로 내민다 (popper 의 offset: [가로, 세로]) */
const CARD_OFFSET = { name: 'offset', options: { offset: [-8, 0] } };

interface TemplateFoundItemsProps {
  /** 검색 결과의 템플릿 한 건 (이름과 검색된 항목을 쓴다) */
  template: Template;
}

/**
 * 템플릿 목록 줄 이름 옆(개수 뒤)의 "검색된 항목 n" 칩. 마우스를 올리면 아래로 "○○에서 검색된 항목" 목록이 열린다.
 * 목록은 필터 드롭다운과 같은 면, 선, 행(FilterColumn, FilterItem)이다. 항목 이름으로 걸리지 않은 템플릿은 아무것도 그리지 않는다.
 */
const TemplateFoundItems = ({ template }: TemplateFoundItemsProps) => {
  const matched = template.matched;

  if (matched === undefined) {
    return null;
  }

  const foundList = (
    <FoundCard>
      <FoundHead>
        <FoundTitle>{template.name}에서 검색된 항목</FoundTitle>
        <FoundCount>{matched.length}개</FoundCount>
      </FoundHead>
      <List disablePadding>
        {matched.map((itemName) => (
          <FilterItem key={itemName}>
            <FoundItemIcon />
            <FoundItemText primary={itemName} />
          </FilterItem>
        ))}
      </List>
    </FoundCard>
  );

  return (
    <FoundTooltip title={foundList} placement="bottom-start" slotProps={{ popper: { modifiers: [CARD_OFFSET] } }}>
      <FoundChip>
        <SearchIcon />
        검색된 항목 <b>{matched.length}</b>
      </FoundChip>
    </FoundTooltip>
  );
};

/** ───────── styles ───────── */

/** 툴팁의 회색 겉면을 비우고 칩과 조금 띄운다. 안의 목록 카드가 모양을 맡는다 */
const FoundTooltip = styled(({ className, ...props }: TooltipProps) => <Tooltip {...props} classes={{ popper: className }} />)(
  ({ theme }) => ({
    [`& .${tooltipClasses.tooltip}`]: {
      maxWidth: 'none',
      margin: 0,
      padding: 0,
      backgroundColor: 'transparent',
    },
    /* MUI 기본 간격(14px) 규칙보다 우선하도록 placement 클래스까지 붙인다 */
    [`&[data-popper-placement*="bottom"] .${tooltipClasses.tooltip}.${tooltipClasses.tooltipPlacementBottom}`]: {
      marginTop: theme.spacing(1),
    },
  }),
);

/** 분홍 테두리 칩. 글자, 줄 높이, 안쪽 여백은 MUI 작은 테두리 버튼(outlined small)과 같아 같은 줄 가져오기 버튼과 높이가 같다. 아이콘과 숫자는 글자를 따라간다. 마우스를 올리면 옅은 분홍 면과 진한 테두리 */
const FoundChip = styled(Pill)(({ theme }) => ({
  flexShrink: 0,
  gap: theme.spacing(0.75),
  padding: theme.spacing(0.375, 1.125),
  fontSize: '0.8125rem',
  lineHeight: theme.typography.button.lineHeight,
  color: theme.palette.secondary.main,
  border: `1px solid ${alpha(theme.palette.secondary.main, 0.45)}`,
  cursor: 'default',
  transition: theme.transitions.create(['background-color', 'border-color']),
  '&:hover': {
    backgroundColor: alpha(theme.palette.secondary.main, 0.12),
    borderColor: theme.palette.secondary.main,
  },
  '& .MuiSvgIcon-root': { fontSize: 'inherit' },
}));

/** 목록 카드. 필터 드롭다운 카드와 같은 면이고, 폭은 시안대로 고정해 긴 템플릿 이름은 첫 줄에서 줄인다 */
const FoundCard = styled(FilterColumn)(({ theme }) => ({
  width: theme.spacing(31),
}));

/** 목록 카드의 첫 줄. 여백은 아래 항목 줄(FilterItem)과 같아 글자 왼쪽 끝이 맞는다 (템플릿 이름이 길면 …로 줄이고 개수는 그대로 보인다) */
const FoundHead = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: theme.spacing(1.5),
  padding: theme.spacing(0.875, 1.5),
  borderBottom: `1px solid ${theme.palette.menuLine}`,
}));

const FoundTitle = styled('span')(({ theme }) => ({
  minWidth: 0,
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
  ...theme.typography.caption,
  color: theme.palette.text.secondary,
}));

const FoundCount = styled('span')(({ theme }) => ({
  flexShrink: 0,
  fontSize: theme.typography.caption.fontSize,
  color: theme.palette.secondary.main,
}));

/** 항목 이름 (줄 높이는 글자 줄만큼만, ListItemText 기본 위아래 여백을 없앤다) */
const FoundItemText = styled(ListItemText)({
  margin: 0,
});

const FoundItemIcon = styled(SubdirectoryArrowRightIcon)(({ theme }) => ({
  marginRight: theme.spacing(1),
  fontSize: '1rem',
  color: theme.palette.text.secondary,
}));

export default TemplateFoundItems;
