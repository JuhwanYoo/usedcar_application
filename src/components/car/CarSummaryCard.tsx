import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { BODY_LABEL, FUEL_LABEL, formatCarName, SEGMENT_LABEL } from '@/data/catalog';
import { describeCar } from '@/domain/selection';
import type { ResolvedCar } from '@/domain/types';
import { spacing } from '@/theme';

interface CarSummaryCardProps {
  car: ResolvedCar;
  /** '변경' 버튼을 눌렀을 때 */
  onChange: () => void;
}

/** 지금 보고 있는 차 요약 */
export function CarSummaryCard({ car, onChange }: CarSummaryCardProps) {
  return (
    <Card>
      <View style={styles.row}>
        <View style={styles.text}>
          <AppText variant="caption" color="textTertiary">
            {SEGMENT_LABEL[car.model.segment]} · {BODY_LABEL[car.model.body]} · {FUEL_LABEL[car.variant.fuel]}
          </AppText>
          <AppText variant="h2" style={styles.name}>
            {formatCarName(car)}
          </AppText>
          <AppText variant="body" color="textSecondary">
            {describeCar(car)}
          </AppText>
        </View>
        <Button
          label="변경"
          size="sm"
          variant="secondary"
          onPress={onChange}
          accessibilityHint="다른 차량을 고릅니다"
          testID="change-car"
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: {
    flex: 1,
  },
  name: {
    marginTop: 2,
    marginBottom: 2,
  },
});
