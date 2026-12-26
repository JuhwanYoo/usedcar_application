/**
 * 차량 선택값을 만들고 고치는 함수와 화면 표시용 이름.
 */

import {
  FUEL_LABEL,
  getGenerationYears,
  getModel,
  getVariantsForYear,
  getVariantYearRange,
  resolveCar,
} from '@/data/catalog';

import { makeSelectionKey } from './budget';
import { formatKmShort } from './format';
import { getDefaultMileageKm } from './price';
import type {
  AccidentHistory,
  CarModel,
  CarSelection,
  DriverScope,
  Generation,
  InsuranceExperience,
  RecentAccidents,
  ResolvedCar,
  TrimGrade,
  Variant,
} from './types';

export const GRADE_LABEL: Record<TrimGrade, string> = {
  low: '기본',
  mid: '중간',
  high: '고급',
};

export const ACCIDENT_LABEL: Record<AccidentHistory, string> = {
  none: '무사고',
  minor: '단순교환',
  major: '사고(골격)',
};

export const EXPERIENCE_LABEL: Record<InsuranceExperience, string> = {
  none: '신규',
  y1: '1년',
  y2: '2년',
  y3plus: '3년 이상',
};

export const SCOPE_LABEL: Record<DriverScope, string> = {
  self: '본인만',
  couple: '부부',
  family: '가족',
  anyone: '누구나',
};

export const RECENT_ACCIDENT_LABEL: Record<RecentAccidents, string> = {
  zero: '없음',
  one: '1건',
  twoPlus: '2건 이상',
};

/** 주행거리 입력 범위(km) */
export const MILEAGE_MAX_KM = 300_000;
export const MILEAGE_STEP_KM = 1_000;

/** 기본으로 보여줄 차의 나이(년). 중고차로 가장 많이 거래되는 3년 된 차를 기준으로 한다 */
const DEFAULT_CAR_AGE = 3;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** 세대에서 기본으로 고를 연식 */
export function getDefaultYear(generation: Generation, now: Date): number {
  const years = getGenerationYears(generation);
  const newest = years[0];
  const oldest = years[years.length - 1];
  return clamp(now.getFullYear() - DEFAULT_CAR_AGE, oldest, newest);
}

/** 차종에서 기본으로 고를 세대: 3년 전에 팔리던 세대, 없으면 가장 오래된 세대 */
export function getDefaultGeneration(model: CarModel, now: Date): Generation {
  const targetYear = now.getFullYear() - DEFAULT_CAR_AGE;
  for (let i = model.generations.length - 1; i >= 0; i -= 1) {
    if (model.generations[i].years[0] <= targetYear) return model.generations[i];
  }
  return model.generations[0];
}

/** 해당 연식에 고를 수 있는 구성 중 기본값(카탈로그의 첫 번째 = 주력 구성) */
export function getDefaultVariant(generation: Generation, year: number): Variant {
  return getVariantsForYear(generation, year)[0] ?? generation.variants[0];
}

/** 세대·연식·구성·트림으로 선택값을 만든다. 주행거리는 연식 평균, 무사고로 시작한다 */
export function createSelection(
  model: CarModel,
  generation: Generation,
  year: number,
  variant: Variant,
  grade: TrimGrade,
  now: Date,
): CarSelection {
  return {
    modelId: model.id,
    generationId: generation.id,
    variantId: variant.id,
    year,
    grade,
    mileageKm: getDefaultMileageKm(year, now),
    accident: 'none',
  };
}

/** 차종만 골랐을 때의 기본 선택값 */
export function createDefaultSelection(model: CarModel, now: Date): CarSelection {
  const generation = getDefaultGeneration(model, now);
  const year = getDefaultYear(generation, now);
  return createSelection(model, generation, year, getDefaultVariant(generation, year), 'mid', now);
}

