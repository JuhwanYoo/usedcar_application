import { Linking, Platform, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import {
  getListingLinks,
  listingDeviceForUserAgent,
  type ListingDevice,
  type ListingSiteId,
} from '@/domain/listings';
import type { ResolvedCar } from '@/domain/types';
import { colors, spacing } from '@/theme';

/** 앱은 휴대폰으로 본다. 웹에서는 브라우저가 알려 주는 기기를 따른다 */
function currentDevice(): ListingDevice {
  if (Platform.OS !== 'web') return 'phone';
  const browser = (globalThis as { navigator?: { userAgent?: string } }).navigator;
  return listingDeviceForUserAgent(browser?.userAgent);
}

/**
 * 고른 차의 실제 매물을 다른 회사의 중고차 서비스에서 찾아보는 바로가기.
 * 매물이나 가격을 앱으로 가져오지 않고, 그 서비스의 검색 화면을 브라우저로 열기만 한다.
 */
export function ListingLinks({ car }: { car: ResolvedCar }) {
  // 버튼 구성은 기기와 상관없다. 주소는 누르는 순간의 기기에 맞춰 만든다(웹은 미리 그려 둔 화면을 쓰기 때문).
  const sites = getListingLinks(car, 'phone');
  if (sites.length === 0) return null;

  const target = `${car.selection.year}년식 ${car.maker.name} ${car.model.name}`;
  const open = (site: ListingSiteId) => {
    const link = getListingLinks(car, currentDevice()).find((item) => item.site === site);
    if (link) Linking.openURL(link.url).catch(() => {});
  };

  return (
    <View style={styles.box} testID="listing-links">
      <AppText variant="label" color="textSecondary">
        실제 매물 가격과 비교해 보세요
      </AppText>
      <View style={styles.buttons}>
        {sites.map((site) => (
          <Button
            key={site.site}
            label={`${site.siteName} 매물 보기`}
            variant="secondary"
            size="sm"
            icon="open-outline"
            iconAfter
            onPress={() => open(site.site)}
            accessibilityHint={`브라우저에서 ${site.siteName}의 ${target} 검색 화면을 엽니다`}
            style={styles.button}
            testID={`listing-${site.site}`}
          />
        ))}
      </View>
      <AppText variant="caption" color="textTertiary">
        {target} 검색 화면이 브라우저에서 열려요. 차값과 제휴하지 않은 다른 회사의 서비스예요.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  button: {
    flexGrow: 1,
    flexBasis: '40%',
  },
});
