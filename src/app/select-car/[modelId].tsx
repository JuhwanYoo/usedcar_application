import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CarPhoto } from '@/components/car/CarPhoto';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import {
  formatGenerationName,
  formatGenerationYears,
  getGenerationYears,
  getMaker,
  getModel,
  getVariantsForYear,
} from '@/data/catalog';
import { getGenerationPhoto, getLookChangeYears } from '@/data/photos';
import { formatManwon } from '@/domain/format';
import { estimatePrice, getNewPriceManwon } from '@/domain/price';
import {
  createSelection,
  describeVariantSpec,
  getDefaultGeneration,
  getDefaultVariant,
  getDefaultYear,
  GRADE_LABEL,
  isSameCar,
} from '@/domain/selection';
import type { CarModel, CarSelection, Generation, TrimGrade } from '@/domain/types';
import { useNow } from '@/state/hooks';
import { useAppStore } from '@/state/store';
import { colors, radius, spacing } from '@/theme';

const GRADE_OPTIONS: { value: TrimGrade; label: string }[] = [
  { value: 'low', label: GRADE_LABEL.low },
  { value: 'mid', label: GRADE_LABEL.mid },
  { value: 'high', label: GRADE_LABEL.high },
];

export default function SelectCarDetailScreen() {
  const router = useRouter();
  const { modelId } = useLocalSearchParams<{ modelId: string }>();
  const model = typeof modelId === 'string' ? getModel(modelId) : undefined;

  if (!model) {
    return (
      <Screen safeBottom>
        <EmptyState
          icon="car-outline"
          title="차량 정보를 찾을 수 없어요"
          description="목록에서 다시 골라 주세요."
          action={<Button label="차량 목록으로" onPress={() => router.replace('/select-car')} />}
        />
      </Screen>
    );
  }

  return <DetailForm model={model} />;
}

interface FormState {
  generationId: string;
  year: number;
  variantId: string;
  grade: TrimGrade;
}

/** 처음 보여줄 값: 이미 이 차종을 보고 있었다면 그 값, 아니면 3년 된 차 기준 기본값 */
function getInitialForm(model: CarModel, current: CarSelection | null, now: Date): FormState {
  if (current && current.modelId === model.id) {
    return {
      generationId: current.generationId,
      year: current.year,
      variantId: current.variantId,
      grade: current.grade,
    };
  }
  const generation = getDefaultGeneration(model, now);
  const year = getDefaultYear(generation, now);
  return {
    generationId: generation.id,
    year,
    variantId: getDefaultVariant(generation, year).id,
    grade: 'mid',
  };
}

