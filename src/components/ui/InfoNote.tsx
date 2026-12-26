import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

interface InfoNoteProps {
  children: ReactNode;
  /** info: 일반 안내 / warning: 꼭 알아야 할 주의 */
  tone?: 'info' | 'warning';
}

/** 추정치 안내처럼 본문보다 한 단계 낮은 설명 상자 */
export function InfoNote({ children, tone = 'info' }: InfoNoteProps) {
  const isWarning = tone === 'warning';
  return (
    <View style={[styles.box, isWarning ? styles.warning : null]}>
      <Ionicons
        name={isWarning ? 'alert-circle-outline' : 'information-circle-outline'}
        size={18}
        color={isWarning ? colors.warning : colors.textTertiary}
        style={styles.icon}
      />
      <AppText variant="label" weight="regular" color={isWarning ? 'warning' : 'textSecondary'} style={styles.text}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  warning: {
    backgroundColor: colors.warningSoft,
  },
  icon: {
    marginTop: 1,
  },
  text: {
    flex: 1,
    lineHeight: 19,
  },
});
