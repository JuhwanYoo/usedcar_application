/**
 * 한 대의 차에 대해 보험료·세금·연료비·정비비를 합친 유지비와 총소유비용(TCO).
 */

import { calcAcquisition, type AcquisitionResult } from './acquisition';
import { calcCarTax, type CarTaxResult } from './carTax';
import { estimateInsurance, type InsuranceEstimate } from './insurance';
import {
  addYears,
  ageCar,
  estimateAnnualDepreciationWon,
  estimatePrice,
  estimatePriceRawManwon,
  getAgeYears,
  type PriceEstimate,
} from './price';
import { calcFuelCost, estimateMaintenanceWon, type FuelCostResult } from './running';
import type { DriverProfile, FuelPrices, InsuranceExperience, ResolvedCar } from './types';

export interface OwnershipCost {
  price: PriceEstimate;
  insurance: InsuranceEstimate;
  carTax: CarTaxResult;
  fuel: FuelCostResult;
  /** 연간 정비·소모품비(원) */
  maintenanceWon: number;
  /** 연간 유지비 합계 = 보험료 + 자동차세 + 연료비 + 정비비(원) */
  annualWon: number;
  /** 월 평균 유지비(원) */
  monthlyWon: number;
  /** 앞으로 1년간 예상 감가(원). 유지비 합계에는 넣지 않는다 */
  depreciationWon: number;
  /** 구매 시 초기 비용 */
  acquisition: AcquisitionResult;
}

/** 지금 이 차를 사서 1년 탈 때 드는 비용 */
export function calcOwnershipCost(
  car: ResolvedCar,
  profile: DriverProfile,
  fuelPrices: FuelPrices,
  now: Date,
): OwnershipCost {
  const { maker, model, variant, selection } = car;
  const price = estimatePrice(car, now);

  const insurance = estimateInsurance({
    profile,
    segment: model.segment,
    origin: maker.origin,
    fuel: variant.fuel,
    vehicleValueManwon: price.estimateManwon,
  });

  const carTax = calcCarTax({
    cc: variant.cc,
    fuel: variant.fuel,
    taxClass: model.taxClass,
    modelYear: selection.year,
    taxYear: now.getFullYear(),
  });

  const fuel = calcFuelCost({
    fuel: variant.fuel,
    efficiency: variant.efficiency,
    annualKm: profile.annualKm,
    prices: fuelPrices,
  });

  const maintenanceWon = estimateMaintenanceWon({
    segment: model.segment,
    origin: maker.origin,
    fuel: variant.fuel,
    ageYears: price.ageYears,
    annualKm: profile.annualKm,
  });

  const annualWon = insurance.totalWon + carTax.totalWon + fuel.annualWon + maintenanceWon;

  return {
    price,
    insurance,
    carTax,
    fuel,
    maintenanceWon,
    annualWon,
    monthlyWon: Math.round(annualWon / 12 / 1000) * 1000,
    depreciationWon: estimateAnnualDepreciationWon(car, now, profile.annualKm),
    acquisition: calcAcquisition({
      priceManwon: price.estimateManwon,
      segment: model.segment,
      fuel: variant.fuel,
      taxClass: model.taxClass,
      purchaseYear: now.getFullYear(),
    }),
  };
}

const NEXT_EXPERIENCE: Record<InsuranceExperience, InsuranceExperience> = {
  none: 'y1',
  y1: 'y2',
  y2: 'y3plus',
  y3plus: 'y3plus',
};

export interface TcoResult {
  years: number;
  /** 구매가(원) */
  purchaseWon: number;
  /** 취득세 + 부대비용(원) */
  acquisitionWon: number;
  /** 기간 중 유지비 합계(원) */
  runningWon: number;
  /** 기간이 끝났을 때 예상 잔존가치(원) */
  resaleWon: number;
  /** 가치 하락분 = 구매가 − 잔존가치(원) */
  depreciationWon: number;
  /** 총소유비용 = 취득비용 + 유지비 + 가치 하락분(원) */
  totalWon: number;
  /** 월 환산(원) */
  monthlyWon: number;
}

/**
 * years 년 동안 보유할 때의 총소유비용.
 * 해마다 나이와 보험 가입경력이 한 단계씩 올라가고, 차는 한 살씩 먹는 것으로 계산한다.
 */
export function calcTco(
  car: ResolvedCar,
  profile: DriverProfile,
  fuelPrices: FuelPrices,
  now: Date,
  years = 5,
): TcoResult {
  const first = calcOwnershipCost(car, profile, fuelPrices, now);

  let runningWon = 0;
  let yearProfile = profile;
  for (let i = 0; i < years; i += 1) {
    const at = addYears(now, i);
    const yearCost =
      i === 0
        ? first
        : calcOwnershipCost(ageCar(car, i, profile.annualKm), yearProfile, fuelPrices, at);
    runningWon += yearCost.annualWon;
    yearProfile = {
      ...yearProfile,
      age: yearProfile.age + 1,
      experience: NEXT_EXPERIENCE[yearProfile.experience],
    };
  }

  const purchaseWon = first.price.estimateManwon * 10_000;
  const resaleRawManwon = estimatePriceRawManwon(
    ageCar(car, years, profile.annualKm),
    addYears(now, years),
  );
  const resaleWon = Math.min(purchaseWon, Math.round(resaleRawManwon) * 10_000);
  const depreciationWon = purchaseWon - resaleWon;
  const acquisitionWon = first.acquisition.totalWon;
  const totalWon = acquisitionWon + runningWon + depreciationWon;

  return {
    years,
    purchaseWon,
    acquisitionWon,
    runningWon,
    resaleWon,
    depreciationWon,
    totalWon,
    monthlyWon: Math.round(totalWon / (years * 12) / 1000) * 1000,
  };
}

/** 차령(년차) — 화면 표시용 정수 */
export function getDisplayAge(modelYear: number, now: Date): number {
  return Math.max(0, Math.floor(getAgeYears(modelYear, now)));
}
