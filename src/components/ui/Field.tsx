import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme';

import { AppText } from './AppText';

interface FieldProps {
  label: string;
  /** 이름 오른쪽에 보여줄 현재 값이나 보조 설명 */
  trailing?: string;
  children: ReactNode;
}

/** 입력 요소 위에 이름을 붙인 묶음 */
export function Field({ label, trailing, children }: FieldProps) {
  return (
    <View style={styles.field}>
      <View style={styles.header}>
        <AppText variant="label" color="textSecondary">
          {label}
        </AppText>
        {trailing ? (
          <AppText variant="label" weight="regular" color="textTertiary">
            {trailing}
          </AppText>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
});
