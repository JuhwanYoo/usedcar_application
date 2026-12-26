import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { isPrivacyOptionsRequired, showPrivacyOptions } from '@/ads/adsState';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InfoNote } from '@/components/ui/InfoNote';
import { ListRow } from '@/components/ui/ListRow';
import { NumberField } from '@/components/ui/NumberField';
import { Screen } from '@/components/ui/Screen';
import { PRIVACY_POLICY_URL, SUPPORT_EMAIL } from '@/config/app';
import { CATALOG_AS_OF, MODELS } from '@/data/catalog';
import { PHOTO_COUNT } from '@/data/photos';
import { DEFAULT_FUEL_PRICES, FUEL_PRICES_AS_OF, RULES_AS_OF } from '@/data/rules';
import type { FuelPrices } from '@/domain/types';
import { COMPARE_MAX, FUEL_PRICE_MAX, FUEL_PRICE_MIN } from '@/state/defaults';
import { useAppStore } from '@/state/store';
import { colors, spacing } from '@/theme';

const FUEL_FIELDS: { key: keyof FuelPrices; label: string; unit: string }[] = [
  { key: 'gasoline', label: '휘발유', unit: '원/L' },
  { key: 'diesel', label: '경유', unit: '원/L' },
  { key: 'lpg', label: 'LPG', unit: '원/L' },
  { key: 'electricity', label: '전기 충전', unit: '원/kWh' },
];

function isDefaultFuelPrices(prices: FuelPrices): boolean {
  return FUEL_FIELDS.every((field) => prices[field.key] === DEFAULT_FUEL_PRICES[field.key]);
}

