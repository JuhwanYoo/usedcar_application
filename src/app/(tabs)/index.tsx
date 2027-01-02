import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { CarPhoto } from '@/components/car/CarPhoto';
import { CarSummaryCard } from '@/components/car/CarSummaryCard';
import { EvBatteryCard } from '@/components/car/EvBatteryCard';
import { EvChecklistCard } from '@/components/car/EvChecklistCard';
import { ListingLinks } from '@/components/car/ListingLinks';
import { Meter } from '@/components/charts/Meter';
import { PriceTrendChart } from '@/components/charts/PriceTrendChart';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Divider } from '@/components/ui/Divider';
import { Field } from '@/components/ui/Field';
import { InfoNote } from '@/components/ui/InfoNote';
import { ListRow } from '@/components/ui/ListRow';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SliderRow } from '@/components/ui/SliderRow';
import {
  BODY_LABEL,
  formatCarName,
  getGenerationYears,
  getMaker,
  getModel,
  SEGMENT_LABEL,
} from '@/data/catalog';
import { getModelPhoto } from '@/data/photos';
import { POPULAR_MODEL_IDS } from '@/data/popular';
import {
  formatKm,
  formatKmShort,
  formatManwon,
  formatPercent,
  formatSignedPercent,
} from '@/domain/format';
import { estimatePrice, projectPrices } from '@/domain/price';
import {
  ACCIDENT_LABEL,
  changeYear,
  createDefaultSelection,
  GRADE_LABEL,
  isSameCar,
  MILEAGE_MAX_KM,
  MILEAGE_STEP_KM,
} from '@/domain/selection';
import type { AccidentHistory, CarModel, ResolvedCar, TrimGrade } from '@/domain/types';
import { BUDGET_MAX_MANWON, BUDGET_MIN_MANWON, COMPARE_MAX } from '@/state/defaults';
import { useDraftNumber, useNow, useSelectedCar } from '@/state/hooks';
import { useAppStore } from '@/state/store';
import { colors, radius, spacing } from '@/theme';

const ACCIDENT_OPTIONS: { value: AccidentHistory; label: string }[] = [
  { value: 'none', label: ACCIDENT_LABEL.none },
  { value: 'minor', label: ACCIDENT_LABEL.minor },
  { value: 'major', label: ACCIDENT_LABEL.major },
];

const GRADE_OPTIONS: { value: TrimGrade; label: string }[] = [
  { value: 'low', label: GRADE_LABEL.low },
  { value: 'mid', label: GRADE_LABEL.mid },
  { value: 'high', label: GRADE_LABEL.high },
];

/** 앞으로 몇 년 뒤까지 시세 흐름을 보여줄지 */
const PROJECTION_YEARS = 5;

export default function PriceScreen() {
  const car = useSelectedCar();
  return car ? <PriceResult car={car} /> : <PriceIntro />;
}

