/**
 * 자동차세 계산 (비영업용, 지방세법 제127조).
 *
 * 승용차: 연세액 = 배기량 × cc당 세액. 상·하반기로 나눠 부과하며,
 * 차령 3년차부터 기분별로 매년 5%씩(최대 50%) 경감한다.
 * 여기에 지방교육세(자동차세의 30%)가 더해진다.
 * 전기·수소차는 배기량과 무관하게 연 10만원(+교육세)이고 차령 경감이 없다.
 *
 * 화물차(픽업트럭): 적재정량 1톤 이하는 배기량·연료와 무관하게 연 28,500원이고
 * 지방교육세와 차령 경감이 없다.
 */

import { CAR_TAX } from '@/data/rules';

import type { FuelType, TaxClass } from './types';

/** 세액을 정한 기준: 배기량 / 전기차 정액 / 화물차 정액 */
export type CarTaxBasis = 'displacement' | 'electric' | 'cargo';

export interface CarTaxInput {
  cc: number;
  fuel: FuelType;
  /** 세금 분류. 없으면 승용차 */
  taxClass?: TaxClass;
  /** 연식. 차령 기산 연도로 쓴다 */
  modelYear: number;
  /** 과세 연도 */
  taxYear: number;
  /** 최초 등록이 하반기(7~12월)인지. 하반기면 1기분 차령이 1년 적게 계산된다 */
  registeredInSecondHalf?: boolean;
}

export interface CarTaxResult {
  /** 차령 경감 전 연세액(원) */
  baseTaxWon: number;
  /** 차령(2기분 기준, 년차) */
  vehicleAge: number;
  /** 1기분·2기분 경감률 */
  reductionRates: [number, number];
  /** 경감 후 자동차세(원) */
  carTaxWon: number;
  /** 지방교육세(원) */
  educationTaxWon: number;
  /** 연간 납부액 = 자동차세 + 지방교육세(원) */
  totalWon: number;
  /** 1월 연납 시 공제받는 금액(원) */
  prepayDiscountWon: number;
  /** 1월 연납 시 납부액(원) */
  totalWithPrepayWon: number;
  /** 배기량 무관 정액 과세(전기·수소차, 화물차) 여부 */
  isFlat: boolean;
  /** 세액을 정한 기준 */
  basis: CarTaxBasis;
  /** 적용된 cc당 세액(원). 정액 과세면 0 */
  wonPerCc: number;
}

/** 10원 미만 절사 (지방세 고지 단위) */
function floorTo10(value: number): number {
  return Math.floor(value / 10) * 10;
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** 차령에 따른 경감률 */
export function getAgeReductionRate(vehicleAge: number): number {
  if (vehicleAge < CAR_TAX.ageReductionStartsAt) return 0;
  const cappedAge = Math.min(vehicleAge, CAR_TAX.ageReductionMaxAge);
  return (cappedAge - (CAR_TAX.ageReductionStartsAt - 1)) * CAR_TAX.ageReductionPerYear;
}

/** 배기량에 해당하는 cc당 세액 */
export function getWonPerCc(cc: number): number {
  const bracket = CAR_TAX.brackets.find((b) => cc <= b.maxCc);
  // brackets 의 마지막 구간이 무한대라 항상 찾아진다
  return bracket ? bracket.wonPerCc : CAR_TAX.brackets[CAR_TAX.brackets.length - 1].wonPerCc;
}

/** 1월 연납 공제액: 2~12월분 자동차세에 공제율을 곱한다 */
function calcPrepayDiscount(carTaxWon: number, taxYear: number): number {
  const daysInYear = isLeapYear(taxYear) ? 366 : 365;
  const remainingDays = daysInYear - 31;
  return floorTo10(carTaxWon * (remainingDays / daysInYear) * CAR_TAX.annualPrepayRate);
}

export function calcCarTax(input: CarTaxInput): CarTaxResult {
  const { cc, fuel, taxClass, modelYear, taxYear, registeredInSecondHalf = false } = input;
  const vehicleAge = Math.max(1, taxYear - modelYear + 1);

  if (taxClass === 'cargo') {
    // 화물차는 정액이고 지방교육세·차령 경감이 없다
    const carTaxWon = CAR_TAX.cargoFlatWon;
    const prepayDiscountWon = calcPrepayDiscount(carTaxWon, taxYear);
    return {
      baseTaxWon: carTaxWon,
      vehicleAge,
      reductionRates: [0, 0],
      carTaxWon,
      educationTaxWon: 0,
      totalWon: carTaxWon,
      prepayDiscountWon,
      totalWithPrepayWon: carTaxWon - prepayDiscountWon,
      isFlat: true,
      basis: 'cargo',
      wonPerCc: 0,
    };
  }

  if (fuel === 'ev' || cc <= 0) {
    const carTaxWon = CAR_TAX.flatForElectric;
    const educationTaxWon = floorTo10(carTaxWon * CAR_TAX.educationTaxRate);
    const prepayTax = calcPrepayDiscount(carTaxWon, taxYear);
    const prepayDiscountWon = prepayTax + floorTo10(prepayTax * CAR_TAX.educationTaxRate);
    const totalWon = carTaxWon + educationTaxWon;
    return {
      baseTaxWon: carTaxWon,
      vehicleAge,
      reductionRates: [0, 0],
      carTaxWon,
      educationTaxWon,
      totalWon,
      prepayDiscountWon,
      totalWithPrepayWon: totalWon - prepayDiscountWon,
      isFlat: true,
      basis: 'electric',
      wonPerCc: 0,
    };
  }

  const wonPerCc = getWonPerCc(cc);
  const baseTaxWon = cc * wonPerCc;
  const half = baseTaxWon / 2;

  // 하반기에 등록한 차는 1기분(1~6월)에는 아직 차령이 한 해 덜 찬 것으로 본다
  const firstHalfAge = Math.max(1, registeredInSecondHalf ? vehicleAge - 1 : vehicleAge);
  const reductionRates: [number, number] = [
    getAgeReductionRate(firstHalfAge),
    getAgeReductionRate(vehicleAge),
  ];

  const firstHalfTax = floorTo10(half * (1 - reductionRates[0]));
  const secondHalfTax = floorTo10(half * (1 - reductionRates[1]));
  const carTaxWon = firstHalfTax + secondHalfTax;
  const educationTaxWon =
    floorTo10(firstHalfTax * CAR_TAX.educationTaxRate) +
    floorTo10(secondHalfTax * CAR_TAX.educationTaxRate);
  const totalWon = carTaxWon + educationTaxWon;

  const prepayTax = calcPrepayDiscount(carTaxWon, taxYear);
  const prepayDiscountWon = prepayTax + floorTo10(prepayTax * CAR_TAX.educationTaxRate);

  return {
    baseTaxWon,
    vehicleAge,
    reductionRates,
    carTaxWon,
    educationTaxWon,
    totalWon,
    prepayDiscountWon,
    totalWithPrepayWon: totalWon - prepayDiscountWon,
    isFlat: false,
    basis: 'displacement',
    wonPerCc,
  };
}
