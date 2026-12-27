/**
 * 중고차 시세 추정.
 *
 * 실거래 데이터가 아니라 "신차가 × 잔존율" 모델로 계산한 추정치다.
 * 잔존율은 차령 기준 곡선(국산·수입 따로)에 차급·차체·연료·차종별 보정을 지수로 적용하고,
 * 주행거리와 사고 이력으로 한 번 더 보정한다. 계수는 src/data/rules.ts 의 PRICE_MODEL 참고.
 * 계수는 공개된 시세 자료와 맞춰 보았고, 그 기준표는 __tests__/marketReferences.ts 에 있다.
 *
 * 나중에 실제 시세 데이터를 붙일 때는 estimatePrice 와 같은 모양의 결과를 돌려주는
 * 함수를 만들어 바꿔 끼우면 된다.
 */

import { getMaker } from '@/data/catalog';
import { PRICE_MODEL } from '@/data/rules';

import type { CarModel, Generation, ResolvedCar, TrimGrade, Variant } from './types';

export interface PriceEstimate {
  /** 추정 시세(만원) */
  estimateManwon: number;
  /** 시세 범위(만원) */
  lowManwon: number;
  highManwon: number;
  /** 선택한 트림 등급의 신차가(만원) */
  newPriceManwon: number;
  /** 신차가 대비 비율 (0~1) */
  retentionRate: number;
  /** 차령(년, 소수) */
  ageYears: number;
  /** 연식 기준 평균 주행거리(km) */
  expectedMileageKm: number;
  /** 각 보정이 시세에 곱해진 비율 */
  factors: {
    /** 연식에 따른 잔존율 */
    age: number;
    /** 주행거리 보정 */
    mileage: number;
    /** 사고 이력 보정 */
    accident: number;
  };
}

const GRADE_POSITION: Record<TrimGrade, number> = { low: 0, mid: 0.5, high: 1 };

/** 트림 등급에 해당하는 신차가(만원) */
export function getNewPriceManwon(variant: Variant, grade: TrimGrade): number {
  const [min, max] = variant.priceManwon;
  return Math.round(min + (max - min) * GRADE_POSITION[grade]);
}

/** 날짜를 소수 연도로 (예: 2026년 7월 초 → 2026.5) */
function toDecimalYear(date: Date): number {
  return date.getFullYear() + (date.getMonth() + 0.5) / 12;
}

/**
 * 차령(년). 연식만 알고 등록 월은 모르므로 그 해 중간(7월 1일)에 등록된 것으로 본다.
 */
export function getAgeYears(modelYear: number, now: Date): number {
  return Math.max(0, toDecimalYear(now) - (modelYear + 0.5));
}

/** 연식 기준 평균 주행거리(km) */
export function getExpectedMileageKm(modelYear: number, now: Date): number {
  return getAgeYears(modelYear, now) * PRICE_MODEL.averageAnnualKm;
}

/** 화면 기본값으로 쓰기 좋게 1,000km 단위로 맞춘 평균 주행거리 */
export function getDefaultMileageKm(modelYear: number, now: Date): number {
  return Math.max(1000, Math.round(getExpectedMileageKm(modelYear, now) / 1000) * 1000);
}

/** 잔존율 곡선에서 차령에 해당하는 값을 선형 보간 */
function retentionAt(table: readonly number[], ageYears: number): number {
  const last = table.length - 1;
  if (ageYears >= last) {
    // 표 범위를 넘으면 매년 10%씩 더 떨어지는 것으로 본다
    return table[last] * Math.pow(0.9, ageYears - last);
  }
  const lower = Math.floor(ageYears);
  const ratio = ageYears - lower;
  return table[lower] + (table[lower + 1] - table[lower]) * ratio;
}

/** 국산·수입에 맞는 곡선에서 읽은 차령별 잔존율 (차종 보정 전) */
export function getCurveRetention(model: CarModel, ageYears: number): number {
  const table =
    getMaker(model.maker).origin === 'import'
      ? PRICE_MODEL.importRetention
      : PRICE_MODEL.baseRetention;
  return retentionAt(table, ageYears);
}