/** 아직 차를 고르지 않았을 때 */
function PriceIntro() {
  const router = useRouter();
  const now = useNow();
  const setSelection = useAppStore((state) => state.setSelection);

  const popular = POPULAR_MODEL_IDS.map((id) => getModel(id)).filter(
    (model): model is CarModel => model !== undefined,
  );
  // 사진이 하나도 없으면 빈 자리만 늘어서므로 글자만 보여준다
  const showPhotos = popular.some((model) => getModelPhoto(model) !== null);

  return (
    <Screen title="시세 조회" subtitle="중고차 시세와 유지비를 한 번에" safeTop testID="price-intro">
      <Card>
        <AppText variant="h2">어떤 차가 궁금하세요?</AppText>
        <AppText variant="body" color="textSecondary" style={styles.introText}>
          차종·연식·트림을 고르면 예상 시세와 함께 보험료, 자동차세, 연료비까지 계산해 드려요.
        </AppText>
        <Button
          label="차량 선택하기"
          icon="search"
          onPress={() => router.push('/select-car')}
          testID="open-select-car"
        />
      </Card>

      <Pressable
        onPress={() => router.navigate('/budget')}
        accessibilityRole="button"
        accessibilityLabel="예산으로 살 수 있는 차 찾기"
        style={({ pressed }) => [styles.shortcut, pressed ? styles.pressed : null]}>
        <View style={styles.shortcutIcon}>
          <Ionicons name="wallet-outline" size={22} color={colors.primary} />
        </View>
        <View style={styles.shortcutText}>
          <AppText variant="body" weight="semibold">
            예산부터 정했다면
          </AppText>
          <AppText variant="label" weight="regular" color="textTertiary">
            내 예산으로 살 수 있는 차를 찾아보세요
          </AppText>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
      </Pressable>

      <Card title="많이 찾는 차" description="눌러서 바로 시세를 확인해 보세요">
        <View style={styles.popularGrid}>
          {popular.map((model) => {
            const makerName = getMaker(model.maker).name;
            return (
              <Pressable
                key={model.id}
                onPress={() => setSelection(createDefaultSelection(model, now))}
                accessibilityRole="button"
                accessibilityLabel={`${makerName} ${model.name} 시세 보기`}
                style={({ pressed }) => [styles.popularItem, pressed ? styles.pressed : null]}
                testID={`popular-${model.id}`}>
                {showPhotos ? (
                  <CarPhoto photo={getModelPhoto(model)} name={`${makerName} ${model.name}`} size="tile" />
                ) : null}
                <View style={styles.popularText}>
                  <AppText variant="body" weight="semibold" numberOfLines={1}>
                    {model.name}
                  </AppText>
                  <AppText variant="caption" color="textTertiary" numberOfLines={1}>
                    {makerName} · {SEGMENT_LABEL[model.segment]} {BODY_LABEL[model.body]}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </View>
      </Card>
    </Screen>
  );
}

/** 고른 차의 시세 결과 */
function PriceResult({ car }: { car: ResolvedCar }) {
  const router = useRouter();
  const now = useNow();
  const annualKm = useAppStore((state) => state.profile.annualKm);
  const setSelection = useAppStore((state) => state.setSelection);
  const patchSelection = useAppStore((state) => state.patchSelection);
  const setBudgetManwon = useAppStore((state) => state.setBudgetManwon);
  const toggleCompare = useAppStore((state) => state.toggleCompare);
  const inCompare = useAppStore((state) => state.compare.some((item) => isSameCar(item, car.selection)));
  const [compareFull, setCompareFull] = useState(false);

  const mileage = useDraftNumber(car.selection.mileageKm, (value) => patchSelection({ mileageKm: value }));
  // 슬라이더를 끄는 동안에는 끌고 있는 값으로 바로 계산해서 보여준다
  const shownCar: ResolvedCar =
    mileage.value === car.selection.mileageKm
      ? car
      : { ...car, selection: { ...car.selection, mileageKm: mileage.value } };

  const price = estimatePrice(shownCar, now);
  const projection = projectPrices(shownCar, now, PROJECTION_YEARS, annualKm);
  const years = getGenerationYears(car.generation);

  const mileageGap = mileage.value - price.expectedMileageKm;
  const mileageHint =
    Math.abs(mileageGap) < 5_000
      ? `연식 평균(${formatKmShort(price.expectedMileageKm)}) 수준`
      : `연식 평균(${formatKmShort(price.expectedMileageKm)})보다 ${formatKmShort(Math.abs(mileageGap))} ${mileageGap > 0 ? '많음' : '적음'}`;

  const onToggleCompare = () => {
    const result = toggleCompare(car.selection);
    setCompareFull(result === 'full');
  };

  const onFindSimilar = () => {
    const rounded = Math.ceil(price.estimateManwon / 50) * 50;
    setBudgetManwon(Math.min(BUDGET_MAX_MANWON, Math.max(BUDGET_MIN_MANWON, rounded)));
    router.navigate('/budget');
  };

  return (
    <Screen title="시세 조회" safeTop testID="price-result">
      <CarSummaryCard car={car} onChange={() => router.push('/select-car')} showPhoto />

      <Card>
        <AppText variant="label" color="textSecondary">
          추정 시세
        </AppText>
        <AppText variant="hero" style={styles.hero} testID="price-estimate">
          {formatManwon(price.estimateManwon)}
        </AppText>
        <AppText variant="body" color="textSecondary">
          시세 범위 {formatManwon(price.lowManwon, false)} ~ {formatManwon(price.highManwon)}
        </AppText>

        <View style={styles.meterBlock}>
          <Meter
            ratio={price.retentionRate}
            accessibilityLabel={`신차 가격 대비 ${formatPercent(price.retentionRate)}`}
          />
          <View style={styles.meterLabels}>
            <AppText variant="caption" color="textTertiary">
              신차가 {formatManwon(price.newPriceManwon)}의 {formatPercent(price.retentionRate)}
            </AppText>
            <AppText variant="caption" color="textTertiary">
              {GRADE_LABEL[car.selection.grade]} 트림 기준
            </AppText>
          </View>
        </View>

        <ListingLinks car={car} />
      </Card>

      <Card title="차량 상태" description="값을 바꾸면 시세가 바로 다시 계산돼요">
        <View style={styles.fields}>
          <Field label="연식" trailing={`${car.selection.year}년식`}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
              accessibilityRole="radiogroup"
              accessibilityLabel="연식">
              {years.map((year) => (
                <Chip
                  key={year}
                  label={`${year}`}
                  role="radio"
                  accessibilityLabel={`${year}년식`}
                  selected={year === car.selection.year}
                  onPress={() => setSelection(changeYear(car, year, now))}
                />
              ))}
            </ScrollView>
          </Field>

          <SliderRow
            label="주행거리"
            valueText={formatKm(mileage.value)}
            hint={mileageHint}
            value={mileage.value}
            min={0}
            max={MILEAGE_MAX_KM}
            step={MILEAGE_STEP_KM}
            buttonStep={5_000}
            onChange={mileage.onChange}
            onChangeEnd={mileage.onChangeEnd}
          />

          <Field label="사고 이력">
            <SegmentedControl
              options={ACCIDENT_OPTIONS}
              value={car.selection.accident}
              onChange={(accident) => patchSelection({ accident })}
              accessibilityLabel="사고 이력"
            />
            <AppText variant="caption" color="textTertiary">
              단순교환은 문·펜더 같은 외판 교체, 사고(골격)는 주요 뼈대 수리 이력을 뜻해요.
            </AppText>
          </Field>

          <Field label="트림 등급" trailing={`신차가 ${formatManwon(price.newPriceManwon)}`}>
            <SegmentedControl
              options={GRADE_OPTIONS}
              value={car.selection.grade}
              onChange={(grade) => patchSelection({ grade })}
              accessibilityLabel="트림 등급"
            />
          </Field>
        </View>
      </Card>

      {/* 주행거리 슬라이더를 끄는 동안에도 남은 거리가 바로 따라오도록 끌고 있는 값을 쓴다 */}
      <EvBatteryCard car={shownCar} now={now} annualKm={annualKm} />

      <Card title="시세 계산 내역">
        <ListRow
          label="신차 가격"
          sub={`${GRADE_LABEL[car.selection.grade]} 트림`}
          value={formatManwon(price.newPriceManwon)}
        />
        <ListRow
          label="연식에 따른 감가"
          sub={
            car.variant.fuel === 'ev'
              ? `약 ${price.ageYears.toFixed(1)}년 경과 · 구매 보조금 반영`
              : `약 ${price.ageYears.toFixed(1)}년 경과`
          }
          value={formatSignedPercent(price.factors.age - 1, 0)}
        />
        <ListRow
          label="주행거리 보정"
          sub={formatKm(mileage.value)}
          value={formatSignedPercent(price.factors.mileage - 1)}
        />
        <ListRow
          label="사고 이력 보정"
          sub={ACCIDENT_LABEL[car.selection.accident]}
          value={formatSignedPercent(price.factors.accident - 1)}
        />
        <Divider />
        <ListRow label="추정 시세" value={formatManwon(price.estimateManwon)} strong />
      </Card>

      <Card
        title={`앞으로 ${PROJECTION_YEARS}년 예상 시세`}
        description={`해마다 ${formatKm(annualKm)}씩 탄다고 가정 · 단위 만원`}>
        <PriceTrendChart points={projection} />
      </Card>

      <EvChecklistCard car={car} />

      <View style={styles.actions}>
        <Button
          label="이 차 유지비 계산하기"
          icon="calculator-outline"
          onPress={() => router.navigate('/cost')}
          testID="go-cost"
        />
        <Button
          label="비슷한 예산으로 살 수 있는 차"
          variant="secondary"
          icon="wallet-outline"
          onPress={onFindSimilar}
          testID="go-budget"
        />
        <Button
          label={inCompare ? '비교함에서 빼기' : '비교함에 담기'}
          variant="ghost"
          icon={inCompare ? 'checkmark-circle' : 'add-circle-outline'}
          onPress={onToggleCompare}
          testID="toggle-compare"
        />
        {compareFull ? (
          <InfoNote tone="warning">
            비교함에는 {COMPARE_MAX}대까지 담을 수 있어요. 비교 화면에서 다른 차를 빼고 다시 담아 주세요.
          </InfoNote>
        ) : null}
      </View>

      <InfoNote>
        {formatCarName(car)}의 실제 거래 가격이 아니라 신차 가격과 연식·주행거리·사고 이력으로 계산한
        추정치예요. 옵션, 색상, 관리 상태, 지역에 따라 실제 시세는 달라질 수 있어요.
      </InfoNote>
    </Screen>
  );
}

const styles = StyleSheet.create({
  introText: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  popularGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  popularItem: {
    flexGrow: 1,
    flexBasis: '45%',
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  popularText: {
    minHeight: 60,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 2,
  },
  pressed: {
    opacity: 0.6,
  },
  shortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  shortcutIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutText: {
    flex: 1,
    gap: 2,
  },
  hero: {
    marginTop: 2,
    marginBottom: 2,
  },
  meterBlock: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  meterLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  fields: {
    gap: spacing.xl,
  },
  chipRow: {
    gap: spacing.sm,
    paddingRight: spacing.sm,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
