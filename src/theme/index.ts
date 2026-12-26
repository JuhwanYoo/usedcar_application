/**
 * 디자인 토큰. 색·간격·글자 크기는 화면에서 직접 숫자를 쓰지 말고 여기 값을 쓴다.
 */

import type { TextStyle } from 'react-native';

export const colors = {
  /** 화면 바탕 */
  background: '#F4F6F9',
  /** 카드·시트 바탕 */
  surface: '#FFFFFF',
  /** 카드 안에서 한 단계 눌러 보이는 영역 */
  surfaceMuted: '#F4F6F9',
  border: '#E5E8EC',
  borderStrong: '#C9CFD6',

  text: '#191F28',
  textSecondary: '#4E5968',
  textTertiary: '#5F6B7A',
  textDisabled: '#A7B0BA',

  primary: '#2370CD',
  primaryPressed: '#1B5CAD',
  /** 옅은 파랑 바탕 위에 올리는 글자색(대비 4.5:1 이상) */
  primaryInk: '#1B5CAD',
  primarySoft: '#E8F1FD',
  onPrimary: '#FFFFFF',

  /** 상태색: 글자와 아이콘을 함께 써서 색만으로 구분하지 않는다 */
  positive: '#0B6E2A',
  positiveSoft: '#E6F4EA',
  critical: '#C4262E',
  criticalSoft: '#FDECEC',
  warning: '#8A5300',
  warningSoft: '#FFF4DB',

  overlay: 'rgba(25, 31, 40, 0.45)',
} as const;

/**
 * 차트 색. 항목(보험료·자동차세…)마다 색이 고정되어 있고 순서로 돌려 쓰지 않는다.
 * 팔레트 검증: 밝기 대역·채도·색각 이상 구분(인접 ΔE 11.8)·일반 시야 구분 통과.
 * 주황·청록·노랑은 흰 바탕 대비가 3:1 미만이라 항상 이름과 금액을 글자로 함께 보여준다.
 */
export const chartColors = {
  insurance: '#257DE0',
  carTax: '#F47230',
  fuel: '#00B894',
  maintenance: '#F2A600',
  /** 단일 계열(시세 흐름·게이지) */
  single: '#257DE0',
  singleTrack: '#CCE3FD',
  grid: '#E7E7E7',
  axis: '#C2C2C2',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

/** 굵기는 fontWeight 가 아니라 글꼴 파일로 고른다(안드로이드에서 한글 굵기가 깨지지 않게) */
export const fonts = {
  regular: 'Pretendard-Regular',
  medium: 'Pretendard-Medium',
  semibold: 'Pretendard-SemiBold',
  bold: 'Pretendard-Bold',
} as const;

export type FontWeightName = keyof typeof fonts;

export const typography = {
  hero: { fontFamily: fonts.bold, fontSize: 38, lineHeight: 46, letterSpacing: -0.6 },
  display: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 36, letterSpacing: -0.4 },
  h1: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 32, letterSpacing: -0.3 },
  h2: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 28, letterSpacing: -0.2 },
  h3: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24, letterSpacing: -0.1 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17 },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

/** 넓은 화면(태블릿·웹)에서 본문이 지나치게 퍼지지 않도록 하는 최대 폭 */
export const CONTENT_MAX_WIDTH = 560;

/** 손가락으로 누르는 요소의 최소 크기 */
export const MIN_TOUCH_SIZE = 44;
