import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AdBanner } from '@/ads/AdBanner';
import { INLINE_AD_AFTER_INDEX } from '@/ads/config';
import { CandidateCard } from '@/components/car/CandidateCard';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Field } from '@/components/ui/Field';
import { ScreenTitle } from '@/components/ui/Screen';
import { SliderRow } from '@/components/ui/SliderRow';
import { BODY_LABEL, BODY_ORDER, formatCarName, FUEL_LABEL, SEGMENT_LABEL } from '@/data/catalog';
import { PHOTO_COUNT } from '@/data/photos';
import {
  buildSegmentLadder,
  DEFAULT_LOWER_RATIO,
  EMPTY_BUDGET_FILTERS,
  findBudgetCandidates,
  sortCandidates,
  type BudgetCandidate,
  type BudgetFilters,
} from '@/domain/budget';
import { formatManwon } from '@/domain/format';
import { isSameCar } from '@/domain/selection';
import { calcOwnershipCost } from '@/domain/tco';
import type { BodyType, FuelType, Origin, Segment } from '@/domain/types';
import {
  BUDGET_MAX_MANWON,
  BUDGET_MIN_MANWON,
  COMPARE_MAX,
  type BudgetSortKey,
} from '@/state/defaults';
import { useDraftNumber, useNow } from '@/state/hooks';
import { useAppStore } from '@/state/store';
import { colors, CONTENT_MAX_WIDTH, spacing } from '@/theme';

const QUICK_BUDGETS = [500, 1_000, 1_500, 2_000, 3_000, 4_000, 5_000, 7_000];

const SORT_OPTIONS: { value: BudgetSortKey; label: string }[] = [
  { value: 'newest', label: '최신 연식순' },
  { value: 'priceHigh', label: '가격 높은순' },
  { value: 'segmentHigh', label: '큰 차급순' },
  { value: 'costLow', label: '유지비 낮은순' },
];

const BODIES: BodyType[] = BODY_ORDER;
const FUELS: FuelType[] = ['gasoline', 'diesel', 'lpg', 'hybrid', 'ev'];
const ORIGIN_OPTIONS: { value: Origin | 'all'; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'domestic', label: '국산' },
  { value: 'import', label: '수입' },
];

interface CandidateWithCost extends BudgetCandidate {
  /** 월 유지비(원) */
  monthlyWon: number;
}

type Row = { type: 'car'; key: string; candidate: CandidateWithCost } | { type: 'ad'; key: string };

function toggleIn<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

/** 필터 패널에서 고른 조건 수. 차급은 '차급별로 보면' 카드에서 따로 고른다 */
function countPanelFilters(filters: BudgetFilters): number {
  return filters.bodies.length + filters.fuels.length + (filters.origin === 'all' ? 0 : 1);
}

