import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import FigureCategoryChip from '@/app/figure/component/common/FigureCategoryChip';
import { InfoChips, InfoGroup, InfoGroupStack, InfoRow } from '@/app/figure/style/FigureInfo.style';
import type { FigureDetail } from '@/app/figure/interface/common/FigureDetail';
import type { FigureFormOptions } from '@/app/figure/interface/form/FigureFormOptions';
import { findItemThumbnail } from '@/app/figure/utils/FigureUtils';
import { ColumnCard } from '@/app/common/style/CommonCard.style';
import { LabelText } from '@/app/common/style/CommonText.style';
import { Typography } from '@mui/material';
import { styled } from '@mui/material/styles';

interface FigureDetailInfoProps {
  /** 보여 줄 상품 */
  figure: FigureDetail;

  /** 분류 썸네일을 찾을 선택지 */
  options: FigureFormOptions;
}

/**
 * 상품 정보 구역. 이름, 분류(장르·캐릭터, 종류, 판매처, 제조사, 시리즈), 구매 링크(표시 전용).
 */
const FigureDetailInfo = ({ figure, options }: FigureDetailInfoProps) => {
  return (
    <ColumnCard>
      <FigureName variant="h5" component="h2">
        {figure.name}
      </FigureName>

      <InfoGroupStack>
        <InfoGroup>
          <InfoRow>
            <LabelText>장르·캐릭터</LabelText>
            <InfoChips>
              {figure.characters.map((character) => (
                <FigureCategoryChip
                  key={character.id}
                  name={character.name}
                  groupName={character.groupName}
                  thumbnailUrl={findItemThumbnail(options.characterGroups, character.id)}
                />
              ))}
            </InfoChips>
          </InfoRow>
        </InfoGroup>

        <InfoGroup>
          <InfoRow>
            <LabelText>종류</LabelText>
            <InfoChips>
              <FigureCategoryChip
                name={figure.productType.name}
                groupName={figure.productType.groupName}
                thumbnailUrl={findItemThumbnail(options.productTypeGroups, figure.productType.id)}
              />
            </InfoChips>
          </InfoRow>
        </InfoGroup>

        <InfoGroup>
          <InfoRow>
            <LabelText>판매처</LabelText>
            <InfoChips>
              <FigureCategoryChip
                name={figure.shop.name}
                groupName={figure.shop.groupName}
                thumbnailUrl={findItemThumbnail(options.shopGroups, figure.shop.id)}
              />
            </InfoChips>
          </InfoRow>
        </InfoGroup>

        <InfoGroup>
          <InfoRow>
            <LabelText>제조사</LabelText>
            <InfoChips>
              <FigureCategoryChip
                name={figure.maker.name}
                thumbnailUrl={findItemThumbnail(options.makerGroups, figure.maker.id)}
              />
            </InfoChips>
          </InfoRow>
        </InfoGroup>

        <InfoGroup>
          <InfoRow>
            <LabelText>시리즈</LabelText>
            <InfoChips>
              {figure.series.map((series) => (
                <FigureCategoryChip
                  key={series.id}
                  name={series.name}
                  thumbnailUrl={findItemThumbnail(options.seriesGroups, series.id)}
                />
              ))}
            </InfoChips>
          </InfoRow>
        </InfoGroup>
      </InfoGroupStack>

      <PurchaseLink href={figure.purchaseLink} target="_blank" rel="noopener noreferrer">
        <LinkOutlinedIcon fontSize="small" color="disabled" />
        <LinkText noWrap color="textSecondary">
          {figure.purchaseLink}
        </LinkText>
        <LinkAction>
          구매 페이지 열기
          <OpenInNewOutlinedIcon fontSize="inherit" />
        </LinkAction>
      </PurchaseLink>
    </ColumnCard>
  );
};

export default FigureDetailInfo;

/** ───────── styles ───────── */

const FigureName = styled(Typography)({
  fontSize: '1.625rem',
}) as typeof Typography;

/** 구매 링크 띠. 카드가 길어져도 맨 아래에 붙는다 */
const PurchaseLink = styled('a')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
  marginTop: 'auto',
  padding: theme.spacing(1.25, 2),
  color: theme.palette.text.secondary,
  textDecoration: 'none',
  border: `1px dashed ${theme.palette.divider}`,
  borderRadius: theme.shape.cardRadius,
  '&:hover': { borderColor: theme.palette.primary.main },
}));

const LinkText = styled(Typography)({
  flex: 1,
  minWidth: 0,
}) as typeof Typography;

const LinkAction = styled('span')(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: theme.spacing(0.5),
  color: theme.palette.primary.main,
  fontWeight: theme.typography.fontWeightBold,
  whiteSpace: 'nowrap',
}));
