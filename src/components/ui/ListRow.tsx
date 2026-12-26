import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme';

import { AppText, type TextColor } from './AppText';

interface ListRowProps {
  label: string;
  value: string;
  /** 이름 아래 작은 설명 */
  sub?: string;
  /** 값 아래 작은 설명 */
  valueSub?: string;
  /** 차트 색과 짝을 맞추는 색 점. 글자는 색을 입히지 않는다 */
  swatch?: string;
  /** 합계처럼 강조할 줄 */
  strong?: boolean;
  valueColor?: TextColor;
}

/** 이름 — 값 한 줄 */
export function ListRow({ label, value, sub, valueSub, swatch, strong, valueColor }: ListRowProps) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label} ${value}${valueSub ? `, ${valueSub}` : ''}`}>
      <View style={styles.left}>
        {swatch ? <View style={[styles.swatch, { backgroundColor: swatch }]} /> : null}
        <View style={styles.leftText}>
          <AppText variant="body" weight={strong ? 'semibold' : 'regular'} color={strong ? 'text' : 'textSecondary'}>
            {label}
          </AppText>
          {sub ? (
            <AppText variant="caption" color="textTertiary" style={styles.sub}>
              {sub}
            </AppText>
          ) : null}
        </View>
      </View>
      <View style={styles.right}>
        <AppText
          variant={strong ? 'h3' : 'body'}
          weight={strong ? 'bold' : 'semibold'}
          color={valueColor ?? 'text'}
          align="right">
          {value}
        </AppText>
        {valueSub ? (
          <AppText variant="caption" color="textTertiary" align="right" style={styles.sub}>
            {valueSub}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  leftText: {
    flex: 1,
  },
  swatch: {
    width: 10,
    height: 10,
    borderRadius: 3,
    marginTop: 6,
  },
  right: {
    alignItems: 'flex-end',
    flexShrink: 0,
    maxWidth: '60%',
  },
  sub: {
    marginTop: 1,
  },
});
