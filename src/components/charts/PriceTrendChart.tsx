import { useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { formatManwon, formatNumber } from '@/domain/format';
import type { PriceProjectionPoint } from '@/domain/price';
import { chartColors, colors, spacing } from '@/theme';

interface PriceTrendChartProps {
  /** 현재(0년)부터 순서대로 */
  points: PriceProjectionPoint[];
}

const HEIGHT = 196;
const PAD_TOP = 30;
const PAD_BOTTOM = 26;
const GUTTER_LEFT = 44;
const PAD_RIGHT = 22;
/** 값 라벨 한 개가 차지할 수 있는 최대 폭·높이와, 선에서 띄우는 간격 */
const LABEL_WIDTH = 76;
const LABEL_HEIGHT = 20;
const LABEL_GAP = 7;

/** 눈금 간격으로 쓰기 좋은 수(1·2·2.5·5 × 10ⁿ)로 올림 */
function niceStep(rough: number): number {
  const exponent = Math.pow(10, Math.floor(Math.log10(Math.max(rough, 1))));
  const fraction = rough / exponent;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
  return nice * exponent;
}

function describeChange(current: number, future: number): string {
  const diff = future - current;
  if (diff === 0) return '지금과 같음';
  return `지금보다 ${formatManwon(Math.abs(diff))} ${diff < 0 ? '낮음' : '높음'}`;
}

/**
 * 앞으로의 예상 시세 흐름. 선 하나짜리 그래프라 범례는 없고, 처음과 끝 값만 그래프에 직접 적는다.
 * 점을 누르거나 마우스를 올리면 그 해의 값을 위쪽 문장으로 읽어준다. 아래 표에 모든 값이 있다.
 */
export function PriceTrendChart({ points }: PriceTrendChartProps) {
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  const onLayout = (event: LayoutChangeEvent) => {
    const next = Math.round(event.nativeEvent.layout.width);
    if (next !== width) setWidth(next);
  };

  if (points.length < 2) return null;

  const first = points[0];
  const last = points[points.length - 1];
  const activeIndex = active !== null && active < points.length ? active : null;
  const activePoint = activeIndex !== null ? points[activeIndex] : null;

  const maxValue = Math.max(...points.map((point) => point.estimateManwon));
  const step = niceStep(maxValue / 3);
  const yMax = Math.max(step, Math.ceil(maxValue / step) * step);
  const ticks: number[] = [];
  for (let value = 0; value <= yMax + step / 2; value += step) ticks.push(value);

  const plotLeft = GUTTER_LEFT;
  const plotRight = Math.max(plotLeft + 1, width - PAD_RIGHT);
  const plotTop = PAD_TOP;
  const plotBottom = HEIGHT - PAD_BOTTOM;
  const innerWidth = plotRight - plotLeft;
  const sliceWidth = innerWidth / (points.length - 1);

  const xAt = (index: number) => plotLeft + sliceWidth * index;
  const yAt = (value: number) => plotBottom - (value / yMax) * (plotBottom - plotTop);

  /** 꺾은선 위 임의의 x 위치에서의 y (점 사이는 직선) */
  const lineYAtX = (x: number) => {
    const position = Math.min(points.length - 1, Math.max(0, (x - plotLeft) / sliceWidth));
    const lower = Math.floor(position);
    const upper = Math.min(points.length - 1, lower + 1);
    const from = yAt(points[lower].estimateManwon);
    const to = yAt(points[upper].estimateManwon);
    return from + (to - from) * (position - lower);
  };

  /** x 구간 [from, to] 에서 선이 가장 높이 올라간 지점의 y */
  const lineTopBetween = (from: number, to: number) => {
    let top = Math.min(lineYAtX(from), lineYAtX(to));
    points.forEach((point, index) => {
      const x = xAt(index);
      if (x > from && x < to) top = Math.min(top, yAt(point.estimateManwon));
    });
    return top;
  };

  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${xAt(index).toFixed(1)},${yAt(point.estimateManwon).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L${xAt(points.length - 1).toFixed(1)},${plotBottom} L${xAt(0).toFixed(1)},${plotBottom} Z`;

  const readout = activePoint
    ? activePoint.yearsAhead === 0
      ? `지금 ${formatManwon(activePoint.estimateManwon)}`
      : `${activePoint.calendarYear}년 예상 ${formatManwon(activePoint.estimateManwon)} · ${describeChange(first.estimateManwon, activePoint.estimateManwon)}`
    : `${last.yearsAhead}년 뒤 예상 ${formatManwon(last.estimateManwon)} · ${describeChange(first.estimateManwon, last.estimateManwon)}`;

  // 값 라벨: 평소에는 처음과 끝만, 점을 고르면 그 점만 보여준다(겹침 방지)
  const labelIndexes = activeIndex !== null ? [activeIndex] : [0, points.length - 1];

  return (
    <View>
      <AppText variant="label" color="textSecondary" style={styles.readout} accessibilityLiveRegion="polite">
        {readout}
      </AppText>

      <View
        style={styles.chart}
        onLayout={onLayout}
        accessible={false}
        accessibilityLabel={`예상 시세 그래프. ${readout}`}>
        {width > 0 ? (
          <>
            <Svg width={width} height={HEIGHT}>
              {ticks.map((value) => (
                <Line
                  key={value}
                  x1={plotLeft - 4}
                  x2={width}
                  y1={yAt(value)}
                  y2={yAt(value)}
                  stroke={value === 0 ? chartColors.axis : chartColors.grid}
                  strokeWidth={1}
                />
              ))}
              <Path d={areaPath} fill={chartColors.single} fillOpacity={0.1} />
              <Path
                d={linePath}
                fill="none"
                stroke={chartColors.single}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {activeIndex !== null && activePoint ? (
                <Line
                  x1={xAt(activeIndex)}
                  x2={xAt(activeIndex)}
                  y1={plotTop - 8}
                  y2={plotBottom}
                  stroke={chartColors.axis}
                  strokeWidth={1}
                />
              ) : null}
              {points.map((point, index) => {
                const isEnd = index === 0 || index === points.length - 1;
                const isActive = index === activeIndex;
                if (!isEnd && !isActive) return null;
                return (
                  <Circle
                    key={point.yearsAhead}
                    cx={xAt(index)}
                    cy={yAt(point.estimateManwon)}
                    r={isActive ? 5 : 4}
                    fill={chartColors.single}
                    stroke={colors.surface}
                    strokeWidth={2}
                  />
                );
              })}
            </Svg>

            {ticks.map((value) => (
              <AppText
                key={value}
                variant="caption"
                color="textTertiary"
                align="right"
                tabular
                style={[styles.tickLabel, { top: yAt(value) - 8 }]}>
                {formatNumber(value)}
              </AppText>
            ))}

            {labelIndexes.map((index) => {
              const point = points[index];
              const x = xAt(index);
              const isFirst = index === 0;
              const isLast = index === points.length - 1;
              // 왼쪽 끝은 왼쪽 정렬, 오른쪽 끝은 오른쪽 정렬해서 잘리지 않게 한다
              const left = Math.min(
                Math.max(0, width - LABEL_WIDTH),
                Math.max(0, isFirst ? x - 8 : isLast ? x + 12 - LABEL_WIDTH : x - LABEL_WIDTH / 2),
              );
              // 라벨이 차지하는 가로 구간에서 선이 가장 높은 곳보다 위에 둔다(선과 겹치지 않게)
              const top = lineTopBetween(left, left + LABEL_WIDTH) - LABEL_GAP - LABEL_HEIGHT;
              return (
                <View
                  key={index}
                  pointerEvents="none"
                  style={[
                    styles.valueLabelBox,
                    { left, top, alignItems: isFirst ? 'flex-start' : isLast ? 'flex-end' : 'center' },
                  ]}>
                  <AppText variant="label" weight="semibold" numberOfLines={1} style={styles.valueLabel}>
                    {formatManwon(point.estimateManwon, false)}
                  </AppText>
                </View>
              );
            })}

            {points.map((point, index) => (
              <AppText
                key={point.yearsAhead}
                variant="caption"
                color={index === activeIndex ? 'text' : 'textTertiary'}
                weight={index === activeIndex ? 'semibold' : 'regular'}
                align="center"
                style={[styles.xLabel, { left: xAt(index) - 22 }]}>
                {point.calendarYear}
              </AppText>
            ))}

            {points.map((point, index) => (
              <Pressable
                key={point.yearsAhead}
                onPressIn={() => setActive(index)}
                onHoverIn={() => setActive(index)}
                onHoverOut={() => setActive((current) => (current === index ? null : current))}
                onFocus={() => setActive(index)}
                onBlur={() => setActive((current) => (current === index ? null : current))}
                accessibilityRole="button"
                accessibilityLabel={`${point.calendarYear}년 예상 시세 ${formatManwon(point.estimateManwon)}`}
                style={[styles.slice, { left: xAt(index) - sliceWidth / 2, width: sliceWidth }]}
              />
            ))}
          </>
        ) : null}
      </View>

      <View style={styles.table}>
        {points.map((point) => (
          <View key={point.yearsAhead} style={styles.tableCell}>
            <AppText variant="caption" color="textTertiary" align="center">
              {point.yearsAhead === 0 ? '지금' : `${point.yearsAhead}년 뒤`}
            </AppText>
            <AppText variant="caption" weight="semibold" align="center" tabular numberOfLines={1} adjustsFontSizeToFit>
              {formatManwon(point.estimateManwon, false)}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  readout: {
    marginBottom: spacing.xs,
  },
  chart: {
    height: HEIGHT,
  },
  tickLabel: {
    position: 'absolute',
    left: 0,
    width: GUTTER_LEFT - 8,
  },
  valueLabelBox: {
    position: 'absolute',
    width: LABEL_WIDTH,
    height: LABEL_HEIGHT,
    justifyContent: 'center',
  },
  // 바탕색을 깔아 라벨 뒤로 눈금선이 지나가지 않게 한다
  valueLabel: {
    backgroundColor: colors.surface,
    paddingHorizontal: 3,
    borderRadius: 3,
  },
  xLabel: {
    position: 'absolute',
    top: HEIGHT - PAD_BOTTOM + 6,
    width: 44,
  },
  slice: {
    position: 'absolute',
    top: 0,
    height: HEIGHT,
  },
  table: {
    flexDirection: 'row',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  tableCell: {
    flex: 1,
    gap: 2,
  },
});
