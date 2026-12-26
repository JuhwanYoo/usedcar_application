import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './AppText';

interface CardProps {
  children: ReactNode;
  /** 카드 위쪽 제목 */
  title?: string;
  /** 제목 아래 설명 */
  description?: string;
  /** 제목 오른쪽에 두는 요소(버튼 등) */
  action?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** 안쪽 여백을 없앤다(목록처럼 가장자리까지 채울 때) */
  flush?: boolean;
}

export function Card({ children, title, description, action, style, flush }: CardProps) {
  return (
    <View style={[styles.card, flush ? styles.flush : null, style]}>
      {title ? (
        <View style={[styles.header, flush ? styles.headerFlush : null]}>
          <View style={styles.headerText}>
            <AppText variant="h3" accessibilityRole="header">
              {title}
            </AppText>
            {description ? (
              <AppText variant="label" color="textTertiary" weight="regular" style={styles.description}>
                {description}
              </AppText>
            ) : null}
          </View>
          {action}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  flush: {
    padding: 0,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  headerFlush: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  headerText: {
    flex: 1,
  },
  description: {
    marginTop: 2,
  },
});
