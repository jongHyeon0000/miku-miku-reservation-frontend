import type { CSSProperties } from 'react'
import { createTheme } from '@mui/material/styles'

/**
* 색, 폰트, 둥근 정도는 이 파일에서만 정한다.
* 컴포넌트에서는 hex를 직접 쓰지 않고 theme.palette 를 참조한다.
*/

declare module '@mui/material/styles' {
  interface Shape {
    /** 카드, 띠, 입력 영역처럼 면 단위의 모서리 */
    cardRadius: number
    /** 알약(칩, 배지)의 모서리 */
    pillRadius: number
  }
  interface ShapeOptions {
    cardRadius?: number
    pillRadius?: number
  }
  interface Palette {
    /** 카드, 입력창처럼 면 위에 한 단계 올라온 면 */
    surfaceRaised: string
    /** 면 안쪽을 나누는 옅은 선 */
    lineSubtle: string
    /** 목록 머리말처럼 면보다 한 단계 푹 꺼진 면 */
    surfaceSunken: string
    /** 줄무늬 목록의 홀수 줄 */
    rowStripe: string
    /** 줄무늬 목록의 짝수 줄 */
    rowStripeAlt: string
    /** 줄무늬 목록에서 마우스를 올린 줄 */
    rowHover: string
    /** 필터 드롭다운 카드(상위 목록). 화면 배경보다 확실히 밝다 */
    menuSurface: string
    /** 필터 드롭다운의 하위 목록 카드. 상위보다 한 단계 밝다 */
    menuSurfaceSub: string
    /** 필터 드롭다운 카드의 테두리 */
    menuLine: string
    /** 필터 드롭다운에서 열려 있는 상위 행 */
    menuOpen: string
    /** 필터 드롭다운에서 마우스를 올린 행 */
    menuHover: string
  }
  interface PaletteOptions {
    surfaceRaised?: string
    lineSubtle?: string
    surfaceSunken?: string
    rowStripe?: string
    rowStripeAlt?: string
    rowHover?: string
    menuSurface?: string
    menuSurfaceSub?: string
    menuLine?: string
    menuOpen?: string
    menuHover?: string
  }
  interface TypographyVariants {
    /** 가격, 날짜, 라벨처럼 숫자를 또렷하게 보여 줄 때 */
    mono: CSSProperties
    /** 칩, 개수, 작은 안내처럼 본문(body2)보다 한 단계 작은 글자 (크기만 정한다) */
    meta: CSSProperties
    /** 강조 글자(Highlight)의 굵기. Medium(500)과 Bold(700) 사이 */
    fontWeightSemiBold: number
  }
  interface TypographyVariantsOptions {
    mono?: CSSProperties
    meta?: CSSProperties
    fontWeightSemiBold?: number
  }
  interface Theme {
    /** 포인트 색을 옅게 깔 때의 투명도 단계. alpha(색, theme.tint.xxx) 로 쓴다 */
    tint: Tint
    /** 목록 줄의 위아래 여백 단계 (theme.spacing 칸 수) */
    rowPadding: RowPadding
    /** 목록 줄의 최소 높이(px). 줄 안 내용(칩, 아이콘 버튼)이 달라도 같은 높이로 선다 */
    rowMinHeight: RowMinHeight
    /** 요소 사이 간격 단계 (theme.spacing 칸 수). Row, ColumnStack 의 space 로 고른다 */
    space: Space
  }
  interface ThemeOptions {
    space?: Space
    tint?: Tint
    rowPadding?: RowPadding
    rowMinHeight?: RowMinHeight
  }
}

/** 투명도 단계. 이 밖의 값을 새로 쓰지 않는다 */
interface Tint {
  /** 옅은 바탕 (선택한 칸, 강조 줄, 끌어 놓을 자리) */
  soft: number
  /** 옅은 바탕에 마우스를 올렸을 때 */
  softHover: number
  /** 은은한 버튼 바탕 (TonalButton, 고른 쪽 번호, 켜진 에디터 버튼) */
  tonal: number
  /** 은은한 버튼에 마우스를 올렸을 때 */
  tonalHover: number
  /** 색 테두리 (점선 추가 칸, 검색된 항목 칩) */
  line: number
  /** 그림 위 덮개 (썸네일 위 버튼 바탕) */
  scrim: number
  /** 그림 위 덮개에 마우스를 올렸을 때 */
  scrimHover: number
}

