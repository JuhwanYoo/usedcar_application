import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { CarPhoto } from '@/components/car/CarPhoto';
import { CostCompareChart } from '@/components/charts/CostCompareChart';
import { getCostSegments } from '@/components/charts/costSegments';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { InfoNote } from '@/components/ui/InfoNote';
import { Screen } from '@/components/ui/Screen';
import { BODY_LABEL, formatCarName, resolveCar, SEGMENT_LABEL } from '@/data/catalog';
import { getGenerationPhoto } from '@/data/photos';
import { estimateBatteryWarranty, formatBatteryWarrantyLeft, type BatteryWarrantyEstimate } from '@/domain/battery';
import { makeSelectionKey } from '@/domain/budget';
import { formatKm, formatKmShort, formatManwon, formatNumber, formatWonAsManwon } from '@/domain/format';
import { EXPERIENCE_LABEL, GRADE_LABEL, SCOPE_LABEL } from '@/domain/selection';
import { calcOwnershipCost, calcTco, type OwnershipCost, type TcoResult } from '@/domain/tco';
import type { ResolvedCar } from '@/domain/types';
import { useNow } from '@/state/hooks';
import { useAppStore } from '@/state/store';
import { colors, radius, spacing } from '@/theme';

/** 총비용을 계산할 보유 기간(년) */
const TCO_YEARS = 5;

interface Entry {
  key: string;
  car: ResolvedCar;
  cost: OwnershipCost;
  tco: TcoResult;
  /** 남은 배터리 보증. 전기차가 아니거나 보증 조건을 모르면 null */
  battery: BatteryWarrantyEstimate | null;
}

interface RowDef {
  label: string;
  value: (entry: Entry) => string;
  /** 낮을수록 좋은 값. 주면 가장 낮은 차에 '최저' 표시를 붙인다 */
  lowerIsBetter?: (entry: Entry) => number;
  /** 주면, 비교하는 차 가운데 이 조건에 맞는 차가 있을 때만 이 줄을 보여 준다 */
  onlyIfAny?: (entry: Entry) => boolean;
}

/** 전기차의 남은 배터리 보증. 전기차가 아니면 '-', 조건을 모르면 '확인 필요' */
function describeBattery(entry: Entry): string {
  if (entry.car.variant.fuel !== 'ev') return '-';
  return entry.battery ? formatBatteryWarrantyLeft(entry.battery) : '확인 필요';
}

interface SectionDef {
  title: string;
  rows: RowDef[];
}

const SECTIONS: SectionDef[] = [
  {
    title: '차량',
    rows: [
      { label: '추정 시세', value: (e) => formatManwon(e.cost.price.estimateManwon) },
      { label: '연식', value: (e) => `${e.car.selection.year}년식` },
      { label: '주행거리', value: (e) => formatKmShort(e.car.selection.mileageKm) },
      { label: '차급', value: (e) => `${SEGMENT_LABEL[e.car.model.segment]} ${BODY_LABEL[e.car.model.body]}` },
      { label: '엔진', value: (e) => e.car.variant.label },
      { label: '트림', value: (e) => GRADE_LABEL[e.car.selection.grade] },
      {
        label: '연비',
        value: (e) => `${e.car.variant.efficiency}km/${e.car.variant.fuel === 'ev' ? 'kWh' : 'L'}`,
      },
      {
        label: '배기량',
        value: (e) => (e.car.variant.cc > 0 ? `${formatNumber(e.car.variant.cc)}cc` : '-'),
      },
      {
        label: '배터리 보증',
        value: describeBattery,
        onlyIfAny: (e) => e.car.variant.fuel === 'ev',
      },
    ],
  },
  {
    title: '1년 유지비',
    rows: [
      {
        label: '월 유지비',
        value: (e) => formatWonAsManwon(e.cost.monthlyWon),
        lowerIsBetter: (e) => e.cost.monthlyWon,
      },
      {
        label: '보험료',
        value: (e) => formatWonAsManwon(e.cost.insurance.totalWon),
        lowerIsBetter: (e) => e.cost.insurance.totalWon,
      },
      {
        label: '자동차세',
        value: (e) => formatWonAsManwon(e.cost.carTax.totalWon),
        lowerIsBetter: (e) => e.cost.carTax.totalWon,
      },
      {
        label: '연료비',
        value: (e) => formatWonAsManwon(e.cost.fuel.annualWon),
        lowerIsBetter: (e) => e.cost.fuel.annualWon,
      },
      {
        label: '정비비',
        value: (e) => formatWonAsManwon(e.cost.maintenanceWon),
        lowerIsBetter: (e) => e.cost.maintenanceWon,
      },
    ],
  },
  {
    title: `${TCO_YEARS}년 보유`,
    rows: [
      {
        label: '취득세 등',
        value: (e) => formatWonAsManwon(e.tco.acquisitionWon),
        lowerIsBetter: (e) => e.tco.acquisitionWon,
      },
      {
        label: `${TCO_YEARS}년 뒤 시세`,
        value: (e) => formatWonAsManwon(e.tco.resaleWon),
      },
      {
        label: '가치 하락',
        value: (e) => formatWonAsManwon(e.tco.depreciationWon),
        lowerIsBetter: (e) => e.tco.depreciationWon,
      },
      {
        label: '총비용',
        value: (e) => formatWonAsManwon(e.tco.totalWon),
        lowerIsBetter: (e) => e.tco.totalWon,
      },
    ],
  },
];

