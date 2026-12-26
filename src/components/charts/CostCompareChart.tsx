import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { formatWonAsManwon } from '@/domain/format';
import { chartColors, colors, radius, spacing } from '@/theme';

import type { BarSegment } from './SegmentedBar';

export interface CostCompareItem {
  key: string;
  title: string;
  subtitle: string;
  segments: BarSegment[];
}

interface CostCompareChartProps {
  items: CostCompareItem[];
}

/** 가장 긴 막대가 차지하는 폭. 나머지는 막대 끝의 합계 글자 자리 */
const BAR_MAX_PERCENT = 72;

/**
 * 차량별 연간 유지비를 항목별로 쌓아 비교하는 가로 막대.
 * 모든 막대가 같은 눈금(0에서 시작)을 쓰고, 합계는 막대 끝에 글자로 적는다.
 * 막대를 누르면 항목별 금액이 펼쳐진다.
 */
export function CostCompareChart({ items }: CostCompareChartProps) {
  const [openKey, setOpenKey] = useState<string | null>(null);

  const totals = items.map((item) => item.segments.reduce((sum, segment) => sum + segment.value, 0));
  const maxTotal = Math.max(1, ...totals);
  const legend = items[0]?.segments ?? [];

  return (
    <View>
      <View style={styles.legend}>
        {legend.map((segment) => (
          <View key={segment.key} style={styles.legendItem}>
            <View style={[styles.swatch, { backgroundColor: segment.color }]} />
            <AppText variant="caption" color="textSecondary">
              {segment.label}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.rows}>
        {items.map((item, index) => {
          const total = totals[index];
          const open = openKey === item.key;
          const visible = item.segments.filter((segment) => segment.value > 0);
          return (
            <Pressable
              key={item.key}
              onPress={() => setOpenKey(open ? null : item.key)}
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              accessibilityLabel={`${item.title} ${item.subtitle}, 연간 유지비 ${formatWonAsManwon(total)}`}
              accessibilityHint="누르면 항목별 금액을 보여줍니다"
              style={({ pressed }) => [styles.row, pressed ? styles.rowPressed : null]}>
              <View style={styles.rowTitle}>
                <AppText variant="label" weight="semibold" numberOfLines={1} style={styles.rowTitleText}>
                  {item.title}
                </AppText>
                <AppText variant="caption" color="textTertiary" numberOfLines={1}>
                  {item.subtitle}
                </AppText>
              </View>

              <View style={styles.barLine}>
                <View style={[styles.bar, { width: `${(total / maxTotal) * BAR_MAX_PERCENT}%` }]}>
                  {/* style 안에서 `.value` 를 직접 읽으면 reanimated 의 개발용 검사가 경고를 내서, 미리 꺼내 쓴다 */}
                  {visible.map(({ key, value, color }, segmentIndex) => (
                    <View
                      key={key}
                      style={[
                        styles.segment,
                        { flex: value, backgroundColor: color },
                        segmentIndex === visible.length - 1 ? styles.segmentEnd : null,
                      ]}
                    />
                  ))}
                </View>
                <AppText variant="label" weight="semibold" style={styles.total}>
                  연 {formatWonAsManwon(total)}
                </AppText>
              </View>

              {open ? (
                <View style={styles.detail}>
                  {item.segments.map((segment) => (
                    <View key={segment.key} style={styles.detailItem}>
                      <View style={[styles.swatch, { backgroundColor: segment.color }]} />
                      <AppText variant="caption" color="textSecondary" style={styles.detailLabel}>
                        {segment.label}
                      </AppText>
                      <AppText variant="caption" weight="semibold" tabular>
                        {formatWonAsManwon(segment.value)}
                      </AppText>
                    </View>
                  ))}
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.md,
    rowGap: spacing.xs,
    marginBottom: spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  swatch: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  rows: {
    gap: spacing.sm,
    borderLeftWidth: 1,
    borderLeftColor: chartColors.axis,
  },
  row: {
    paddingVertical: spacing.xs,
    paddingRight: spacing.xs,
    borderRadius: radius.sm,
  },
  rowPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  rowTitle: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
    paddingLeft: spacing.sm,
    marginBottom: spacing.xs,
  },
  rowTitleText: {
    flexShrink: 1,
  },
  barLine: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bar: {
    flexDirection: 'row',
    height: 20,
    gap: 2,
  },
  segment: {
    minWidth: 3,
  },
  segmentEnd: {
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
  },
  total: {
    marginLeft: spacing.sm,
  },
  detail: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.lg,
    rowGap: spacing.xs,
    paddingLeft: spacing.sm,
    marginTop: spacing.sm,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailLabel: {
    marginRight: 2,
  },
});
