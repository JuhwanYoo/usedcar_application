import { Platform, Text, type TextProps, type TextStyle } from 'react-native';

import { colors, fonts, typography, type FontWeightName, type TypographyVariant } from '@/theme';

export type TextColor =
  | 'text'
  | 'textSecondary'
  | 'textTertiary'
  | 'textDisabled'
  | 'primary'
  | 'primaryInk'
  | 'onPrimary'
  | 'positive'
  | 'critical'
  | 'warning';

/**
 * 한글이 단어 중간에서 끊기지 않게 한다('자\n동차세' → '자동차세').
 * 웹은 CSS word-break, iOS 는 lineBreakStrategyIOS 로 처리한다. (안드로이드는 시스템 기본 동작을 따른다)
 */
const keepWords = Platform.OS === 'web' ? ({ wordBreak: 'keep-all' } as TextStyle) : null;

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: TextColor;
  /** 기본 굵기 대신 쓸 굵기 */
  weight?: FontWeightName;
  align?: TextStyle['textAlign'];
  /** 숫자 폭을 고정한다(표처럼 세로로 줄을 맞출 때) */
  tabular?: boolean;
}

/**
 * 앱의 모든 글자는 이 컴포넌트로 그린다(Pretendard 글꼴과 글자 크기 체계를 강제).
 */
export function AppText({
  variant = 'body',
  color = 'text',
  weight,
  align,
  tabular,
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      maxFontSizeMultiplier={1.3}
      lineBreakStrategyIOS="hangul-word"
      {...rest}
      style={[
        keepWords,
        typography[variant],
        { color: colors[color] },
        weight ? { fontFamily: fonts[weight] } : null,
        align ? { textAlign: align } : null,
        tabular ? { fontVariant: ['tabular-nums'] } : null,
        style,
      ]}
    />
  );
}
