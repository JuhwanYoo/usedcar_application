/**
 * 연료비와 정비·소모품비.
 * 연료비는 공인 복합연비와 연료 단가로 계산하고, 정비비는 차급·연료·차령·주행거리로 추정한다.
 */

import { FUEL_PRICE_KEY, MAINTENANCE_MODEL } from '@/data/rules';

import type { FuelPrices, FuelType, Origin, Segment } from './types';

/** 1,000원 단위 반올림 */
function roundTo1000(value: number): number {
  return Math.round(value / 1000) * 1000;
}

/** 이 연료에 적용되는 단가 (원/L, 전기는 원/kWh) */
export function getFuelUnitPrice(fuel: FuelType, prices: FuelPrices): number {
  return prices[FUEL_PRICE_KEY[fuel]];
}

export interface FuelCostInput {
  fuel: FuelType;
  /** km/L (전기차는 km/kWh) */
  efficiency: number;
  annualKm: number;
  prices: FuelPrices;
}

export interface FuelCostResult {
  /** 연간 연료비(원) */
  annualWon: number;
  /** 연간 사용량 (L 또는 kWh) */
  annualUsage: number;
  /** 적용 단가 */
  unitPrice: number;
  /** 1km당 비용(원) */
  wonPerKm: number;
}

export function calcFuelCost(input: FuelCostInput): FuelCostResult {
  const { fuel, efficiency, annualKm, prices } = input;
  const unitPrice = getFuelUnitPrice(fuel, prices);
  if (efficiency <= 0) {
    return { annualWon: 0, annualUsage: 0, unitPrice, wonPerKm: 0 };
  }
  const annualUsage = annualKm / efficiency;
  return {
    annualWon: roundTo1000(annualUsage * unitPrice),
    annualUsage,
    unitPrice,
    wonPerKm: unitPrice / efficiency,
  };
}

export interface MaintenanceInput {
  segment: Segment;
  origin: Origin;
  fuel: FuelType;
  /** 차령(년) */
  ageYears: number;
  annualKm: number;
}

/** 차령에 해당하는 정비비 계수 */
export function getMaintenanceAgeFactor(ageYears: number): number {
  const band = MAINTENANCE_MODEL.ageBands.find((b) => ageYears >= b.minAge);
  return band ? band.factor : 1;
}

/** 연간 정비·소모품비 추정(원) */
export function estimateMaintenanceWon(input: MaintenanceInput): number {
  const { segment, origin, fuel, ageYears, annualKm } = input;
  const mileageFactor =
    MAINTENANCE_MODEL.fixedShare +
    (1 - MAINTENANCE_MODEL.fixedShare) * (annualKm / MAINTENANCE_MODEL.referenceAnnualKm);
  return roundTo1000(
    MAINTENANCE_MODEL.baseWon[segment] *
      MAINTENANCE_MODEL.originFactor[origin] *
      MAINTENANCE_MODEL.fuelFactor[fuel] *
      getMaintenanceAgeFactor(ageYears) *
      mileageFactor,
  );
}