/** 감가 속도 지수: 1보다 크면 같은 곡선에서 평균보다 빨리 떨어진다 */
export function getDepreciationExponent(
  model: CarModel,
  generation: Generation,
  variant: Variant,
): number {
  const resale = variant.resale ?? generation.resale ?? model.resale ?? 1;
  const fuel =
    variant.fuel === 'ev'
      ? PRICE_MODEL.evFactor[getMaker(model.maker).origin]
      : PRICE_MODEL.fuelFactor[variant.fuel];
  return (
    PRICE_MODEL.segmentFactor[model.segment] * PRICE_MODEL.bodyFactor[model.body] * fuel * resale
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** 10만원 단위(500만원 미만은 5만원 단위)로 반올림 */
export function roundPriceManwon(value: number): number {
  const unit = value < 500 ? 5 : 10;
  return Math.round(value / unit) * unit;
}

interface RawEstimate {
  value: number;
  newPrice: number;
  ageYears: number;
  expectedMileageKm: number;
  ageFactor: number;
  mileageFactor: number;
  accidentFactor: number;
}

function estimateRaw(car: ResolvedCar, now: Date): RawEstimate {
  const { model, generation, variant, selection } = car;
  const newPrice = getNewPriceManwon(variant, selection.grade);
  const ageYears = getAgeYears(selection.year, now);

  let ageFactor = Math.pow(
    getCurveRetention(model, ageYears),
    getDepreciationExponent(model, generation, variant),
  );
  if (variant.fuel === 'ev') {
    ageFactor *= PRICE_MODEL.evSubsidyPriceFactor[getMaker(model.maker).origin];
  }

  const expectedMileageKm = ageYears * PRICE_MODEL.averageAnnualKm;
  const excessKm = selection.mileageKm - expectedMileageKm;
  const mileageFactor =
    1 -
    clamp(
      (excessKm / 10_000) * PRICE_MODEL.mileagePenaltyPer10k,
      -PRICE_MODEL.mileageMaxBonus,
      PRICE_MODEL.mileageMaxPenalty,
    );

  const accidentFactor = PRICE_MODEL.accidentFactor[selection.accident];

  const floor = Math.max(newPrice * PRICE_MODEL.floorRatio, PRICE_MODEL.floorManwon);
  const value = Math.max(floor, newPrice * ageFactor * mileageFactor * accidentFactor);

  return { value, newPrice, ageYears, expectedMileageKm, ageFactor, mileageFactor, accidentFactor };
}

/** 반올림하지 않은 추정 시세(만원). 감가 계산처럼 차이를 구할 때 쓴다 */
export function estimatePriceRawManwon(car: ResolvedCar, now: Date): number {
  return estimateRaw(car, now).value;
}

/** 선택한 차량의 현재 추정 시세 */
export function estimatePrice(car: ResolvedCar, now: Date): PriceEstimate {
  const raw = estimateRaw(car, now);
  const spread = Math.min(
    PRICE_MODEL.rangeMax,
    PRICE_MODEL.rangeBase + PRICE_MODEL.rangePerYear * raw.ageYears,
  );
  const estimateManwon = roundPriceManwon(raw.value);
  return {
    estimateManwon,
    lowManwon: roundPriceManwon(raw.value * (1 - spread)),
    highManwon: roundPriceManwon(raw.value * (1 + spread)),
    newPriceManwon: raw.newPrice,
    retentionRate: raw.value / raw.newPrice,
    ageYears: raw.ageYears,
    expectedMileageKm: raw.expectedMileageKm,
    factors: {
      age: raw.ageFactor,
      mileage: raw.mileageFactor,
      accident: raw.accidentFactor,
    },
  };
}

/** now 로부터 years 년 뒤의 날짜 */
export function addYears(now: Date, years: number): Date {
  const next = new Date(now.getTime());
  next.setFullYear(next.getFullYear() + years);
  return next;
}

/** yearsAhead 년 뒤, 매년 annualKm 씩 더 탔을 때의 차량 상태 */
export function ageCar(car: ResolvedCar, yearsAhead: number, annualKm: number): ResolvedCar {
  return {
    ...car,
    selection: {
      ...car.selection,
      mileageKm: car.selection.mileageKm + annualKm * yearsAhead,
    },
  };
}

export interface PriceProjectionPoint {
  /** 지금으로부터 몇 년 뒤인지 (0 = 현재) */
  yearsAhead: number;
  /** 달력 연도 */
  calendarYear: number;
  /** 추정 시세(만원) */
  estimateManwon: number;
}

/** 앞으로 yearsAhead 년 동안의 예상 시세 흐름 (현재 포함) */
export function projectPrices(
  car: ResolvedCar,
  now: Date,
  yearsAhead: number,
  annualKm: number,
): PriceProjectionPoint[] {
  const points: PriceProjectionPoint[] = [];
  for (let i = 0; i <= yearsAhead; i += 1) {
    const future = addYears(now, i);
    points.push({
      yearsAhead: i,
      calendarYear: future.getFullYear(),
      estimateManwon: roundPriceManwon(estimatePriceRawManwon(ageCar(car, i, annualKm), future)),
    });
  }
  return points;
}

/** 앞으로 1년간 예상되는 가치 하락분(원) */
export function estimateAnnualDepreciationWon(car: ResolvedCar, now: Date, annualKm: number): number {
  const current = estimatePriceRawManwon(car, now);
  const nextYear = estimatePriceRawManwon(ageCar(car, 1, annualKm), addYears(now, 1));
  return Math.max(0, Math.round((current - nextYear) * 10_000));
}
