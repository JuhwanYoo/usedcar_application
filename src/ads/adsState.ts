/**
 * 광고 SDK 초기화와 준비 상태.
 *
 * 순서: 동의 정보 확인(UMP) → 광고 요청이 허용되면 SDK 초기화 → 배너 표시.
 * 어느 단계에서 실패해도 앱은 광고 없이 그대로 동작한다.
 */

import { useSyncExternalStore } from 'react';

import { getAdsModule } from './adsModule';

let ready = false;
let started = false;
const listeners = new Set<() => void>();

function setReady(value: boolean) {
  if (ready === value) return;
  ready = value;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** 광고를 요청해도 되는 상태인지 */
export function useAdsReady(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => ready,
    () => false,
  );
}

/** 앱 시작 후 한 번 부른다. 여러 번 불러도 한 번만 실행된다 */
export async function initAds(): Promise<void> {
  if (started) return;
  started = true;

  const ads = getAdsModule();
  if (!ads) return;

  try {
    try {
      // 동의가 필요한 지역(유럽 등)이면 동의 창을 띄운다. iOS 의 추적 허용 안내도
      // AdMob 콘솔의 '개인정보 보호 및 메시지'에서 설정하면 이 단계에서 함께 표시된다.
      await ads.AdsConsent.gatherConsent();
    } catch {
      // 네트워크 오류 등으로 갱신에 실패하면 이전에 받아둔 동의 상태로 계속한다
    }

    const consent = await ads.AdsConsent.getConsentInfo();
    if (!consent.canRequestAds) return;

    await ads.default().initialize();
    setReady(true);
  } catch {
    // 초기화에 실패하면 광고 없이 계속한다
  }
}

/** 설정 화면에 '광고 개인정보 설정' 항목을 보여줘야 하는 지역인지 */
export async function isPrivacyOptionsRequired(): Promise<boolean> {
  const ads = getAdsModule();
  if (!ads) return false;
  try {
    const consent = await ads.AdsConsent.getConsentInfo();
    return (
      consent.privacyOptionsRequirementStatus === ads.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED
    );
  } catch {
    return false;
  }
}

/** 광고 개인정보 설정 창을 연다 */
export async function showPrivacyOptions(): Promise<void> {
  const ads = getAdsModule();
  if (!ads) return;
  try {
    await ads.AdsConsent.showPrivacyOptionsForm();
  } catch {
    // 창을 띄우지 못해도 앱 사용에는 지장이 없다
  }
}
