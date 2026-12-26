import { StyleSheet, View } from 'react-native';

export interface BarSegment {
  key: string;
  label: string;
  value: number;
  color: string;
}

interface SegmentedBarProps {
  segments: BarSegment[];
  /** 화면 낭독기가 읽을 요약 */
  accessibilityLabel: string;
}

/**
 * 전체에서 각 항목이 차지하는 비중을 보여주는 얇은 막대.
 * 막대에는 글자를 넣지 않고, 이름과 금액은 바로 아래 목록이 맡는다.
 */
export function SegmentedBar({ segments, accessibilityLabel }: SegmentedBarProps) {
  const visible = segments.filter((segment) => segment.value > 0);
  return (
    <View style={styles.bar} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      {/* style 안에서 `.value` 를 직접 읽으면 reanimated 의 개발용 검사가 경고를 내서, 미리 꺼내 쓴다 */}
      {visible.map(({ key, value, color }) => (
        <View key={key} style={[styles.segment, { flex: value, backgroundColor: color }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    height: 8,
    gap: 2,
  },
  segment: {
    minWidth: 4,
    borderRadius: 4,
  },
});