export default function BudgetScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const now = useNow();

  const budgetManwon = useAppStore((state) => state.budgetManwon);
  const filters = useAppStore((state) => state.budgetFilters);
  const sort = useAppStore((state) => state.budgetSort);
  const profile = useAppStore((state) => state.profile);
  const fuelPrices = useAppStore((state) => state.fuelPrices);
  const compare = useAppStore((state) => state.compare);
  const setBudgetManwon = useAppStore((state) => state.setBudgetManwon);
  const setFilters = useAppStore((state) => state.setBudgetFilters);
  const setSort = useAppStore((state) => state.setBudgetSort);
  const setSelection = useAppStore((state) => state.setSelection);
  const toggleCompare = useAppStore((state) => state.toggleCompare);
  const clearCompare = useAppStore((state) => state.clearCompare);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [compareFull, setCompareFull] = useState(false);

  // 슬라이더를 끄는 동안에는 숫자만 바꾸고, 목록은 손을 뗀 뒤에 다시 찾는다
  const budget = useDraftNumber(budgetManwon, setBudgetManwon);

  useEffect(() => {
    if (!compareFull) return;
    const timer = setTimeout(() => setCompareFull(false), 3_000);
    return () => clearTimeout(timer);
  }, [compareFull]);

  const candidates = useMemo(
    () => findBudgetCandidates(budgetManwon, filters, now),
    [budgetManwon, filters, now],
  );

  // 차급별 요약은 차급 필터와 관계없이 모든 차급을 보여준다(다른 필터는 그대로 적용)
  const ladder = useMemo(() => {
    const all =
      filters.segments.length === 0
        ? candidates
        : findBudgetCandidates(budgetManwon, { ...filters, segments: [] }, now);
    return buildSegmentLadder(all);
  }, [candidates, budgetManwon, filters, now]);

  const rows = useMemo<Row[]>(() => {
    const withCost: CandidateWithCost[] = candidates.map((candidate) => ({
      ...candidate,
      monthlyWon: calcOwnershipCost(candidate.car, profile, fuelPrices, now).monthlyWon,
    }));
    const sorted =
      sort === 'costLow'
        ? [...withCost].sort(
            (a, b) => a.monthlyWon - b.monthlyWon || b.price.estimateManwon - a.price.estimateManwon,
          )
        : (sortCandidates(withCost, sort) as CandidateWithCost[]);

    const result: Row[] = sorted.map((candidate) => ({ type: 'car', key: candidate.key, candidate }));
    if (result.length > INLINE_AD_AFTER_INDEX) {
      result.splice(INLINE_AD_AFTER_INDEX, 0, { type: 'ad', key: 'inline-ad' });
    }
    return result;
  }, [candidates, profile, fuelPrices, now, sort]);

  const filterCount = countPanelFilters(filters);

  const onToggleSegment = (segment: Segment) =>
    setFilters({ ...filters, segments: toggleIn(filters.segments, segment) });
  const lowerBound = Math.round((budgetManwon * DEFAULT_LOWER_RATIO) / 10) * 10;

  const onToggleCompare = (candidate: BudgetCandidate) => {
    const result = toggleCompare(candidate.car.selection);
    setCompareFull(result === 'full');
  };

  const onOpenCar = (candidate: BudgetCandidate) => {
    setSelection(candidate.car.selection);
    router.navigate('/');
  };

  const header = (
    <View style={styles.header}>
      <ScreenTitle title="예산으로 찾기" subtitle="비슷한 예산으로 살 수 있는 차를 비교해 보세요" />

      <Card>
        <SliderRow
          label="내 예산"
          valueText={formatManwon(budget.value)}
          value={budget.value}
          min={BUDGET_MIN_MANWON}
          max={BUDGET_MAX_MANWON}
          step={50}
          buttonStep={100}
          onChange={budget.onChange}
          onChangeEnd={budget.onChangeEnd}
        />
        <View style={[styles.chipWrap, styles.quickRow]}>
          {QUICK_BUDGETS.map((value) => (
            <Chip
              key={value}
              label={formatManwon(value, false)}
              accessibilityLabel={`예산 ${formatManwon(value)}`}
              selected={budgetManwon === value}
              onPress={() => setBudgetManwon(value)}
            />
          ))}
        </View>
      </Card>

      {ladder.length > 0 ? (
        <Card
          flush
          title="차급별로 보면"
          description="같은 예산이면 차급이 올라갈수록 연식은 오래돼요. 눌러서 그 차급만 볼 수 있어요."
          action={
            filters.segments.length > 0 ? (
              <Button
                label="전체 보기"
                variant="ghost"
                size="sm"
                onPress={() => setFilters({ ...filters, segments: [] })}
              />
            ) : undefined
          }>
          {ladder.map((step) => {
            const selected = filters.segments.includes(step.segment);
            return (
              <Pressable
                key={step.segment}
                onPress={() => onToggleSegment(step.segment)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`${SEGMENT_LABEL[step.segment]}, ${formatCarName(step.best.car)} ${step.best.car.selection.year}년식까지, ${step.count}종`}
                style={({ pressed }) => [
                  styles.ladderRow,
                  selected ? styles.ladderRowSelected : null,
                  pressed ? styles.pressed : null,
                ]}
                testID={`ladder-${step.segment}`}>
                <AppText
                  variant="body"
                  weight="semibold"
                  color={selected ? 'primaryInk' : 'text'}
                  style={styles.ladderSegment}>
                  {SEGMENT_LABEL[step.segment]}
                </AppText>
                <View style={styles.ladderText}>
                  <AppText variant="label" weight="regular" color="textSecondary" numberOfLines={1}>
                    {formatCarName(step.best.car)}
                  </AppText>
                  <AppText variant="caption" color="textTertiary">
                    {step.count > 1 ? `외 ${step.count - 1}종` : '1종'}
                  </AppText>
                </View>
                <AppText variant="body" weight="semibold" tabular>
                  {step.best.car.selection.year}년식
                </AppText>
                <Ionicons
                  name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                  size={20}
                  color={selected ? colors.primary : colors.borderStrong}
                />
              </Pressable>
            );
          })}
        </Card>
      ) : null}

      <Card>
        <View style={styles.filterHeader}>
          <Pressable
            onPress={() => setFiltersOpen(!filtersOpen)}
            accessibilityRole="button"
            accessibilityState={{ expanded: filtersOpen }}
            accessibilityLabel={filterCount > 0 ? `조건 필터, ${filterCount}개 적용 중` : '조건 필터'}
            style={({ pressed }) => [styles.filterToggle, pressed ? styles.pressed : null]}
            testID="toggle-filters">
            <Ionicons name="options-outline" size={18} color={colors.text} />
            <AppText variant="body" weight="semibold">
              조건 필터
            </AppText>
            {filterCount > 0 ? (
              <View style={styles.badge}>
                <AppText variant="caption" weight="semibold" color="onPrimary">
                  {filterCount}
                </AppText>
              </View>
            ) : null}
            <Ionicons name={filtersOpen ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textTertiary} />
          </Pressable>
          {filterCount > 0 ? (
            <Button
              label="초기화"
              variant="ghost"
              size="sm"
              onPress={() => setFilters({ ...EMPTY_BUDGET_FILTERS, segments: filters.segments })}
            />
          ) : null}
        </View>

        {filtersOpen ? (
          <View style={styles.filterGroups}>
            <Field label="차종">
              <View style={styles.chipWrap}>
                {BODIES.map((body) => (
                  <Chip
                    key={body}
                    label={BODY_LABEL[body]}
                    role="checkbox"
                    selected={filters.bodies.includes(body)}
                    onPress={() => setFilters({ ...filters, bodies: toggleIn(filters.bodies, body) })}
                  />
                ))}
              </View>
            </Field>
            <Field label="연료">
              <View style={styles.chipWrap}>
                {FUELS.map((fuel) => (
                  <Chip
                    key={fuel}
                    label={FUEL_LABEL[fuel]}
                    role="checkbox"
                    selected={filters.fuels.includes(fuel)}
                    onPress={() => setFilters({ ...filters, fuels: toggleIn(filters.fuels, fuel) })}
                  />
                ))}
              </View>
            </Field>
            <Field label="국산·수입">
              <View style={styles.chipWrap}>
                {ORIGIN_OPTIONS.map((option) => (
                  <Chip
                    key={option.value}
                    label={option.label}
                    role="radio"
                    selected={filters.origin === option.value}
                    onPress={() => setFilters({ ...filters, origin: option.value })}
                  />
                ))}
              </View>
            </Field>
          </View>
        ) : null}
      </Card>

      <View style={styles.resultHeader}>
        <AppText variant="h3" accessibilityRole="header" testID="result-count">
          살 수 있는 차 {candidates.length}종
        </AppText>
        <AppText variant="label" weight="regular" color="textTertiary">
          {formatManwon(lowerBound, false)} ~ {formatManwon(budgetManwon)} 사이에서, 차종마다 가장 최신 연식·높은
          트림을 골랐어요. 평균 주행거리·무사고 기준이에요.
        </AppText>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.sortRow}
          accessibilityRole="radiogroup"
          accessibilityLabel="정렬 기준">
          {SORT_OPTIONS.map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              role="radio"
              selected={sort === option.value}
              onPress={() => setSort(option.value)}
            />
          ))}
        </ScrollView>
      </View>
    </View>
  );

  return (
    <View style={styles.root} testID="budget-screen">
      <FlatList
        data={rows}
        keyExtractor={(row) => row.key}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="조건에 맞는 차가 없어요"
            description="예산을 조금 올리거나 필터를 줄여 보세요."
          />
        }
        renderItem={({ item }) =>
          item.type === 'ad' ? (
            <AdBanner placement="inline" />
          ) : (
            <CandidateCard
              car={item.candidate.car}
              priceManwon={item.candidate.price.estimateManwon}
              monthlyWon={item.candidate.monthlyWon}
              compared={compare.some((selection) => isSameCar(selection, item.candidate.car.selection))}
              onPress={() => onOpenCar(item.candidate)}
              onToggleCompare={() => onToggleCompare(item.candidate)}
              showPhoto={PHOTO_COUNT > 0}
            />
          )
        }
        ItemSeparatorComponent={Separator}
        contentContainerStyle={[styles.listContent, { paddingTop: insets.top + spacing.lg }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />

      {compare.length > 0 ? (
        <View style={styles.compareBar}>
          <View style={styles.compareBarInner}>
            <View style={styles.compareText}>
              <AppText variant="body" weight="semibold" testID="compare-count">
                비교함 {compare.length}/{COMPARE_MAX}대
              </AppText>
              <AppText variant="caption" color={compareFull ? 'warning' : 'textTertiary'}>
                {compareFull
                  ? `${COMPARE_MAX}대까지만 담을 수 있어요`
                  : compare.length < 2
                    ? '한 대 더 담으면 비교할 수 있어요'
                    : '시세와 유지비를 나란히 비교해요'}
              </AppText>
            </View>
            <Button label="비우기" variant="ghost" size="sm" onPress={clearCompare} />
            <Button
              label="비교하기"
              size="sm"
              disabled={compare.length < 2}
              onPress={() => router.push('/compare')}
              testID="open-compare"
            />
          </View>
        </View>
      ) : null}
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH + spacing.lg * 2,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  header: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  quickRow: {
    marginTop: spacing.md,
  },
  chipRow: {
    gap: spacing.sm,
    paddingRight: spacing.sm,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  filterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  filterToggle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 36,
  },
  pressed: {
    opacity: 0.6,
  },
  badge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterGroups: {
    gap: spacing.lg,
    marginTop: spacing.lg,
  },
  ladderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  ladderRowSelected: {
    backgroundColor: colors.primarySoft,
  },
  ladderSegment: {
    width: 52,
  },
  ladderText: {
    flex: 1,
    gap: 1,
  },
  resultHeader: {
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    marginTop: spacing.sm,
  },
  sortRow: {
    marginTop: spacing.sm,
  },
  separator: {
    height: spacing.md,
  },
  compareBar: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  compareBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  },
  compareText: {
    flex: 1,
  },
});
