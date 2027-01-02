import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { CarSummaryCard } from '@/components/car/CarSummaryCard';
import { getCostSegments } from '@/components/charts/costSegments';
import { SegmentedBar } from '@/components/charts/SegmentedBar';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Divider } from '@/components/ui/Divider';
import { EmptyState } from '@/components/ui/EmptyState';
import { Field } from '@/components/ui/Field';
import { InfoNote } from '@/components/ui/InfoNote';
import { ListRow } from '@/components/ui/ListRow';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SliderRow } from '@/components/ui/SliderRow';
import { SwitchRow } from '@/components/ui/SwitchRow';
import { FUEL_LABEL } from '@/data/catalog';
import { FUEL_PRICE_KEY, MAINTENANCE_MODEL } from '@/data/rules';
import { estimateBatteryWarranty } from '@/domain/battery';
import {
  formatKm,
  formatManwon,
  formatNumber,
  formatPercent,
  formatWon,
  formatWonAsManwon,
} from '@/domain/format';
import {
  EXPERIENCE_LABEL,
  RECENT_ACCIDENT_LABEL,
  SCOPE_LABEL,
} from '@/domain/selection';
import { calcOwnershipCost, calcTco } from '@/domain/tco';
import type {
  DriverScope,
  FuelPrices,
  InsuranceExperience,
  RecentAccidents,
  ResolvedCar,
} from '@/domain/types';
import { AGE_MAX, AGE_MIN, ANNUAL_KM_MAX, ANNUAL_KM_MIN } from '@/state/defaults';
import { useDraftNumber, useNow, useSelectedCar } from '@/state/hooks';
import { useAppStore } from '@/state/store';
import { spacing } from '@/theme';

const EXPERIENCE_OPTIONS: { value: InsuranceExperience; label: string }[] = [
  { value: 'none', label: EXPERIENCE_LABEL.none },
  { value: 'y1', label: EXPERIENCE_LABEL.y1 },
  { value: 'y2', label: EXPERIENCE_LABEL.y2 },
  { value: 'y3plus', label: EXPERIENCE_LABEL.y3plus },
];

const SCOPE_OPTIONS: { value: DriverScope; label: string }[] = [
  { value: 'self', label: SCOPE_LABEL.self },
  { value: 'couple', label: SCOPE_LABEL.couple },
  { value: 'family', label: SCOPE_LABEL.family },
  { value: 'anyone', label: SCOPE_LABEL.anyone },
];

const RECENT_ACCIDENT_OPTIONS: { value: RecentAccidents; label: string }[] = [
  { value: 'zero', label: RECENT_ACCIDENT_LABEL.zero },
  { value: 'one', label: RECENT_ACCIDENT_LABEL.one },
  { value: 'twoPlus', label: RECENT_ACCIDENT_LABEL.twoPlus },
];

type TcoYears = '3' | '5' | '7';

const TCO_OPTIONS: { value: TcoYears; label: string }[] = [
  { value: '3', label: '3년' },
  { value: '5', label: '5년' },
  { value: '7', label: '7년' },
];

const FUEL_PRICE_NAME: Record<keyof FuelPrices, string> = {
  gasoline: '휘발유',
  diesel: '경유',
  lpg: 'LPG',
  electricity: '전기',
};

/** 보험료 비교 공시 사이트(보험다모아) */
const INSURANCE_COMPARE_URL = 'https://www.e-insmarket.or.kr';

function formatFactor(factor: number): string {
  return `× ${factor.toFixed(2)}`;
}

export default function CostScreen() {
  const router = useRouter();
  const car = useSelectedCar();

  if (!car) {
    return (
      <Screen title="유지비 계산" safeTop testID="cost-empty">
        <EmptyState
          icon="calculator-outline"
          title="먼저 차량을 골라 주세요"
          description="차를 고르면 운전자 나이에 맞춰 보험료·자동차세·연료비·정비비를 계산해 드려요."
          action={<Button label="차량 선택하기" icon="search" onPress={() => router.push('/select-car')} />}
        />
      </Screen>
    );
  }

  return <CostResult car={car} />;
}

