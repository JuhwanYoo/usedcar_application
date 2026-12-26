import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { CarPhoto } from '@/components/car/CarPhoto';
import { AppText } from '@/components/ui/AppText';
import { BODY_LABEL, formatCarName, SEGMENT_LABEL } from '@/data/catalog';
import { getGenerationPhoto } from '@/data/photos';
import { formatKmShort, formatManwon, formatWonAsManwon } from '@/domain/format';
import { describeCar } from '@/domain/selection';
import type { ResolvedCar } from '@/domain/types';
import { colors, radius, spacing } from '@/theme';

interface CandidateCardProps {
  car: ResolvedCar;
  /** 추정 시세(만원) */
  priceManwon: number;
  /** 월 유지비(원) */
  monthlyWon: number;
  /** 비교함에 담겨 있는지 */
  compared: boolean;
  /** 카드를 눌렀을 때(시세 보기) */
  onPress: () => void;
  onToggleCompare: () => void;
  /** 차량 사진 자리를 둔다. 사진이 없는 차는 빈 자리로 채운다 */
  showPhoto?: boolean;
}

/** 예산 목록의 차량 한 대 */
export function CandidateCard({
  car,
  priceManwon,
  monthlyWon,
  compared,
  onPress,
  onToggleCompare,
  showPhoto,
}: CandidateCardProps) {
  const name = formatCarName(car);
  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${describeCar(car)}, 추정 시세 ${formatManwon(priceManwon)}, 월 유지비 약 ${formatWonAsManwon(monthlyWon)}`}
        accessibilityHint="이 차의 시세를 자세히 봅니다"
        style={({ pressed }) => [styles.main, pressed ? styles.pressed : null]}>
        <View style={styles.top}>
          {showPhoto ? (
            <CarPhoto
              photo={getGenerationPhoto(car.model.id, car.generation.id, car.selection.year)}
              name={name}
              size="card"
            />
          ) : null}
          <View style={styles.topText}>
            <View style={showPhoto ? styles.kindRow : null}>
              <AppText variant="caption" color="textTertiary" numberOfLines={1} style={styles.kind}>
                {SEGMENT_LABEL[car.model.segment]} · {BODY_LABEL[car.model.body]}
              </AppText>
            </View>
            <AppText variant="h3" numberOfLines={showPhoto ? 2 : 1} style={showPhoto ? styles.nameWithPhoto : styles.name}>
              {name}
            </AppText>
            <AppText variant="label" weight="regular" color="textSecondary">
              {describeCar(car)} · {formatKmShort(car.selection.mileageKm)}
            </AppText>
          </View>
        </View>

        <View style={styles.bottom}>
          <AppText variant="h2">{formatManwon(priceManwon)}</AppText>
          <AppText variant="label" weight="regular" color="textSecondary">
            월 유지비 약 {formatWonAsManwon(monthlyWon)}
          </AppText>
        </View>
      </Pressable>

      <Pressable
        onPress={onToggleCompare}
        accessibilityRole="checkbox"
        accessibilityLabel={`${name} 비교함에 담기`}
        accessibilityState={{ checked: compared }}
        hitSlop={8}
        style={({ pressed }) => [styles.compare, compared ? styles.compareOn : null, pressed ? styles.pressed : null]}>
        <Ionicons
          name={compared ? 'checkbox' : 'square-outline'}
          size={16}
          color={compared ? colors.primaryInk : colors.textTertiary}
        />
        <AppText variant="caption" weight="medium" color={compared ? 'primaryInk' : 'textSecondary'}>
          비교
        </AppText>
      </Pressable>
    </View>
  );
}

/** '비교' 버튼의 높이 */
const COMPARE_HEIGHT = 32;
/** 카드 안쪽 여백과 '비교' 버튼 자리의 차이. 버튼은 글보다 이만큼 위에서 시작한다 */
const COMPARE_INSET = spacing.lg - spacing.md;

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  main: {
    padding: spacing.lg,
  },
  pressed: {
    opacity: 0.6,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  topText: {
    flex: 1,
  },
  kind: {
    // 오른쪽 위 '비교' 버튼과 겹치지 않게 한다
    paddingRight: 72,
  },
  // 사진이 있을 때: 분류 줄을 '비교' 버튼과 같은 높이 가운데에 두어, 이름이 버튼 아래에서 시작하게 한다
  kindRow: {
    minHeight: COMPARE_HEIGHT - 2 * COMPARE_INSET,
    justifyContent: 'center',
  },
  name: {
    marginTop: 2,
    marginBottom: 2,
    paddingRight: 72,
  },
  // 사진이 있으면 글 칸이 좁다. 이름을 '비교' 버튼 아래 줄로 내려서 폭을 다 쓴다
  nameWithPhoto: {
    marginTop: COMPARE_INSET + spacing.xs,
    marginBottom: 2,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    columnGap: spacing.md,
    marginTop: spacing.md,
  },
  compare: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: COMPARE_HEIGHT,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  compareOn: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
});
