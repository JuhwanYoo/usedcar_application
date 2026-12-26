/**
 * 광고 단위 ID 설정.
 *
 * 출시 전에 AdMob(https://admob.google.com)에서 앱을 등록하고,
 * 아래 빈 문자열을 발급받은 광고 단위 ID(ca-app-pub-xxxxxxxx/yyyyyyyy)로 채운다.
 * 비워 두면 구글이 제공하는 테스트 광고가 나온다.
 *
 * 앱 ID(ca-app-pub-xxxxxxxx~yyyyyyyy)는 여기가 아니라 app.json 의
 * react-native-google-mobile-ads 플러그인 설정(androidAppId, iosAppId)에 넣는다.
 *
 * 주의: 개발 중에 실제 광고 단위로 광고를 띄우고 누르면 무효 트래픽으로 계정이 정지될 수 있다.
 * 그래서 개발 빌드(__DEV__)에서는 여기 값을 채워도 항상 테스트 광고를 쓴다.
 */

export type AdPlacement = 'anchor' | 'inline';

interface AdUnitIds {
  /** 탭 바 위에 고정되는 배너 */
  anchor: string;
  /** 목록 중간에 들어가는 배너 */
  inline: string;
}

export const AD_UNIT_IDS: { android: AdUnitIds; ios: AdUnitIds } = {
  android: { anchor: '', inline: '' },
  ios: { anchor: '', inline: '' },
};

/** 예산 목록에서 몇 번째 차 다음에 광고를 넣을지 */
export const INLINE_AD_AFTER_INDEX = 5;