export default function MoreScreen() {
  const router = useRouter();
  const fuelPrices = useAppStore((state) => state.fuelPrices);
  const compareCount = useAppStore((state) => state.compare.length);
  const setFuelPrice = useAppStore((state) => state.setFuelPrice);
  const resetFuelPrices = useAppStore((state) => state.resetFuelPrices);
  const resetAll = useAppStore((state) => state.resetAll);

  const [confirmingReset, setConfirmingReset] = useState(false);
  const [privacyOptions, setPrivacyOptions] = useState(false);

  useEffect(() => {
    let active = true;
    isPrivacyOptionsRequired().then((required) => {
      if (active) setPrivacyOptions(required);
    });
    return () => {
      active = false;
    };
  }, []);

  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen title="더보기" safeTop testID="more-screen">
      <Card
        title="연료 단가"
        description={`기본값은 ${FUEL_PRICES_AS_OF} 전국 평균이에요. 자주 가는 주유소 가격으로 바꿔 보세요.`}>
        {FUEL_FIELDS.map((field) => (
          <NumberField
            key={field.key}
            label={field.label}
            unit={field.unit}
            value={fuelPrices[field.key]}
            min={FUEL_PRICE_MIN}
            max={FUEL_PRICE_MAX}
            onChange={(value) => setFuelPrice(field.key, value)}
          />
        ))}
        {isDefaultFuelPrices(fuelPrices) ? null : (
          <Button
            label="기본값으로 되돌리기"
            variant="ghost"
            size="sm"
            icon="refresh"
            onPress={resetFuelPrices}
            style={styles.inlineButton}
          />
        )}
      </Card>

      <Card flush>
        <MenuRow
          icon="git-compare-outline"
          title="차량 비교"
          subtitle={compareCount > 0 ? `비교함에 ${compareCount}대 담겨 있어요` : `${COMPARE_MAX}대까지 나란히 비교할 수 있어요`}
          onPress={() => router.push('/compare')}
          testID="menu-compare"
        />
        <MenuRow
          icon="reader-outline"
          title="계산 기준"
          subtitle="시세·세금·보험료를 어떻게 계산하는지"
          onPress={() => router.push('/guide')}
          border
          testID="menu-guide"
        />
        {PHOTO_COUNT > 0 ? (
          <MenuRow
            icon="images-outline"
            title="사진 출처"
            subtitle={`차량 사진 ${PHOTO_COUNT}장의 저작자와 라이선스`}
            onPress={() => router.push('/photo-credits')}
            border
            testID="menu-photo-credits"
          />
        ) : null}
        {privacyOptions ? (
          <MenuRow
            icon="shield-checkmark-outline"
            title="광고 개인정보 설정"
            subtitle="맞춤형 광고 동의를 다시 선택해요"
            onPress={() => {
              showPrivacyOptions();
            }}
            border
          />
        ) : null}
        {PRIVACY_POLICY_URL ? (
          <MenuRow
            icon="document-text-outline"
            title="개인정보처리방침"
            subtitle="브라우저에서 열려요"
            onPress={() => {
              Linking.openURL(PRIVACY_POLICY_URL).catch(() => {});
            }}
            border
            testID="menu-privacy"
          />
        ) : null}
      </Card>

      <Card title="곧 추가될 기능">
        <View style={styles.comingSoon}>
          <Ionicons name="construct-outline" size={20} color={colors.textTertiary} />
          <View style={styles.comingSoonText}>
            <AppText variant="body" weight="semibold">
              내 차 관리
            </AppText>
            <AppText variant="label" weight="regular" color="textTertiary">
              소모품 교체 주기 알림, 주유·정비 기록, 차계부를 준비하고 있어요.
            </AppText>
          </View>
        </View>
      </Card>

      <Card title="앱 정보">
        <ListRow label="버전" value={version} />
        <ListRow label="세금·유가 기준" value={RULES_AS_OF} />
        <ListRow label="차량 데이터" sub={`${CATALOG_AS_OF} 기준`} value={`${MODELS.length}개 차종`} />
        {SUPPORT_EMAIL ? <ListRow label="문의" value={SUPPORT_EMAIL} /> : null}
        <AppText variant="caption" color="textTertiary" style={styles.storageNote}>
          고른 차와 운전자 정보는 이 기기에만 저장되고 서버로 보내지 않아요.
        </AppText>
      </Card>

      <Card title="저장된 내용 지우기" description="고른 차, 운전자 정보, 예산, 비교함을 처음 상태로 되돌려요.">
        {confirmingReset ? (
          <View style={styles.confirmRow}>
            <Button
              label="취소"
              variant="secondary"
              size="sm"
              onPress={() => setConfirmingReset(false)}
              style={styles.confirmButton}
            />
            <Button
              label="모두 지우기"
              size="sm"
              onPress={() => {
                resetAll();
                setConfirmingReset(false);
              }}
              style={styles.confirmButton}
              testID="confirm-reset"
            />
          </View>
        ) : (
          <Button
            label="초기화"
            variant="secondary"
            size="sm"
            icon="trash-outline"
            onPress={() => setConfirmingReset(true)}
            style={styles.resetButton}
            testID="reset-all"
          />
        )}
      </Card>

      <InfoNote>
        이 앱의 시세·보험료·유지비는 참고용 추정치이며 실제 거래 가격이나 보험사 견적과 다를 수 있어요. 차량을
        사거나 보험에 가입하기 전에는 실제 매물과 견적을 꼭 확인해 주세요.
      </InfoNote>
    </Screen>
  );
}

function MenuRow({
  icon,
  title,
  subtitle,
  onPress,
  border,
  testID,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
  border?: boolean;
  testID?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}`}
      style={({ pressed }) => [styles.menuRow, border ? styles.menuRowBorder : null, pressed ? styles.menuRowPressed : null]}
      testID={testID}>
      <Ionicons name={icon} size={22} color={colors.textSecondary} />
      <View style={styles.menuText}>
        <AppText variant="body" weight="semibold">
          {title}
        </AppText>
        <AppText variant="caption" color="textTertiary">
          {subtitle}
        </AppText>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  inlineButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    marginLeft: -spacing.md,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 64,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  menuRowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  menuRowPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  menuText: {
    flex: 1,
    gap: 2,
  },
  comingSoon: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  comingSoonText: {
    flex: 1,
    gap: 2,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  confirmButton: {
    flex: 1,
  },
  resetButton: {
    alignSelf: 'flex-start',
  },
  storageNote: {
    marginTop: spacing.sm,
  },
});