function CostResult({ car }: { car: ResolvedCar }) {
  const router = useRouter();
  const now = useNow();
  const profile = useAppStore((state) => state.profile);
  const fuelPrices = useAppStore((state) => state.fuelPrices);
  const patchProfile = useAppStore((state) => state.patchProfile);
  const [tcoYears, setTcoYears] = useState<TcoYears>('5');

  const age = useDraftNumber(profile.age, (value) => patchProfile({ age: value }));
  const annualKm = useDraftNumber(profile.annualKm, (value) => patchProfile({ annualKm: value }));
  // 슬라이더를 끄는 동안에는 끌고 있는 값으로 바로 계산해서 보여준다
  const shownProfile = { ...profile, age: age.value, annualKm: annualKm.value };

  const cost = calcOwnershipCost(car, shownProfile, fuelPrices, now);
  const tco = calcTco(car, shownProfile, fuelPrices, now, Number(tcoYears));

  const isEv = car.variant.fuel === 'ev';
  const batteryWarranty = estimateBatteryWarranty(car, now, shownProfile.annualKm);
  const fuelCostLabel = isEv ? '충전비' : '연료비';
  const fuelUnit = isEv ? 'kWh' : 'L';
  const segments = getCostSegments(cost, fuelCostLabel);
  const { insurance, carTax, fuel, acquisition } = cost;
  // 픽업트럭은 화물차로 등록돼 세금·보험 체계가 다르다
  const isCargo = carTax.basis === 'cargo';
  const ageReductionWon = carTax.baseTaxWon - carTax.carTaxWon;
  const priceWon = cost.price.estimateManwon * 10_000;

  return (
    <Screen title="유지비 계산" safeTop testID="cost-result">
      <CarSummaryCard car={car} onChange={() => router.push('/select-car')} />

      <Card>
        <AppText variant="label" color="textSecondary">
          한 달 유지비
        </AppText>
        <AppText variant="hero" style={styles.hero} testID="monthly-cost">
          약 {formatWonAsManwon(cost.monthlyWon)}
        </AppText>
        <AppText variant="body" color="textSecondary">
          1년에 {formatWonAsManwon(cost.annualWon)} · 만 {age.value}세, 연 {formatKm(annualKm.value)} 기준
        </AppText>

        <View style={styles.breakdown}>
          <SegmentedBar
            segments={segments}
            accessibilityLabel={`연간 유지비 구성: ${segments
              .map((segment) => `${segment.label} ${formatWonAsManwon(segment.value)}`)
              .join(', ')}`}
          />
          <View>
            {segments.map((segment) => (
              <ListRow
                key={segment.key}
                swatch={segment.color}
                label={segment.label}
                value={`연 ${formatWonAsManwon(segment.value)}`}
                valueSub={formatPercent(cost.annualWon > 0 ? segment.value / cost.annualWon : 0)}
              />
            ))}
          </View>
        </View>
      </Card>

      <Card title="운전자 정보" description="보험료는 운전자 조건에 따라 크게 달라져요">
        <View style={styles.fields}>
          <SliderRow
            label="운전자 나이 (만)"
            valueText={`만 ${age.value}세`}
            hint="운전하는 사람 중 가장 어린 사람 기준"
            value={age.value}
            min={AGE_MIN}
            max={AGE_MAX}
            step={1}
            buttonStep={1}
            onChange={age.onChange}
            onChangeEnd={age.onChangeEnd}
          />

          <Field label="자동차보험 가입경력">
            <SegmentedControl
              options={EXPERIENCE_OPTIONS}
              value={profile.experience}
              onChange={(experience) => patchProfile({ experience })}
              accessibilityLabel="자동차보험 가입경력"
            />
          </Field>

          <Field label="운전자 범위">
            <SegmentedControl
              options={SCOPE_OPTIONS}
              value={profile.scope}
              onChange={(scope) => patchProfile({ scope })}
              accessibilityLabel="운전자 범위"
            />
          </Field>

          <Field label="최근 3년 사고">
            <SegmentedControl
              options={RECENT_ACCIDENT_OPTIONS}
              value={profile.recentAccidents}
              onChange={(recentAccidents) => patchProfile({ recentAccidents })}
              accessibilityLabel="최근 3년 사고 건수"
            />
          </Field>

          <SwitchRow
            label="자기차량손해(자차) 포함"
            description="내 차 수리비를 보장하는 담보예요"
            value={profile.ownDamage}
            onChange={(ownDamage) => patchProfile({ ownDamage })}
          />

          <SliderRow
            label="연간 주행거리"
            valueText={formatKm(annualKm.value)}
            hint={`하루 평균 약 ${formatNumber(annualKm.value / 365)}km`}
            value={annualKm.value}
            min={ANNUAL_KM_MIN}
            max={ANNUAL_KM_MAX}
            step={1_000}
            buttonStep={1_000}
            onChange={annualKm.onChange}
            onChangeEnd={annualKm.onChangeEnd}
          />
        </View>
      </Card>

      <Card title="보험료" description="추정치 · 실제 보험료는 보험사마다 달라요">
        <ListRow label="기본 담보" sub="대인·대물·자기신체·무보험차" value={formatWonAsManwon(insurance.liabilityBaseWon)} />
        <ListRow
          label="자기차량손해"
          sub={profile.ownDamage ? `차량가액 ${formatManwon(cost.price.estimateManwon)} 기준` : '가입하지 않음'}
          value={profile.ownDamage ? formatWonAsManwon(insurance.ownDamageBaseWon) : '-'}
        />
        <ListRow label="나이" sub={`만 ${age.value}세`} value={formatFactor(insurance.factors.age)} />
        <ListRow
          label="가입경력"
          sub={EXPERIENCE_LABEL[profile.experience]}
          value={formatFactor(insurance.factors.experience)}
        />
        <ListRow label="운전자 범위" sub={SCOPE_LABEL[profile.scope]} value={formatFactor(insurance.factors.scope)} />
        <ListRow
          label="최근 3년 사고"
          sub={RECENT_ACCIDENT_LABEL[profile.recentAccidents]}
          value={formatFactor(insurance.factors.recentAccidents)}
        />
        <ListRow
          label="주행거리 특약 할인"
          sub={`연 ${formatKm(annualKm.value)}`}
          value={insurance.mileageDiscountRate > 0 ? `-${formatPercent(insurance.mileageDiscountRate)}` : '없음'}
        />
        <Divider />
        <ListRow
          label="예상 보험료"
          value={`연 ${formatWonAsManwon(insurance.totalWon)}`}
          valueSub={`${formatWonAsManwon(insurance.lowWon)} ~ ${formatWonAsManwon(insurance.highWon)}`}
          strong
        />
        {isCargo ? (
          <AppText variant="caption" color="textTertiary" style={styles.cardNote} testID="cargo-insurance-note">
            픽업트럭은 화물차로 등록돼 개인용이 아닌 업무용 자동차보험에 가입해요. 요율 체계가 달라서 실제 보험료는 이
            추정과 차이가 더 클 수 있어요.
          </AppText>
        ) : null}
        <Button
          label="보험다모아에서 실제 보험료 비교하기"
          variant="ghost"
          size="sm"
          icon="open-outline"
          iconAfter
          onPress={() => {
            Linking.openURL(INSURANCE_COMPARE_URL).catch(() => {});
          }}
          accessibilityHint="브라우저에서 보험 비교 공시 사이트를 엽니다"
          style={styles.linkButton}
        />
      </Card>

      <Card
        title="자동차세"
        description={`${now.getFullYear()}년 부과 기준 · 비영업용 ${isCargo ? '화물차' : '승용차'}`}>
        {carTax.isFlat ? (
          <ListRow
            label="자동차세"
            sub={isCargo ? '픽업트럭은 화물차라 배기량과 관계없이 정액' : '전기차는 배기량과 관계없이 정액'}
            value={formatWon(carTax.carTaxWon)}
          />
        ) : (
          <>
            <ListRow
              label="배기량 기준 세액"
              sub={`${formatNumber(car.variant.cc)}cc × ${carTax.wonPerCc}원`}
              value={formatWon(carTax.baseTaxWon)}
            />
            <ListRow
              label="차령 경감"
              sub={
                carTax.reductionRates[1] > 0
                  ? `${carTax.vehicleAge}년차 · ${formatPercent(carTax.reductionRates[1])}`
                  : `${carTax.vehicleAge}년차 · 3년차부터 경감`
              }
              value={ageReductionWon > 0 ? `-${formatWon(ageReductionWon)}` : '없음'}
            />
          </>
        )}
        <ListRow
          label="지방교육세"
          sub={isCargo ? '화물차에는 붙지 않아요' : '자동차세의 30%'}
          value={isCargo ? '없음' : formatWon(carTax.educationTaxWon)}
        />
        <Divider />
        <ListRow label="연간 납부액" value={formatWon(carTax.totalWon)} strong />
        <ListRow
          label="1월에 한꺼번에 내면"
          sub={`연납 공제 -${formatWon(carTax.prepayDiscountWon)}`}
          value={formatWon(carTax.totalWithPrepayWon)}
        />
      </Card>

      <Card title={fuelCostLabel}>
        <ListRow
          label="복합연비"
          sub={car.variant.label}
          value={`${car.variant.efficiency}km/${fuelUnit}`}
        />
        <ListRow
          label={`${FUEL_PRICE_NAME[FUEL_PRICE_KEY[car.variant.fuel]]} 단가`}
          sub={car.variant.fuel === 'hybrid' ? '하이브리드는 휘발유 기준' : FUEL_LABEL[car.variant.fuel]}
          value={`${formatNumber(fuel.unitPrice)}원/${fuelUnit}`}
        />
        <ListRow label="연간 사용량" sub={`연 ${formatKm(annualKm.value)}`} value={`${formatNumber(fuel.annualUsage)}${fuelUnit}`} />
        <ListRow label="1km당" value={`${formatNumber(fuel.wonPerKm)}원`} />
        <Divider />
        <ListRow label={`연간 ${fuelCostLabel}`} value={formatWonAsManwon(fuel.annualWon)} strong />
        <Button
          label="연료 단가 바꾸기"
          variant="ghost"
          size="sm"
          icon="chevron-forward"
          iconAfter
          onPress={() => router.navigate('/more')}
          style={styles.linkButton}
        />
      </Card>

      <Card title="정비·소모품비">
        <ListRow
          label="연간 예상 비용"
          sub={
            isEv
              ? '타이어·브레이크·감속기 오일·냉각수·정기검사 등'
              : '엔진오일·타이어·브레이크·배터리·정기검사 등'
          }
          value={formatWonAsManwon(cost.maintenanceWon)}
          strong
        />
        {isEv ? (
          <AppText variant="caption" color="textTertiary" style={styles.cardNote} testID="ev-maintenance-note">
            차급, 국산·수입 여부, 차령(약 {cost.price.ageYears.toFixed(1)}년), 주행거리로 추정한 평균값이에요.
            엔진오일 같은 소모품이 없어 같은 급 가솔린차의 {formatPercent(MAINTENANCE_MODEL.fuelFactor.ev)}로 잡았고,
            고전압 배터리 교체 같은 큰 수리비는 들어 있지 않아요.
          </AppText>
        ) : (
          <AppText variant="caption" color="textTertiary" style={styles.cardNote}>
            차급, 국산·수입 여부, 차령(약 {cost.price.ageYears.toFixed(1)}년), 주행거리로 추정한 평균값이에요. 큰 고장
            수리비는 들어 있지 않아요.
          </AppText>
        )}
        {batteryWarranty && batteryWarranty.status !== 'active' ? (
          <View style={styles.batteryNote} testID="battery-cost-note">
            <InfoNote tone="warning">
              {batteryWarranty.status === 'expired'
                ? '배터리 보증이 끝난 것으로 보여요. 배터리에 문제가 생기면 수리비를 직접 내야 하고, 그 비용은 이 계산에 없어요.'
                : '배터리 보증이 곧 끝나요. 보증이 끝난 뒤 배터리에 문제가 생기면 수리비를 직접 내야 하고, 그 비용은 이 계산에 없어요.'}{' '}
              남은 보증은 시세 탭에서 볼 수 있어요.
            </InfoNote>
          </View>
        ) : null}
      </Card>

      <Card title="살 때 드는 비용" description="추정 시세로 샀을 때">
        <ListRow label="차량 가격" value={formatManwon(cost.price.estimateManwon)} />
        <ListRow
          label="취득세"
          sub={`차량 가격의 ${formatPercent(acquisition.rate)}${isCargo ? ' · 화물차 세율' : ''}`}
          value={formatWon(acquisition.taxBeforeReliefWon)}
        />
        {acquisition.reliefWon > 0 ? (
          <ListRow
            label={acquisition.reliefReason === 'ev' ? '전기차 감면' : '경차 감면'}
            sub={`${now.getFullYear()}년 취득 기준`}
            value={`-${formatWon(acquisition.reliefWon)}`}
          />
        ) : null}
        <ListRow label="이전등록 부대비용" sub="인지·번호판·매도비 등 (추정)" value={formatWon(acquisition.extraWon)} />
        <Divider />
        <ListRow label="합계" value={formatWonAsManwon(priceWon + acquisition.totalWon)} strong />
      </Card>

      <Card title="오래 탈 때 총비용" description="차값 하락까지 넣은 실제 부담">
        <SegmentedControl
          options={TCO_OPTIONS}
          value={tcoYears}
          onChange={setTcoYears}
          accessibilityLabel="보유 기간"
        />
        <View style={styles.tcoRows}>
          <ListRow label="취득세·등록비" value={formatWonAsManwon(tco.acquisitionWon)} />
          <ListRow label={`${tco.years}년 유지비`} sub="보험료·세금·연료비·정비비" value={formatWonAsManwon(tco.runningWon)} />
          <ListRow
            label="차량 가치 하락"
            sub={`${formatWonAsManwon(tco.purchaseWon)} → ${tco.years}년 뒤 ${formatWonAsManwon(tco.resaleWon)}`}
            value={formatWonAsManwon(tco.depreciationWon)}
          />
          <Divider />
          <ListRow
            label={`${tco.years}년 총비용`}
            value={formatWonAsManwon(tco.totalWon)}
            valueSub={`한 달에 ${formatWonAsManwon(tco.monthlyWon)}꼴`}
            strong
          />
        </View>
      </Card>

      <InfoNote>
        자동차세와 취득세는 현행 세법대로 계산하고, 보험료·정비비·시세는 평균적인 수준으로 추정한 값이에요.
        실제 금액은 보험사, 할인 특약, 운전 습관, 차량 상태에 따라 달라질 수 있어요.
      </InfoNote>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: 2,
    marginBottom: 2,
  },
  breakdown: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  fields: {
    gap: spacing.xl,
  },
  linkButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    marginLeft: -spacing.md,
  },
  cardNote: {
    marginTop: spacing.xs,
  },
  batteryNote: {
    marginTop: spacing.md,
  },
  tcoRows: {
    marginTop: spacing.md,
  },
});
