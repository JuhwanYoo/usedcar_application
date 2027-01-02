import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { AppText, type TextColor } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { InfoNote } from '@/components/ui/InfoNote';
import { ListRow } from '@/components/ui/ListRow';
import {
  estimateBatteryWarranty,
  formatBatteryTerms,
  formatYearsLeft,
  getBatteryWarranty,
  type BatteryWarrantyEstimate,
  type BatteryWarrantyStatus,
} from '@/domain/battery';
import { formatKm, formatKmShort } from '@/domain/format';
import type { ResolvedCar } from '@/domain/types';
import { colors, radius, spacing } from '@/theme';

type IconName = keyof typeof Ionicons.glyphMap;

/** 상태는 색만으로 나누지 않고 아이콘과 글자를 함께 쓴다 */
const STATUS_BADGE: Record<
  BatteryWarrantyStatus,
  { label: string; icon: IconName; color: TextColor; background: string }
> = {
  active: { label: '보증 남음', icon: 'shield-checkmark-outline', color: 'positive', background: colors.positiveSoft },
  ending: { label: '곧 끝남', icon: 'time-outline', color: 'warning', background: colors.warningSoft },
  expired: { label: '만료 추정', icon: 'alert-circle-outline', color: 'critical', background: colors.criticalSoft },
};

/** '남은 기간' 줄에 보여 줄 값과 그 아래 설명 */
function describePeriod(estimate: BatteryWarrantyEstimate): { value: string; sub: string } {
  if (estimate.period === 'over') return { value: '지났어요', sub: `${estimate.endYear}년 무렵 끝남` };
  if (estimate.period === 'thisYear') return { value: '올해까지', sub: '등록한 달에 따라 이미 끝났을 수 있어요' };
  return { value: formatYearsLeft(estimate.yearsLeft), sub: `${estimate.endYear}년 무렵까지` };
}

/** 지금처럼 타면 보증이 어떻게 되는지 한두 문장으로 */
function describeOutlook(estimate: BatteryWarrantyEstimate, annualKm: number): string {
  const checkBattery = '배터리를 바꾸게 되면 큰돈이 드니 배터리 상태를 꼭 확인하세요.';
  if (estimate.period === 'over') {
    return `보증 기간이 지나 배터리 보증이 끝난 것으로 보여요. ${checkBattery}`;
  }
  if (estimate.kmLeft === 0) {
    return `지금 주행거리로는 보증 거리를 넘겨 배터리 보증이 끝난 것으로 보여요. ${checkBattery}`;
  }
  if (estimate.period === 'thisYear') {
    return '보증 기간이 올해 끝나요. 등록한 달에 따라 이미 끝났을 수 있으니 보증서의 날짜를 확인하세요.';
  }
  const pace = `한 해 ${formatKm(annualKm)}씩 타면`;
  const usable = formatYearsLeft(estimate.usableYears);
  const outlook =
    estimate.limitedBy === 'km'
      ? `${pace} 거리가 기간보다 먼저 차서, 보증은 ${usable} 더 받을 수 있어요.`
      : `${pace} ${estimate.endYear}년 무렵까지 ${usable} 더 보증받을 수 있어요.`;
  return estimate.status === 'ending' ? `${outlook} 보증이 끝난 뒤를 생각해 배터리 상태를 꼭 확인하세요.` : outlook;
}

interface EvBatteryCardProps {
  car: ResolvedCar;
  now: Date;
  /** 앞으로 한 해에 타는 거리(운전자 정보의 연간 주행거리) */
  annualKm: number;
}

/**
 * 전기차를 골랐을 때 보여 주는 남은 배터리 보증.
 * 전기차가 아니면 아무것도 그리지 않는다. 사기 전에 확인할 것은 EvChecklistCard 가 보여 준다.
 */
export function EvBatteryCard({ car, now, annualKm }: EvBatteryCardProps) {
  const warranty = getBatteryWarranty(car);
  if (!warranty) return null;

  const estimate = estimateBatteryWarranty(car, now, annualKm);
  const badge = estimate ? STATUS_BADGE[estimate.status] : null;
  const period = estimate ? describePeriod(estimate) : null;

  return (
    <Card
      title="배터리 보증"
      description="제조사의 신차 보증 기준이에요"
      action={
        badge ? (
          <View style={[styles.badge, { backgroundColor: badge.background }]} testID="battery-status">
            <Ionicons name={badge.icon} size={14} color={colors[badge.color]} />
            <AppText variant="caption" weight="semibold" color={badge.color}>
              {badge.label}
            </AppText>
          </View>
        ) : null
      }>
      <View testID="battery-card">
        {estimate && period ? (
          <>
            <ListRow
              label="보증 조건"
              sub={estimate.terms.km === null ? '기간만 따져요' : '기간과 거리 중 먼저 닿는 쪽까지'}
              value={formatBatteryTerms(estimate.terms)}
              valueSub={
                estimate.terms.capacityPercent
                  ? `용량 ${estimate.terms.capacityPercent}% 아래면 보증 수리`
                  : undefined
              }
            />
            <ListRow
              label="남은 기간"
              sub={`${car.selection.year}년식 기준`}
              value={period.value}
              valueSub={period.sub}
            />
            {/* 기간이 이미 지났으면 거리가 남아 있어도 보증은 끝난 것이라, 남은 거리는 보여 주지 않는다 */}
            {estimate.kmLeft !== null && estimate.period !== 'over' ? (
              <ListRow
                label="남은 거리"
                sub={`지금 ${formatKm(car.selection.mileageKm)} 기준`}
                value={estimate.kmLeft > 0 ? formatKmShort(estimate.kmLeft) : '넘었어요'}
              />
            ) : null}
            <View style={styles.note}>
              <InfoNote tone={estimate.status === 'active' ? 'info' : 'warning'}>
                {describeOutlook(estimate, annualKm)}
              </InfoNote>
            </View>
          </>
        ) : (
          <InfoNote>
            이 차의 배터리 보증 조건은 확인하지 못했어요. 보증서나 제조사 서비스센터에서 보증 기간과 거리를 확인해
            주세요.
          </InfoNote>
        )}

        {warranty.note ? (
          <AppText variant="caption" color="textTertiary" style={styles.termsNote}>
            {warranty.note}
          </AppText>
        ) : null}

        {estimate ? (
          <AppText variant="caption" color="textTertiary" style={styles.footnote}>
            등록한 달을 몰라 연식의 한가운데(7월)에 등록한 것으로 계산했어요. 보증 조건은 연식과 구매 조건에 따라 다를
            수 있으니 보증서로 확인하세요.
          </AppText>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  note: {
    marginTop: spacing.sm,
  },
  termsNote: {
    marginTop: spacing.sm,
  },
  footnote: {
    marginTop: spacing.md,
  },
});
