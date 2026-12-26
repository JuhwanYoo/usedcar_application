/**
 * 자동차 보험료 추정.
 *
 * 실제 보험료는 보험사·할인할증 등급·특약·차량모델등급에 따라 크게 달라진다.
 * 여기서는 "차급별 기본 보험료 + 차량가액 기반 자차 보험료"에
 * 나이·가입경력·운전자 범위·사고 이력·주행거리 계수를 곱하는 단순 모델을 쓴다.
 * 계수는 src/data/rules.ts 의 INSURANCE_MODEL 참고. 결과는 참고용 추정치다.
 */

import { INSURANCE_MODEL } from '@/data/rules';

import type { DriverProfile, FuelType, Origin, Segment } from './types';

export interface InsuranceInput {
  profile: DriverProfile;
  segment: Segment;
  origin: Origin;
  fuel: FuelType;
  /** 차량가액(만원). 자차 보험료 산정에 쓴다 */
  vehicleValueManwon: number;
}

export interface InsuranceEstimate {
  /** 연간 보험료 추정(원) */
  totalWon: number;
  /** 추정 범위(원) */
  lowWon: number;
  highWon: number;
  /** 계수를 곱하기 전 기본 보험료(원) */
  liabilityBaseWon: number;
  /** 계수를 곱하기 전 자차 보험료(원). 자차 미가입이면 0 */
  ownDamageBaseWon: number;
  /** 적용된 계수 */
  factors: {
    age: number;
    experience: number;
    scope: number;
    recentAccidents: number;
  };
  /** 마일리지 특약 할인율 (0~1) */
  mileageDiscountRate: number;
}

/** 나이에 해당하는 연령 계수 */
export function getAgeFactor(age: number): number {
  const band = INSURANCE_MODEL.ageBands.find((b) => age >= b.minAge);
  return band ? band.factor : 1;
}

/** 연간 주행거리에 해당하는 마일리지 특약 할인율 */
export function getMileageDiscountRate(annualKm: number): number {
  const tier = INSURANCE_MODEL.mileageDiscounts.find((t) => annualKm <= t.maxKm);
  return tier ? tier.discount : 0;
}

/** 차량가액 구간별 요율을 누진 적용한 자차 보험료(원) */
function calcOwnDamageBase(vehicleValueManwon: number, origin: Origin, fuel: FuelType): number {
  let remaining = Math.max(0, vehicleValueManwon);
  let previousLimit = 0;
  let premiumManwon = 0;
  for (const tier of INSURANCE_MODEL.ownDamageTiers) {
    if (remaining <= 0) break;
    const width = tier.upToManwon - previousLimit;
    const taxable = Math.min(remaining, width);
    premiumManwon += taxable * tier.rate;
    remaining -= taxable;
    previousLimit = tier.upToManwon;
  }
  const evFactor = fuel === 'ev' ? INSURANCE_MODEL.ownDamageEvFactor : 1;
  const premiumWon = premiumManwon * 10_000 * INSURANCE_MODEL.ownDamageOriginFactor[origin] * evFactor;
  return Math.max(INSURANCE_MODEL.ownDamageMinWon, premiumWon);
}

/** 1,000원 단위 반올림 */
function roundTo1000(value: number): number {
  return Math.round(value / 1000) * 1000;
}

export function estimateInsurance(input: InsuranceInput): InsuranceEstimate {
  const { profile, segment, origin, fuel, vehicleValueManwon } = input;

  const liabilityBaseWon = INSURANCE_MODEL.liabilityBaseWon[segment];
  const ownDamageBaseWon = profile.ownDamage
    ? calcOwnDamageBase(vehicleValueManwon, origin, fuel)
    : 0;

  const factors = {
    age: getAgeFactor(profile.age),
    experience: INSURANCE_MODEL.experienceFactor[profile.experience],
    scope: INSURANCE_MODEL.scopeFactor[profile.scope],
    recentAccidents: INSURANCE_MODEL.recentAccidentFactor[profile.recentAccidents],
  };
  const mileageDiscountRate = getMileageDiscountRate(profile.annualKm);

  const total =
    (liabilityBaseWon + ownDamageBaseWon) *
    factors.age *
    factors.experience *
    factors.scope *
    factors.recentAccidents *
    (1 - mileageDiscountRate);

  return {
    totalWon: roundTo1000(total),
    lowWon: roundTo1000(total * (1 - INSURANCE_MODEL.range)),
    highWon: roundTo1000(total * (1 + INSURANCE_MODEL.range)),
    liabilityBaseWon,
    ownDamageBaseWon: roundTo1000(ownDamageBaseWon),
    factors,
    mileageDiscountRate,
  };
}
