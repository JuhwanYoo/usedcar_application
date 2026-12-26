import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { colors, fonts, radius, spacing } from '@/theme';

import { AppText } from './AppText';

interface NumberFieldProps {
  label: string;
  /** 값 뒤에 붙는 단위 (예: '원/L') */
  unit: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}

/**
 * 숫자 한 개를 직접 입력하는 줄.
 * 입력하는 동안에는 글자를 그대로 두고, 입력을 마치면 범위 안의 정수로 맞춰서 반영한다.
 */
export function NumberField({ label, unit, value, min, max, onChange }: NumberFieldProps) {
  // 편집 중인 글자. 편집 중이 아니면 null 이고 저장된 값을 보여준다
  const [text, setText] = useState<string | null>(null);

  const commit = () => {
    if (text === null) return;
    const parsed = Number(text.replace(/[^0-9.]/g, ''));
    if (text.trim() !== '' && Number.isFinite(parsed)) {
      onChange(Math.round(Math.min(max, Math.max(min, parsed))));
    }
    setText(null);
  };

  return (
    <View style={styles.row}>
      <AppText variant="body" color="textSecondary" style={styles.label}>
        {label}
      </AppText>
      <View style={styles.inputBox}>
        <TextInput
          value={text ?? String(value)}
          onChangeText={setText}
          onFocus={() => setText(String(value))}
          onBlur={commit}
          onSubmitEditing={commit}
          keyboardType="number-pad"
          inputMode="numeric"
          returnKeyType="done"
          maxLength={6}
          selectTextOnFocus
          style={styles.input}
          accessibilityLabel={`${label} 단가, 단위 ${unit}`}
        />
        <AppText variant="label" weight="regular" color="textTertiary">
          {unit}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  label: {
    flex: 1,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  input: {
    width: 64,
    minHeight: 42,
    paddingVertical: 0,
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.text,
    textAlign: 'right',
  },
});