/** 요소 사이 간격 단계 (theme.spacing 칸 수). 이 밖의 간격을 새로 쓰지 않는다 */
interface Space {
  /** 간격 없음 */
  none: number
  /** 아주 좁게 (4px) */
  xs: number
  /** 좁게 (8px) */
  sm: number
  /** 보통 (12px) */
  md: number
  /** 넓게 (16px, 카드 사이) */
  lg: number
  /** 아주 넓게 (24px) */
  xl: number
}

/** 목록 줄 최소 높이(px) */
interface RowMinHeight {
  /** 좁은 줄 (이름 한 줄 + 칩이나 작은 아이콘 버튼). 관리자 탭 목록 확정 시안 기준 */
  compact: number
}

/** 목록 줄 위아래 여백 단계 (theme.spacing 칸 수) */
interface RowPadding {
  /** 보통 줄 (RowBox: 글과 버튼이 섞인 줄) */
  normal: number
  /** 좁은 줄 (이름 한 줄짜리: 분류 줄, 끌기 줄) */
  compact: number
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    mono: true
    meta: true
  }
}

const FONT_BODY = '"Noto Sans KR", "Apple SD Gothic Neo", sans-serif'
const FONT_DISPLAY = '"Do Hyeon", "Noto Sans KR", sans-serif'
const FONT_MONO = '"JetBrains Mono", "Noto Sans KR", monospace'

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#e8b654', contrastText: '#100e1a' },
    secondary: { main: '#ff8fb3', contrastText: '#100e1a' },
    success: { main: '#7fd9a8', contrastText: '#100e1a' },
    warning: { main: '#f0a857', contrastText: '#100e1a' },
    error: { main: '#e8735f', contrastText: '#100e1a' },
    text: { primary: '#f1eefc', secondary: '#948db2' },
    background: { default: '#100e1a', paper: '#1b1830' },
    divider: '#3a3260',
    surfaceRaised: '#241f3d',
    lineSubtle: '#2a2548',
    surfaceSunken: '#0f0d1c',
    rowStripe: '#272145',
    rowStripeAlt: '#1f1a38',
    rowHover: '#322b58',
    menuSurface: '#2b2552',
    menuSurfaceSub: '#3a3270',
    menuLine: '#6a5fb0',
    menuOpen: '#453c85',
    menuHover: '#4a418f',
  },
  shape: { borderRadius: 8, cardRadius: 12, pillRadius: 999 },
  tint: { soft: 0.12, softHover: 0.18, tonal: 0.26, tonalHover: 0.38, line: 0.5, scrim: 0.75, scrimHover: 0.95 },
  rowPadding: { normal: 1.5, compact: 1 },
  rowMinHeight: { compact: 49 },
  space: { none: 0, xs: 0.5, sm: 1, md: 1.5, lg: 2, xl: 3 },
  typography: {
    fontFamily: FONT_BODY,
    h1: { fontFamily: FONT_DISPLAY, fontWeight: 400 },
    h2: { fontFamily: FONT_DISPLAY, fontWeight: 400 },
    h3: { fontFamily: FONT_DISPLAY, fontWeight: 400 },
    h4: { fontFamily: FONT_DISPLAY, fontWeight: 400 },
    h5: { fontFamily: FONT_DISPLAY, fontWeight: 400 },
    h6: { fontFamily: FONT_DISPLAY, fontWeight: 400 },
    button: { fontWeight: 500, textTransform: 'none' },
    mono: { fontFamily: FONT_MONO, fontSize: '0.875rem', letterSpacing: '0.02em' },
    meta: { fontSize: '0.8125rem' },
    fontWeightSemiBold: 600,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { minHeight: '100vh' },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: 'none' } },
    },
    MuiCard: {
      styleOverrides: { root: { borderRadius: 12 } },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 16 } },
    },
  },
})

export default theme
