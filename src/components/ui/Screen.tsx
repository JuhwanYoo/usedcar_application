import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, CONTENT_MAX_WIDTH, spacing } from '@/theme';

import { AppText } from './AppText';

interface ScreenProps {
  children: ReactNode;
  /** 화면 맨 위 큰 제목. 탭 화면처럼 헤더가 없는 화면에서 쓴다 */
  title?: string;
  subtitle?: string;
  /** 제목 오른쪽 요소 */
  titleAction?: ReactNode;
  /** 위쪽 안전 영역만큼 띄운다(헤더가 없는 화면) */
  safeTop?: boolean;
  /** 아래쪽 안전 영역만큼 띄운다(탭 바가 없는 화면) */
  safeBottom?: boolean;
  /** 스크롤 영역 아래에 고정되는 요소(버튼 등) */
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

/** 스크롤되는 기본 화면 틀 */
export function Screen({
  children,
  title,
  subtitle,
  titleAction,
  safeTop,
  safeBottom,
  footer,
  contentStyle,
  testID,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root} testID={testID}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: (safeTop ? insets.top : 0) + spacing.lg },
          { paddingBottom: (safeBottom && !footer ? insets.bottom : 0) + spacing.xxxl },
        ]}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}>
        <View style={[styles.inner, contentStyle]}>
          {title ? (
            <ScreenTitle title={title} subtitle={subtitle} action={titleAction} />
          ) : null}
          {children}
        </View>
      </ScrollView>
      {footer ? (
        <View style={[styles.footer, { paddingBottom: (safeBottom ? insets.bottom : 0) + spacing.md }]}>
          <View style={styles.footerInner}>{footer}</View>
        </View>
      ) : null}
    </View>
  );
}

interface ScreenTitleProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function ScreenTitle({ title, subtitle, action }: ScreenTitleProps) {
  return (
    <View style={styles.titleRow}>
      <View style={styles.titleText}>
        <AppText variant="h1" accessibilityRole="header">
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="body" color="textTertiary" style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
  },
  inner: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    gap: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.xs,
    marginBottom: spacing.xs,
  },
  titleText: {
    flex: 1,
  },
  subtitle: {
    marginTop: 2,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  footerInner: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  },
});
