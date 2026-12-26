import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Field } from '@/components/ui/Field';
import { Screen } from '@/components/ui/Screen';
import {
  BODY_LABEL,
  getMaker,
  getModel,
  getModelsByMaker,
  MAKERS,
  MODELS,
  SEGMENT_LABEL,
} from '@/data/catalog';
import type { CarModel, MakerId } from '@/domain/types';
import { useAppStore } from '@/state/store';
import { colors, fonts, radius, spacing } from '@/theme';

const DOMESTIC_MAKERS = MAKERS.filter((maker) => maker.origin === 'domestic');
const IMPORT_MAKERS = MAKERS.filter((maker) => maker.origin === 'import');

/** 검색용으로 공백을 없애고 소문자로 맞춘다 */
function normalize(text: string): string {
  return text.replace(/\s+/g, '').toLowerCase();
}

/** 차종 이름·제조사·세대 이름을 이어 붙인 검색 대상 문자열 */
function searchText(model: CarModel): string {
  const maker = getMaker(model.maker).name;
  const generations = model.generations.map((generation) => generation.name).join('');
  return normalize(`${maker}${model.name}${generations}`);
}

function formatYearSpan(model: CarModel): string {
  const from = Math.min(...model.generations.map((generation) => generation.years[0]));
  const onSale = model.generations.some((generation) => generation.years[1] === null);
  if (onSale) return `${from}년~현재`;
  const to = Math.max(...model.generations.map((generation) => generation.years[1] ?? from));
  return `${from}~${to}년`;
}

export default function SelectCarScreen() {
  const router = useRouter();
  const currentModelId = useAppStore((state) => state.selection?.modelId);
  const currentMaker = currentModelId ? getModel(currentModelId)?.maker : undefined;

  const [makerId, setMakerId] = useState<MakerId>(currentMaker ?? 'hyundai');
  const [query, setQuery] = useState('');

  const keyword = normalize(query);
  const searching = keyword.length > 0;
  const models = searching
    ? MODELS.filter((model) => searchText(model).includes(keyword))
    : getModelsByMaker(makerId);

  return (
    <Screen safeBottom testID="select-car">
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={colors.textTertiary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="차 이름으로 검색 (예: 아반떼, 쏘렌토)"
          placeholderTextColor={colors.textTertiary}
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          clearButtonMode="while-editing"
          accessibilityLabel="차 이름 검색"
          testID="car-search"
        />
        {searching ? (
          <Pressable
            onPress={() => setQuery('')}
            accessibilityRole="button"
            accessibilityLabel="검색어 지우기"
            hitSlop={10}>
            <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
          </Pressable>
        ) : null}
      </View>

      {searching ? null : (
        <Card>
          <View style={styles.makerGroups}>
            <Field label="국산">
              <MakerChips makers={DOMESTIC_MAKERS} selected={makerId} onSelect={setMakerId} />
            </Field>
            <Field label="수입">
              <MakerChips makers={IMPORT_MAKERS} selected={makerId} onSelect={setMakerId} />
            </Field>
          </View>
        </Card>
      )}

      {models.length === 0 ? (
        <EmptyState
          icon="car-outline"
          title="찾는 차가 없어요"
          description="다른 이름으로 검색하거나 제조사에서 골라 보세요. 아직 등록되지 않은 차종일 수 있어요."
        />
      ) : (
        <Card flush title={searching ? `검색 결과 ${models.length}개` : `${getMaker(makerId).name} 차종`}>
          {models.map((model, index) => (
            <Pressable
              key={model.id}
              onPress={() => router.push({ pathname: '/select-car/[modelId]', params: { modelId: model.id } })}
              accessibilityRole="button"
              accessibilityLabel={`${getMaker(model.maker).name} ${model.name}, ${SEGMENT_LABEL[model.segment]} ${BODY_LABEL[model.body]}`}
              style={({ pressed }) => [
                styles.modelRow,
                index > 0 ? styles.modelRowBorder : null,
                pressed ? styles.modelRowPressed : null,
              ]}
              testID={`model-${model.id}`}>
              <View style={styles.modelText}>
                <AppText variant="body" weight="semibold">
                  {searching ? `${getMaker(model.maker).name} ${model.name}` : model.name}
                </AppText>
                <AppText variant="caption" color="textTertiary">
                  {SEGMENT_LABEL[model.segment]} · {BODY_LABEL[model.body]} · {formatYearSpan(model)}
                </AppText>
              </View>
              {model.id === currentModelId ? (
                <AppText variant="caption" weight="semibold" color="primaryInk">
                  선택 중
                </AppText>
              ) : null}
              <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
            </Pressable>
          ))}
        </Card>
      )}
    </Screen>
  );
}

function MakerChips({
  makers,
  selected,
  onSelect,
}: {
  makers: typeof MAKERS;
  selected: MakerId;
  onSelect: (id: MakerId) => void;
}) {
  return (
    <View style={styles.chipWrap} accessibilityRole="radiogroup">
      {makers.map((maker) => (
        <Chip
          key={maker.id}
          label={maker.name}
          role="radio"
          selected={maker.id === selected}
          onPress={() => onSelect(maker.id)}
          testID={`maker-${maker.id}`}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 48,
    paddingHorizontal: spacing.md + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  searchInput: {
    flex: 1,
    minHeight: 46,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 0,
  },
  makerGroups: {
    gap: spacing.lg,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  modelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 60,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  modelRowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  modelRowPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  modelText: {
    flex: 1,
    gap: 2,
  },
});
