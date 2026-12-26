import { StyleSheet, View } from 'react-native';

import { CarPhoto, CarPhotoCredit } from '@/components/car/CarPhoto';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { BODY_LABEL, FUEL_LABEL, formatCarName, SEGMENT_LABEL } from '@/data/catalog';
import { getGenerationPhoto, getPhotoKey } from '@/data/photos';
import { describeCar } from '@/domain/selection';
import type { ResolvedCar } from '@/domain/types';
import { spacing } from '@/theme';

interface CarSummaryCardProps {
  car: ResolvedCar;
  /** '변경' 버튼을 눌렀을 때 */
  onChange: () => void;
  /** 이 세대의 사진을 크게 보여준다 (사진이 있을 때만) */
  showPhoto?: boolean;
}

/** 지금 보고 있는 차 요약 */
export function CarSummaryCard({ car, onChange, showPhoto }: CarSummaryCardProps) {
  const photo = showPhoto ? getGenerationPhoto(car.model.id, car.generation.id) : null;
  return (
    <Card>
      {photo ? (
        <View style={styles.photo}>
          <CarPhoto photo={photo} name={formatCarName(car)} size="hero" />
          <CarPhotoCredit photoKey={getPhotoKey(car.model.id, car.generation.id)} photo={photo} />
        </View>
      ) : null}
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
  photo: {
    marginBottom: spacing.md,
  },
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
