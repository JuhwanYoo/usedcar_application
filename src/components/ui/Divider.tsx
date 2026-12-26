import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';

/** 카드 안에서 묶음을 나누는 가는 선 */
export function Divider({ spacious }: { spacious?: boolean }) {
  return <View style={[styles.line, spacious ? styles.spacious : null]} />;
}

const styles = StyleSheet.create({
  line: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  spacious: {
    marginVertical: spacing.lg,
  },
});
