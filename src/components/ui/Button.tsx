import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, MIN_TOUCH_SIZE, radius, spacing } from '@/theme';

import { AppText, type TextColor } from './AppText';

type IconName = keyof typeof Ionicons.glyphMap;

interface ButtonProps {
  label: string;
  onPress: () => void;
  /** primary: 화면의 주요 동작 / secondary: 보조 동작 / ghost: 글자만 */
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'md' | 'sm';
  icon?: IconName;
  /** 아이콘을 글자 뒤에 둔다 */
  iconAfter?: boolean;
  disabled?: boolean;
  /** 가로를 꽉 채운다 */
  block?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const TEXT_COLOR: Record<NonNullable<ButtonProps['variant']>, TextColor> = {
  primary: 'onPrimary',
  secondary: 'primaryInk',
  ghost: 'primaryInk',
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconAfter,
  disabled,
  block,
  accessibilityHint,
  style,
  testID,
}: ButtonProps) {
  const textColor: TextColor = disabled ? 'textDisabled' : TEXT_COLOR[variant];
  const iconNode = icon ? (
    <Ionicons name={icon} size={size === 'md' ? 18 : 16} color={colors[textColor]} />
  ) : null;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      hitSlop={size === 'sm' ? 6 : 0}
      style={({ pressed }) => [
        styles.base,
        size === 'md' ? styles.md : styles.sm,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'ghost' && styles.ghost,
        pressed && variant === 'primary' && styles.primaryPressed,
        pressed && variant !== 'primary' && styles.softPressed,
        disabled && variant === 'primary' && styles.primaryDisabled,
        disabled && variant === 'secondary' && styles.secondaryDisabled,
        block && styles.block,
        style,
      ]}>
      <View style={styles.content}>
        {iconAfter ? null : iconNode}
        <AppText variant={size === 'md' ? 'body' : 'label'} weight="semibold" color={textColor}>
          {label}
        </AppText>
        {iconAfter ? iconNode : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  md: {
    minHeight: 52,
    paddingHorizontal: spacing.xl,
  },
  sm: {
    minHeight: MIN_TOUCH_SIZE - 8,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  primaryPressed: {
    backgroundColor: colors.primaryPressed,
  },
  primaryDisabled: {
    backgroundColor: colors.border,
  },
  secondary: {
    backgroundColor: colors.primarySoft,
  },
  secondaryDisabled: {
    backgroundColor: colors.surfaceMuted,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  softPressed: {
    opacity: 0.6,
  },
  block: {
    alignSelf: 'stretch',
  },
});