function DetailForm({ model }: { model: CarModel }) {
  const router = useRouter();
  const now = useNow();
  const current = useAppStore((state) => state.selection);
  const setSelection = useAppStore((state) => state.setSelection);
  const [form, setForm] = useState<FormState>(() => getInitialForm(model, current, now));

  const maker = getMaker(model.maker);
  const generation =
    model.generations.find((item) => item.id === form.generationId) ?? model.generations[0];
  const years = getGenerationYears(generation);
  const variants = getVariantsForYear(generation, form.year);
  const variant = variants.find((item) => item.id === form.variantId) ?? variants[0] ?? generation.variants[0];

  const draft = createSelection(model, generation, form.year, variant, form.grade, now);
  // 같은 차를 다시 고른 경우에는 입력해 둔 주행거리·사고 이력을 그대로 둔다
  const selection: CarSelection =
    current && isSameCar(current, draft)
      ? { ...draft, mileageKm: current.mileageKm, accident: current.accident }
      : draft;
  const price = estimatePrice({ maker, model, generation, variant, selection }, now);
  // 세대마다 생김새가 달라서 사진을 함께 보여준다. 사진이 하나도 없는 차종은 빈 자리를 두지 않는다
  const showPhotos = model.generations.some((item) => getGenerationPhoto(model.id, item.id) !== null);
  // 부분변경으로 겉모습이 달라진 세대는 연식에 따라 사진이 바뀐다
  const lookChangeYears = getLookChangeYears(model.id, generation.id);

  const onSelectGeneration = (next: Generation) => {
    const year = getDefaultYear(next, now);
    setForm({ ...form, generationId: next.id, year, variantId: getDefaultVariant(next, year).id });
  };

  const onSelectYear = (year: number) => {
    const available = getVariantsForYear(generation, year);
    const keep = available.some((item) => item.id === form.variantId);
    setForm({ ...form, year, variantId: keep ? form.variantId : getDefaultVariant(generation, year).id });
  };

  const onConfirm = () => {
    setSelection(selection);
    // 차량 선택 화면들을 모두 닫고 원래 보던 탭으로 돌아간다
    if (router.canDismiss()) router.dismissAll();
    else router.replace('/');
  };

  return (
    <>
      <Stack.Screen options={{ title: `${maker.name} ${model.name}` }} />
      <Screen
        safeBottom
        testID="select-car-detail"
        footer={
          <View style={styles.footer}>
            <View style={styles.footerText}>
              <AppText variant="caption" color="textTertiary">
                예상 시세
              </AppText>
              <AppText variant="h3" testID="detail-price">
                약 {formatManwon(price.estimateManwon)}
              </AppText>
            </View>
            <Button label="이 차로 보기" onPress={onConfirm} style={styles.footerButton} testID="confirm-car" />
          </View>
        }>
        <Card title="세대" description="같은 이름이라도 세대마다 디자인과 가격이 달라요">
          <View style={styles.optionList} accessibilityRole="radiogroup">
            {[...model.generations].reverse().map((item) => (
              <OptionRow
                key={item.id}
                title={item.name}
                subtitle={formatGenerationYears(item)}
                selected={item.id === generation.id}
                onPress={() => onSelectGeneration(item)}
                leading={
                  showPhotos ? (
                    <CarPhoto
                      // 고른 세대는 고른 연식의 모습을, 나머지는 그 세대를 골랐을 때 처음 잡히는 연식의 모습을 보여준다
                      photo={getGenerationPhoto(
                        model.id,
                        item.id,
                        item.id === generation.id ? form.year : getDefaultYear(item, now),
                      )}
                      name={formatGenerationName(maker, item)}
                      size="card"
                    />
                  ) : undefined
                }
                testID={`generation-${item.id}`}
              />
            ))}
          </View>
        </Card>

        <Card
          title="연식"
          description={
            lookChangeYears.length > 0
              ? `${lookChangeYears.map((year) => `${year}년식`).join(', ')}부터 부분변경 모델 사진으로 바뀌어요`
              : undefined
          }>
          <View style={styles.chipWrap} accessibilityRole="radiogroup">
            {years.map((year) => (
              <Chip
                key={year}
                label={`${year}`}
                role="radio"
                accessibilityLabel={`${year}년식`}
                selected={year === form.year}
                onPress={() => onSelectYear(year)}
                testID={`year-${year}`}
              />
            ))}
          </View>
        </Card>

        <Card title="엔진·연료" description={`${form.year}년식에 판매된 구성`}>
          <View style={styles.optionList} accessibilityRole="radiogroup">
            {variants.map((item) => (
              <OptionRow
                key={item.id}
                title={item.label}
                subtitle={describeVariantSpec(item)}
                selected={item.id === variant.id}
                onPress={() => setForm({ ...form, variantId: item.id })}
                testID={`variant-${item.id}`}
              />
            ))}
          </View>
        </Card>

        <Card title="트림 등급" description="정확한 트림을 몰라도 대략적인 등급만 고르면 돼요">
          <SegmentedControl
            options={GRADE_OPTIONS}
            value={form.grade}
            onChange={(grade) => setForm({ ...form, grade })}
            accessibilityLabel="트림 등급"
          />
          <View style={styles.gradePrices}>
            {GRADE_OPTIONS.map((option) => (
              <AppText
                key={option.value}
                variant="caption"
                color={option.value === form.grade ? 'text' : 'textTertiary'}
                weight={option.value === form.grade ? 'semibold' : 'regular'}
                align="center"
                style={styles.gradePrice}>
                신차 {formatManwon(getNewPriceManwon(variant, option.value), false)}
              </AppText>
            ))}
          </View>
        </Card>
      </Screen>
    </>
  );
}

function OptionRow({
  title,
  subtitle,
  selected,
  onPress,
  leading,
  testID,
}: {
  title: string;
  subtitle: string;
  selected: boolean;
  onPress: () => void;
  /** 글자 앞에 두는 요소 (사진 등) */
  leading?: ReactNode;
  testID?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={`${title}, ${subtitle}`}
      accessibilityState={{ checked: selected }}
      style={({ pressed }) => [
        styles.option,
        selected ? styles.optionSelected : null,
        pressed ? styles.optionPressed : null,
      ]}
      testID={testID}>
      {leading}
      <View style={styles.optionText}>
        <AppText variant="body" weight={selected ? 'semibold' : 'medium'} color={selected ? 'primaryInk' : 'text'}>
          {title}
        </AppText>
        <AppText variant="caption" color="textTertiary">
          {subtitle}
        </AppText>
      </View>
      <Ionicons
        name={selected ? 'radio-button-on' : 'radio-button-off'}
        size={20}
        color={selected ? colors.primary : colors.borderStrong}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  optionList: {
    gap: spacing.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  optionPressed: {
    opacity: 0.6,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  gradePrices: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    paddingHorizontal: 3,
    gap: 2,
  },
  gradePrice: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  footerText: {
    gap: 1,
  },
  footerButton: {
    flex: 1,
  },
});