/** '최저' 표시를 붙일 차의 위치. 값이 모두 같으면 붙이지 않는다 */
function findBestIndex(entries: Entry[], row: RowDef): number | null {
  if (!row.lowerIsBetter || entries.length < 2) return null;
  const values = entries.map(row.lowerIsBetter);
  const min = Math.min(...values);
  if (values.every((value) => value === min)) return null;
  return values.indexOf(min);
}

export default function CompareScreen() {
  const router = useRouter();
  const now = useNow();
  const compare = useAppStore((state) => state.compare);
  const profile = useAppStore((state) => state.profile);
  const fuelPrices = useAppStore((state) => state.fuelPrices);
  const removeCompare = useAppStore((state) => state.removeCompare);

  const entries: Entry[] = [];
  for (const selection of compare) {
    const car = resolveCar(selection);
    if (!car) continue;
    entries.push({
      key: makeSelectionKey(selection),
      car,
      cost: calcOwnershipCost(car, profile, fuelPrices, now),
      tco: calcTco(car, profile, fuelPrices, now, TCO_YEARS),
      battery: estimateBatteryWarranty(car, now, profile.annualKm),
    });
  }

  if (entries.length === 0) {
    return (
      <Screen safeBottom testID="compare-empty">
        <EmptyState
          icon="git-compare-outline"
          title="비교함이 비어 있어요"
          description="예산 탭에서 마음에 드는 차의 '비교'를 눌러 담아 보세요. 3대까지 나란히 비교할 수 있어요."
          action={<Button label="예산으로 차 찾기" onPress={() => router.dismissTo('/budget')} />}
        />
      </Screen>
    );
  }

  // 사진이 있는 차가 한 대라도 있으면 모든 칸에 사진 자리를 둬서 줄을 맞춘다
  const showPhotos = entries.some(
    (entry) => getGenerationPhoto(entry.car.model.id, entry.car.generation.id, entry.car.selection.year) !== null,
  );

  return (
    <Screen safeBottom testID="compare-screen">
      <Card title="연간 유지비" description="막대를 누르면 항목별 금액을 볼 수 있어요">
        <CostCompareChart
          items={entries.map((entry) => ({
            key: entry.key,
            title: formatCarName(entry.car),
            subtitle: `${entry.car.selection.year}년식`,
            segments: getCostSegments(entry.cost),
          }))}
        />
      </Card>

      <Card flush title="한눈에 비교">
        <View style={styles.table}>
          <View style={styles.row}>
            <View style={styles.labelCell} />
            {entries.map((entry) => (
              <View key={entry.key} style={[styles.cell, styles.headCell]}>
                {showPhotos ? (
                  <CarPhoto
                    photo={getGenerationPhoto(entry.car.model.id, entry.car.generation.id, entry.car.selection.year)}
                    name={formatCarName(entry.car)}
                    size="thumb"
                    style={styles.headPhoto}
                  />
                ) : null}
                <AppText variant="label" weight="semibold" align="center" numberOfLines={3}>
                  {formatCarName(entry.car)}
                </AppText>
                <Pressable
                  onPress={() => removeCompare(entry.key)}
                  accessibilityRole="button"
                  accessibilityLabel={`${formatCarName(entry.car)} 비교함에서 빼기`}
                  hitSlop={8}
                  style={({ pressed }) => [styles.removeButton, pressed ? styles.pressed : null]}>
                  <Ionicons name="close" size={12} color={colors.textSecondary} />
                  <AppText variant="caption" color="textSecondary">
                    빼기
                  </AppText>
                </Pressable>
              </View>
            ))}
          </View>

          {SECTIONS.map((section) => (
            <View key={section.title}>
              <View style={styles.sectionRow}>
                <AppText variant="caption" weight="semibold" color="textSecondary">
                  {section.title}
                </AppText>
              </View>
              {section.rows.map((row) => {
                if (row.onlyIfAny && !entries.some(row.onlyIfAny)) return null;
                const bestIndex = findBestIndex(entries, row);
                return (
                  <View key={row.label} style={[styles.row, styles.bodyRow]}>
                    <View style={styles.labelCell}>
                      <AppText variant="label" weight="regular" color="textSecondary">
                        {row.label}
                      </AppText>
                    </View>
                    {entries.map((entry, index) => (
                      <View key={entry.key} style={styles.cell}>
                        <AppText variant="label" weight="semibold" align="center">
                          {row.value(entry)}
                        </AppText>
                        {bestIndex === index ? (
                          <View style={styles.bestTag}>
                            <AppText variant="caption" weight="semibold" color="positive">
                              최저
                            </AppText>
                          </View>
                        ) : null}
                      </View>
                    ))}
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="label" color="textSecondary">
          계산에 쓴 운전자 조건
        </AppText>
        <AppText variant="body" style={styles.profileText}>
          만 {profile.age}세 · 가입경력 {EXPERIENCE_LABEL[profile.experience]} · {SCOPE_LABEL[profile.scope]} · 연{' '}
          {formatKm(profile.annualKm)}
        </AppText>
        <Button
          label="운전자 조건 바꾸기"
          variant="secondary"
          size="sm"
          onPress={() => router.dismissTo('/cost')}
          style={styles.profileButton}
        />
      </Card>

      <InfoNote>
        시세와 보험료·정비비는 추정치예요. 차종마다 평균 주행거리·무사고 기준으로 비교하며, 실제 매물의 상태에 따라
        달라질 수 있어요.
      </InfoNote>
    </Screen>
  );
}

const LABEL_WIDTH = 78;

const styles = StyleSheet.create({
  table: {
    paddingBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingHorizontal: spacing.md,
  },
  bodyRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  sectionRow: {
    paddingHorizontal: spacing.md + spacing.xs,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceMuted,
  },
  labelCell: {
    width: LABEL_WIDTH,
    justifyContent: 'center',
    paddingVertical: spacing.sm + 2,
    paddingLeft: spacing.xs,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: 3,
    gap: 3,
  },
  // 이름 줄 수가 달라도 '빼기' 버튼이 같은 높이에 오도록 위·아래로 벌린다
  headCell: {
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  // 칸 폭에 맞춘다. 좁은 화면에서 세 대를 놓아도 옆 칸으로 넘치지 않는다
  headPhoto: {
    width: '100%',
    maxWidth: 104,
  },
  removeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minHeight: 26,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.6,
  },
  bestTag: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.pill,
    backgroundColor: colors.positiveSoft,
  },
  profileText: {
    marginTop: spacing.xs,
  },
  profileButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
  },
});
