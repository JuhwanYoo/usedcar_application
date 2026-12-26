/**
 * 중고차를 살 때 드는 초기 비용: 취득세와 이전등록 부대비용.
 *
 * 취득세는 비영업용 승용 7%(경차 4%), 화물차(픽업트럭) 5%이고 경차·전기차는 한도 내에서 감면된다.
 * 실제 과세표준은 신고가액과 시가표준액 중 큰 금액이라 차이가 날 수 있다.
 */

import { ACQUISITION_TAX, REGISTRATION_EXTRA_WON } from '@/data/rules';

import type { FuelType, Segment, TaxClass } from './types';

export interface AcquisitionInput {
  /** 차량 구매가(만원) */
  priceManwon: number;
  segment: Segment;
  fuel: FuelType;
  /** 세금 분류. 없으면 승용차 */
  taxClass?: TaxClass;
  /** 취득 연도. 감면 한도가 연도별로 다르다 */
  purchaseYear: number;
}

export interface AcquisitionResult {
  /** 적용 세율 */
  rate: number;
  /** 감면 전 취득세(원) */
  taxBeforeReliefWon: number;
  /** 감면액(원) */
  reliefWon: number;
  /** 감면 사유. 감면이 없으면 null */
  reliefReason: 'lightCar' | 'ev' | null;
  /** 납부할 취득세(원) */
  taxWon: number;
  /** 이전등록 부대비용 추정(원) */
  extraWon: number;
  /** 초기 비용 합계 = 취득세 + 부대비용(원) */
  totalWon: number;
}

/** 10원 미만 절사 */
function floorTo10(value: number): number {
  return Math.floor(value / 10) * 10;
}

export function calcAcquisition(input: AcquisitionInput): AcquisitionResult {
  const { priceManwon, segment, fuel, taxClass, purchaseYear } = input;
  const priceWon = Math.max(0, priceManwon) * 10_000;
  const isLightCar = segment === 'light';
  const rate = isLightCar
    ? ACQUISITION_TAX.lightCarRate
    : taxClass === 'cargo'
      ? ACQUISITION_TAX.cargoRate
      : ACQUISITION_TAX.rate;

  const taxBeforeReliefWon =
    priceWon <= ACQUISITION_TAX.exemptAtOrBelowWon ? 0 : floorTo10(priceWon * rate);

  // 경차·전기차 감면 중 한도가 큰 쪽 하나만 적용한다(중복 공제하지 않음)
  const lightCarCap =
    isLightCar && purchaseYear <= ACQUISITION_TAX.lightCarReliefUntilYear
      ? ACQUISITION_TAX.lightCarReliefCapWon
      : 0;
  const evCap = fuel === 'ev' ? (ACQUISITION_TAX.evReliefCapWonByYear[purchaseYear] ?? 0) : 0;

  let reliefReason: AcquisitionResult['reliefReason'] = null;
  let cap = 0;
  if (evCap > 0 && evCap >= lightCarCap) {
    reliefReason = 'ev';
    cap = evCap;
  } else if (lightCarCap > 0) {
    reliefReason = 'lightCar';
    cap = lightCarCap;
  }

  const reliefWon = Math.min(taxBeforeReliefWon, cap);
  if (reliefWon === 0) reliefReason = null;
  const taxWon = taxBeforeReliefWon - reliefWon;

  return {
    rate,
    taxBeforeReliefWon,
    reliefWon,
    reliefReason,
    taxWon,
    extraWon: REGISTRATION_EXTRA_WON,
    totalWon: taxWon + REGISTRATION_EXTRA_WON,
  };
}