/** 차종 id 로 기본 선택값을 만든다. 카탈로그에 없으면 null */
export function createDefaultSelectionById(modelId: string, now: Date): CarSelection | null {
  const model = getModel(modelId);
  return model ? createDefaultSelection(model, now) : null;
}

/**
 * 연식을 바꿨을 때 고를 구성. 지금 구성을 그 연식에도 팔았으면 그대로 두고,
 * 아니면 가장 가까운 구성을 고른다: 이름이 같은 구성 → 같은 연료에서 신차 가격이 가장 가까운 구성
 * → 그 연식의 주력 구성.
 * 부분변경으로 가격이 달라진 구성은 id 가 따로라서, id 만 보면 부분변경 연식을 넘길 때
 * 디젤을 보다가 가솔린으로 바뀌는 식으로 엉뚱한 구성이 골라진다.
 */
export function getClosestVariant(generation: Generation, year: number, current: Variant): Variant {
  const available = getVariantsForYear(generation, year);
  const same =
    available.find((item) => item.id === current.id) ?? available.find((item) => item.label === current.label);
  if (same) return same;
  const priceGap = (item: Variant) => Math.abs(item.priceManwon[0] - current.priceManwon[0]);
  let closest: Variant | null = null;
  for (const item of available) {
    if (item.fuel !== current.fuel) continue;
    if (!closest || priceGap(item) < priceGap(closest)) closest = item;
  }
  return closest ?? available[0] ?? current;
}

/**
 * 연식을 바꾼다. 그 연식에 팔지 않던 구성이면 가장 가까운 구성으로 바꾸고,
 * 주행거리는 새 연식의 평균으로 다시 맞춘다.
 */
export function changeYear(car: ResolvedCar, year: number, now: Date): CarSelection {
  const variant = getClosestVariant(car.generation, year, car.variant);
  return {
    ...car.selection,
    year,
    variantId: variant.id,
    mileageKm: getDefaultMileageKm(year, now),
  };
}

/**
 * 저장돼 있던 선택값을 지금 카탈로그에 맞게 고친다.
 * 카탈로그에서 사라진 차면 null, 연식이 범위를 벗어났으면 범위 안으로 옮긴다.
 */
export function normalizeSelection(selection: CarSelection): CarSelection | null {
  const car = resolveCar(selection);
  if (!car) return null;
  const [from, to] = getVariantYearRange(car.generation, car.variant);
  return {
    ...selection,
    year: clamp(Math.round(selection.year), from, to),
    mileageKm: clamp(Math.round(selection.mileageKm), 0, MILEAGE_MAX_KM),
  };
}

/** 두 선택값이 같은 차(차종·세대·구성·연식·트림)인지 */
export function isSameCar(a: CarSelection, b: CarSelection): boolean {
  return makeSelectionKey(a) === makeSelectionKey(b);
}

/** 한 줄 요약 (예: '2021년식 · 1.6 가솔린 · 중간 트림') */
export function describeCar(car: ResolvedCar): string {
  return `${car.selection.year}년식 · ${car.variant.label} · ${GRADE_LABEL[car.selection.grade]} 트림`;
}

/** 주행거리·사고 이력까지 넣은 요약 (예: '8.5만km · 무사고') */
export function describeCondition(car: ResolvedCar): string {
  return `${formatKmShort(car.selection.mileageKm)} · ${ACCIDENT_LABEL[car.selection.accident]}`;
}

/** 엔진 제원 요약 (예: '1,598cc · 복합 15.4km/L') */
export function describeVariantSpec(variant: Variant): string {
  const unit = variant.fuel === 'ev' ? 'km/kWh' : 'km/L';
  const efficiency = `복합 ${variant.efficiency}${unit}`;
  if (variant.fuel === 'ev' || variant.cc <= 0) return `${FUEL_LABEL[variant.fuel]} · ${efficiency}`;
  return `${variant.cc.toLocaleString('ko-KR')}cc · ${efficiency}`;
}
