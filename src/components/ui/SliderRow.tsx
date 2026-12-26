import Ionicons from '@expo/vector-icons/Ionicons';
import Slider from '@react-native-community/slider';
import { Pressable, StyleSheet, View } from 'react-native';

import { chartColors, colors, MIN_TOUCH_SIZE, spacing } from '@/theme';

import { AppText } from './AppText';

interface SliderRowProps {
  label: string;
  /** 현재 값을 사람이 읽는 형태로 (예: '62,000km') */
  valueText: string;
  /** 값 아래에 덧붙이는 설명 */
  hint?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  /** 드래그하는 동안 계속 불린다 */
  onChange: (value: number) => void;
  /** 손을 뗐을 때 한 번 불린다(무거운 계산은 여기서) */
  onChangeEnd?: (value: number) => void;
  /** −/+ 버튼으로 움직이는 양. 없으면 버튼을 그리지 않는다 */
  buttonStep?: number;
  minLabel?: string;
  maxLabel?: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function SliderRow({
  label,
  valueText,
  hint,
  value,
  min,
  max,
  step,
  onChange,
  onChangeEnd,
  buttonStep,
  minLabel,
  maxLabel,
}: SliderRowProps) {
  const nudge = (delta: number) => {
    const next = clamp(value + delta, min, max);
    onChange(next);
    onChangeEnd?.(next);
  };

  return (
    <View>
      <View style={styles.header}>
        <AppText variant="label" color="textSecondary">
          {label}
        </AppText>
        <AppText variant="h3">{valueText}</AppText>
      </View>
      {hint ? (
        <AppText variant="caption" color="textTertiary" align="right" style={styles.hint}>
          {hint}
        </AppText>
      ) : null}
      <View style={styles.sliderLine}>
        {buttonStep ? (
          <StepButton
            icon="remove"
            label={`${label} 줄이기`}
            disabled={value <= min}
            onPress={() => nudge(-buttonStep)}
          />
        ) : null}
        <Slider
          style={styles.slider}
          value={clamp(value, min, max)}
          minimumValue={min}
          maximumValue={max}
          step={step}
          onValueChange={onChange}
          onSlidingComplete={onChangeEnd}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={chartColors.singleTrack}
          thumbTintColor={colors.primary}
          accessibilityLabel={label}
          accessibilityValue={{ text: valueText }}
        />
        {buttonStep ? (
          <StepButton
            icon="add"
            label={`${label} 늘리기`}
            disabled={value >= max}
            onPress={() => nudge(buttonStep)}
          />
        ) : null}
      </View>
      {minLabel || maxLabel ? (
        <View style={[styles.rangeLabels, buttonStep ? styles.rangeLabelsInset : null]}>
          <AppText variant="caption" color="textTertiary">
            {minLabel}
          </AppText>
          <AppText variant="caption" color="textTertiary">
            {maxLabel}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

function StepButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: 'add' | 'remove';
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={4}
      style={({ pressed }) => [styles.stepButton, pressed ? styles.stepButtonPressed : null]}>
      <Ionicons name={icon} size={18} color={disabled ? colors.textDisabled : colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  hint: {
    marginTop: 2,
  },
  sliderLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  slider: {
    flex: 1,
    height: MIN_TOUCH_SIZE,
  },
  stepButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepButtonPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  rangeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -4,
  },
  rangeLabelsInset: {
    paddingHorizontal: 36 + spacing.sm,
  },
});
