/**
 * 광고 SDK(react-native-google-mobile-ads) 불러오기.
 *
 * 이 라이브러리는 네이티브 코드가 들어 있어 Expo Go 에서는 동작하지 않는다.
 * 그래서 파일 맨 위에서 import 하지 않고, 쓸 수 있는 환경에서만 그때 가서 불러온다.
 * 웹에서는 adsModule.web.ts 가 대신 쓰인다.
 */

import Constants, { ExecutionEnvironment } from 'expo-constants';

export type AdsModule = typeof import('react-native-google-mobile-ads');

let cached: AdsModule | null | undefined;

/** 광고 SDK 를 쓸 수 있으면 모듈을, 없으면 null 을 돌려준다 */
export function getAdsModule(): AdsModule | null {
  if (cached !== undefined) return cached;

  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    // Expo Go: 네이티브 모듈이 없다
    cached = null;
    return cached;
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    cached = require('react-native-google-mobile-ads') as AdsModule;
  } catch {
    cached = null;
  }
  return cached;
}
