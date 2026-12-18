import { Box } from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { styled } from '@mui/material/styles';

/**
 * 템플릿 신청 안내 (글 쓰기, 수정에서 템플릿 신청 탭을 골랐을 때 탭·제목 줄 아래).
 * 무엇을 어떻게 신청하면 되는지와 처리 방식을 알려 준다. 문구는 프론트 고정 문구다.
 */
const PostTemplateRequestNotice = () => {
  return (
    <NoticeBox>
      <InfoOutlinedIcon color="primary" fontSize="small" />
      <NoticeTitle>신청 전 꼭 읽어주세요</NoticeTitle>
      <NoticeList>
        <li>
          <Head>이런 신청도 괜찮아요...ㅎㅎ</Head>
          <SubList>
            <li>"트릭컬 추가될때까지 숨참음ㅇㅇ"</li>
            <li>"아니최초의신디사이저이자우타우역사상GOAT카사네테토가없다고????"</li>
            <li>"우리 애기 프사가 1세대껀데 눈에 파상풍걸릴거같아요;;; 교체안되나요ㅠ"</li>
            <li>"한국에서 누가 XXX라고부름?(기분나쁨)"</li>
          </SubList>
        </li>
        <li>
          <Head>하지만 이렇게 정리해서 주시면 훨씬 정확하고 빨리 등록돼요.</Head>
          <SubList>
            <li>분류: 장르·캐릭터</li>
            <li>이름: 보컬로이드 / 카사네 테토</li>
            <li>나무위키 주소: https://namu.wiki/w/카사네 테토</li>
          </SubList>
          <NoteLine>양이 많다면 꼭 정리해서 요청할 필요는 없어요.</NoteLine>
          <NoteLine>그러나 장르 이해도 없이 추가될 가능성이 높아요.</NoteLine>
          <NoteLine>오시는 직접 챙겨주세요...</NoteLine>
        </li>
        <li>
          <Head>나무위키 주소가 없으면 사진은 등록되지 않아요. 마이너 장르는 직접 사진을 첨부해서 꼭 챙겨주세요.</Head>
        </li>
        <li>
          <Head>
            분류(장르·캐릭터, 시리즈, 제조사, 판매처, 종류 중 하나)를 명시하지 않으면 관리자가 앱 기준에 맞춰 임의로 추가하거나, 댓글로 다시 요청해야
            해서 늦어질 수 있어요.
          </Head>
        </li>
        <li>
          <Head>모든 신청은 관리자가 검토한 뒤 반영해요.</Head>
        </li>
        <li>
          <Head>문의사항 및 처리결과는 댓글로 소통해요. 갑자기 없어지면 그대로 요청이 잊혀질 수 있어요.</Head>
        </li>
        <li>
          <Head>이미 등록된 항목 삭제는 기본적으론 받지 않아요. 논란이나 퇴출 등 "주류 팬덤의 의견이 일치하는" 이슈가 발생하면 상황에 따라 제거 될 수 있어요. </Head>
        </li>
      </NoticeList>
    </NoticeBox>
  );
};

export default PostTemplateRequestNotice;

/**
 * 안내 블록. 카드보다 한 단계 밝은 면에 옅은 선이고, 2열 grid 로 1행은 (i) 아이콘과 제목, 2행은 목록이다.
 * 아이콘과 제목이 같은 행이라 제목 크기가 바뀌어도 아이콘이 제목 줄 가운데에 오고, 목록은 제목과 같은 세로선에서 시작한다.
 */
const NoticeBox = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  alignItems: 'center',
  columnGap: theme.spacing(1.5),
  rowGap: theme.spacing(0.5),
  padding: theme.spacing(2),
  backgroundColor: theme.palette.surfaceRaised,
  border: `1px solid ${theme.palette.lineSubtle}`,
  borderRadius: theme.shape.borderRadius,
  ...theme.typography.body2,
}));

const NoticeTitle = styled('b')(({ theme }) => ({
  color: theme.palette.primary.main,
  fontWeight: theme.typography.fontWeightBold,
  fontSize: theme.typography.body1.fontSize,
}));

/** 큰 항목 목록 (점). 2행 오른쪽 칸에 놓이고, 항목 사이를 조금 띄운다 */
const NoticeList = styled('ul')(({ theme }) => ({
  gridColumn: 2,
  margin: 0,
  paddingLeft: theme.spacing(2.25),
  color: theme.palette.text.secondary,
  '& > li + li': { marginTop: theme.spacing(0.5) },
}));

/** 큰 항목의 글자 (굵게). 색과 크기는 목록을 따른다 */
const Head = styled('b')(({ theme }) => ({
  fontWeight: theme.typography.fontWeightBold,
}));

/** 큰 항목 아래의 예시 목록 (- 표시) */
const SubList = styled('ul')(({ theme }) => ({
  margin: 0,
  paddingLeft: theme.spacing(2.25),
  listStyle: '"- "',
}));

/** 큰 항목 아래의 보충 줄 */
const NoteLine = styled('span')(({ theme }) => ({
  display: 'block',
  color: theme.palette.text.disabled,
}));
