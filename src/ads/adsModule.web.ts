/**
 * 웹에는 AdMob SDK 가 없다. 웹 번들에 네이티브 광고 코드가 섞이지 않도록 항상 null 을 돌려준다.
 */

export type AdsModule = typeof import('react-native-google-mobile-ads');

export function getAdsModule(): AdsModule | null {
  return null;
}
