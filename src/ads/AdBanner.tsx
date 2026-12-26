import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors, radius, spacing } from '@/theme';

import { getAdsModule } from './adsModule';
import { useAdsReady } from './adsState';
import { AD_UNIT_IDS, type AdPlacement } from './config';

/** 광고를 불러오지 못했을 때 다시 시도하기까지 기다리는 시간 */
const RETRY_AFTER_MS = 60_000;

interface AdBannerProps {
  /** anchor: 탭 바 위 고정 배너 / inline: 목록 중간 배너 */
  placement: AdPlacement;
}

/**
 * AdMob 배너.
 * - 광고 SDK 를 쓸 수 없는 환경(웹, Expo Go)에서는 개발 중에만 자리 표시를 보여준다.
 * - 광고가 로드되기 전이나 로드에 실패했을 때는 자리를 차지하지 않는다.
 * - 로드에 실패하면(오프라인, 광고 물량 없음 등) 1분 뒤에 다시 요청한다.
 */
export function AdBanner({ placement }: AdBannerProps) {
  const ads = getAdsModule();
  const ready = useAdsReady();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!failed) return;
    const timer = setTimeout(() => setFailed(false), RETRY_AFTER_MS);
    return () => clearTimeout(timer);
  }, [failed]);

  if (!ads) return __DEV__ ? <AdPlaceholder placement={placement} /> : null;
  if (!ready || failed) return null;

  const platformIds = Platform.OS === 'ios' ? AD_UNIT_IDS.ios : AD_UNIT_IDS.android;
  const configuredId = platformIds[placement];
  const testId = placement === 'anchor' ? ads.TestIds.ADAPTIVE_BANNER : ads.TestIds.BANNER;
  // 개발 중에는 실수로 실제 광고를 누르는 일이 없도록 항상 테스트 광고를 쓴다
  const unitId = __DEV__ || !configuredId ? testId : configuredId;

  const banner = (
    <ads.BannerAd
      unitId={unitId}
      size={
        placement === 'anchor'
          ? ads.BannerAdSize.ANCHORED_ADAPTIVE_BANNER
          : ads.BannerAdSize.MEDIUM_RECTANGLE
      }
      onAdFailedToLoad={() => setFailed(true)}
    />
  );

  if (placement === 'anchor') return <View style={styles.anchor}>{banner}</View>;

  return (
    <View style={styles.inline}>
      <AppText variant="caption" color="textTertiary" style={styles.inlineLabel}>
        광고
      </AppText>
      {banner}
    </View>
  );
}

/** 개발 중에 광고가 들어갈 자리를 보여주는 상자 */
function AdPlaceholder({ placement }: AdBannerProps) {
  return (
    <View
      style={[styles.placeholder, placement === 'anchor' ? styles.placeholderAnchor : styles.placeholderInline]}
      accessible
      accessibilityLabel="광고가 표시될 자리">
      <AppText variant="caption" color="textTertiary">
        {placement === 'anchor' ? '광고 자리 · 배너' : '광고 자리 · 목록 중간 배너'}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  inline: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  inlineLabel: {
    alignSelf: 'flex-start',
    marginBottom: spacing.xs,
    marginLeft: spacing.xs,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderStrong,
    borderStyle: 'dashed',
  },
  placeholderAnchor: {
    height: 52,
    borderTopWidth: 1,
  },
  placeholderInline: {
    height: 96,
    borderWidth: 1,
    borderRadius: radius.md,
  },
});
