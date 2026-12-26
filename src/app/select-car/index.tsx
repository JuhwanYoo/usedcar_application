import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { CarPhoto } from '@/components/car/CarPhoto';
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
  SEGMENT_LABEL,
} from '@/data/catalog';
import { normalizeSearchText, searchModels } from '@/data/catalog/search';
import { getModelPhoto } from '@/data/photos';
import type { CarModel, MakerId } from '@/domain/types';
import { useAppStore } from '@/state/store';
import { colors, fonts, radius, spacing } from '@/theme';

const DOMESTIC_MAKERS = MAKERS.filter((maker) => maker.origin === 'domestic');
const IMPORT_MAKERS = MAKERS.filter((maker) => maker.origin === 'import');

/** 수입 제조사는 많아서 자주 찾는 곳만 먼저 보여 주고 나머지는 접어 둔다 */
const IMPORT_MAKERS_COLLAPSED = 11;

/** 검색 결과를 한 번에 보여주는 최대 개수 */
const MAX_SEARCH_RESULTS = 40;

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
  const [showAllImports, setShowAllImports] = useState(false);

  // 접어 둔 상태에서도 지금 고른 제조사는 보이게 한다
  const importMakers = showAllImports
    ? IMPORT_MAKERS
    : IMPORT_MAKERS.filter((maker, index) => index < IMPORT_MAKERS_COLLAPSED || maker.id === makerId);
  const hiddenImportCount = IMPORT_MAKERS.length - importMakers.length;

  const searching = normalizeSearchText(query).length > 0;
  const found = searching ? searchModels(query) : getModelsByMaker(makerId);
  // 검색 결과가 너무 많으면 앞쪽만 보여준다
  const models = searching ? found.slice(0, MAX_SEARCH_RESULTS) : found;
  const hiddenCount = found.length - models.length;
  // 사진이 하나도 없는 목록에는 빈 사진 자리를 두지 않는다
  const showPhotos = models.some((model) => getModelPhoto(model) !== null);

  return (
    <Screen safeBottom testID="select-car">
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={colors.textTertiary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="차 이름으로 검색 (예: 아반떼, X7, 쏘렌토)"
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
              <MakerChips
                makers={importMakers}
                selected={makerId}
                onSelect={setMakerId}
                footer={
                  <Pressable
                    onPress={() => setShowAllImports((value) => !value)}
                    accessibilityRole="button"
                    accessibilityLabel={
                      showAllImports ? '수입 제조사 목록 접기' : `수입 제조사 ${hiddenImportCount}곳 더 보기`
                    }
                    accessibilityState={{ expanded: showAllImports }}
                    hitSlop={{ top: 4, bottom: 4 }}
                    style={({ pressed }) => [styles.moreChip, pressed ? styles.moreChipPressed : null]}
                    testID="toggle-import-makers">
                    <AppText variant="label" weight="semibold" color="primaryInk">
                      {showAllImports ? '접기' : `더보기 +${hiddenImportCount}`}
                    </AppText>
                    <Ionicons
                      name={showAllImports ? 'chevron-up' : 'chevron-down'}
                      size={14}
                      color={colors.primaryInk}
                    />
                  </Pressable>
                }
              />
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
        <Card
          flush
          title={searching ? `검색 결과 ${found.length}개` : `${getMaker(makerId).name} 차종 ${found.length}개`}>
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
              {showPhotos ? (
                <CarPhoto
                  photo={getModelPhoto(model)}
                  name={`${getMaker(model.maker).name} ${model.name}`}
                  size="thumb"
                />
              ) : null}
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
          {hiddenCount > 0 ? (
            <AppText variant="caption" color="textTertiary" style={styles.moreNote}>
              {hiddenCount}개가 더 있어요. 이름을 더 자세히 입력해 보세요.
            </AppText>
          ) : null}
        </Card>
      )}
    </Screen>
  );
}

function MakerChips({
  makers,
  selected,
  onSelect,
  footer,
}: {
  makers: typeof MAKERS;
  selected: MakerId;
  onSelect: (id: MakerId) => void;
  /** 칩 뒤에 이어 붙일 것 (예: 더보기 버튼) */
  footer?: ReactNode;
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
      {footer}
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
  moreChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
  },
  moreChipPressed: {
    opacity: 0.6,
  },
  modelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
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
  moreNote: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
