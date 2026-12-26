import { StyleSheet, View } from 'react-native';

import { chartColors } from '@/theme';

interface MeterProps {
  /** 0~1 */
  ratio: number;
  accessibilityLabel: string;
}

/** 한 값이 전체에서 어느 정도인지 보여주는 게이지 */
export function Meter({ ratio, accessibilityLabel }: MeterProps) {
  const percent = Math.round(Math.min(1, Math.max(0, ratio)) * 100);
  return (
    <View
      style={styles.track}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: percent }}>
      <View style={[styles.fill, { width: `${percent}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: chartColors.singleTrack,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: chartColors.single,
  },
});
