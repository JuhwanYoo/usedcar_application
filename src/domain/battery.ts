/**
 * 전기차 고전압 배터리 보증.
 * 차에 맞는 제조사 보증 조건을 찾고, 연식·주행거리로 보증이 얼마나 남았는지 어림한다.
 * 조건 표는 src/data/batteryWarranty.ts 에 있다.
 */

import {
  BATTERY_WARRANTY,
  type BatteryWarrantyOverride,
  type BatteryWarrantyTerms,
} from '@/data/batteryWarranty';

import { formatKmShort } from './format';
import { getAgeYears } from './price';
import type { ResolvedCar } from './types';

/** active: 넉넉히 남음 / ending: 곧 끝남 / expired: 끝난 것으로 보임 */
export type BatteryWarrantyStatus = 'active' | 'ending' | 'expired';

/**
 * 기간 보증의 상태. 연식만 알고 등록한 달은 모르므로 달력의 해로 나눈다.
 * left: 끝나는 해가 아직 오지 않음 / thisYear: 올해 끝남(등록한 달에 따라 이미 끝났을 수 있음) / over: 끝나는 해가 지남
 */
export type BatteryWarrantyPeriod = 'left' | 'thisYear' | 'over';

/** 보증을 받을 수 있는 기간이 이보다 짧으면 '곧 끝남'으로 본다(년) */
export const BATTERY_WARRANTY_ENDING_YEARS = 2;

export interface BatteryWarrantyInfo {
  /** 보증 조건. 확인하지 못한 차는 null */
  terms: BatteryWarrantyTerms | null;
  /** 화면에 덧붙일 말(첫 주인에게만 주는 조건 등) */
  note?: string;
}

export interface BatteryWarrantyEstimate {
  terms: BatteryWarrantyTerms;
  status: BatteryWarrantyStatus;
  period: BatteryWarrantyPeriod;
  /** 기간 보증이 끝나는 해(연식 + 보증 기간). 등록한 달에 따라 그해 1~12월 사이다 */
  endYear: number;
  /** 남은 기간(년). 등록한 달을 몰라 연식의 한가운데에 등록한 것으로 본 값. 지났으면 0 */
  yearsLeft: number;
  /** 남은 거리(km). 거리 제한이 없으면 null, 넘었으면 0 */
  kmLeft: number | null;
  /** 지금처럼 타면 보증을 받을 수 있는 기간(년): 남은 기간과, 남은 거리를 연간 주행거리로 나눈 값 중 짧은 쪽 */
  usableYears: number;
  /** 지금처럼 타면 기간과 거리 중 어느 쪽이 먼저 끝나는지 */
  limitedBy: 'years' | 'km';
}

function matches(override: BatteryWarrantyOverride, car: ResolvedCar): boolean {
  const { year } = car.selection;
  if (override.models && !override.models.includes(car.model.id)) return false;
  if (override.generations && !override.generations.includes(car.generation.id)) return false;
  if (override.variants && !override.variants.includes(car.variant.id)) return false;
  if (override.fromYear !== undefined && year < override.fromYear) return false;
  if (override.untilYear !== undefined && year > override.untilYear) return false;
  return true;
}

/**
 * 고른 차의 배터리 보증 조건. 전기차가 아니면 null.
 * 제조사 기본 조건에서 시작해, 맞는 예외를 적힌 순서대로 덮어쓴다(뒤에 적힌 것이 이긴다).
 * 예외는 적어 둔 항목(조건·덧붙일 말)만 바꾸고 나머지는 그대로 둔다.
 */
export function getBatteryWarranty(car: ResolvedCar): BatteryWarrantyInfo | null {
  if (car.variant.fuel !== 'ev') return null;
  const maker = BATTERY_WARRANTY[car.maker.id];
  if (!maker) return { terms: null };

  let terms = maker.terms;
  let note = maker.note;
  for (const override of maker.when ?? []) {
    if (!matches(override, car)) continue;
    if (override.terms !== undefined) terms = override.terms;
    if (override.note !== undefined) note = override.note ?? undefined;
  }
  return { terms, note };
}

/**
 * 남은 배터리 보증 어림. 전기차가 아니거나 보증 조건을 모르는 차는 null.
 * annualKm 은 앞으로 한 해에 타는 거리(운전자 정보의 연간 주행거리)다.
 */
export function estimateBatteryWarranty(
  car: ResolvedCar,
  now: Date,
  annualKm: number,
): BatteryWarrantyEstimate | null {
  const terms = getBatteryWarranty(car)?.terms;
  if (!terms) return null;
  return estimateBatteryTerms(terms, car.selection.year, car.selection.mileageKm, now, annualKm);
}

/** 보증 조건과 연식·주행거리로 남은 보증을 어림한다 */
export function estimateBatteryTerms(
  terms: BatteryWarrantyTerms,
  year: number,
  mileageKm: number,
  now: Date,
  annualKm: number,
): BatteryWarrantyEstimate {
  const endYear = year + terms.years;
  const thisYear = now.getFullYear();
  const period: BatteryWarrantyPeriod = thisYear > endYear ? 'over' : thisYear === endYear ? 'thisYear' : 'left';

  const yearsLeft = period === 'over' ? 0 : Math.max(0, terms.years - getAgeYears(year, now));
  const kmLeft = terms.km === null ? null : Math.max(0, terms.km - mileageKm);

  // 거리 기준으로 남은 햇수. 거리 제한이 없거나 연간 주행거리가 0 이면 기간만 본다
  const yearsByKm = kmLeft === null || annualKm <= 0 ? Infinity : kmLeft / annualKm;
  const limitedBy = yearsByKm < yearsLeft ? 'km' : 'years';
  const usableYears = Math.min(yearsLeft, yearsByKm);

  let status: BatteryWarrantyStatus;
  if (period === 'over' || kmLeft === 0) status = 'expired';
  else if (period === 'thisYear' || usableYears < BATTERY_WARRANTY_ENDING_YEARS) status = 'ending';
  else status = 'active';

  return { terms, status, period, endYear, yearsLeft, kmLeft, usableYears, limitedBy };
}

/** 보증 조건을 '10년 · 20만km' 처럼. 거리 제한이 없으면 '8년 · 거리 제한 없음' */
export function formatBatteryTerms(terms: BatteryWarrantyTerms): string {
  return `${terms.years}년 · ${terms.km === null ? '거리 제한 없음' : formatKmShort(terms.km)}`;
}

/** 남은 햇수를 '약 4년', '1년 미만' 처럼 */
export function formatYearsLeft(years: number): string {
  return years < 1 ? '1년 미만' : `약 ${Math.round(years)}년`;
}

/** 남은 보증을 한마디로: '약 4년', '1년 미만', '올해까지', '만료 추정' */
export function formatBatteryWarrantyLeft(estimate: BatteryWarrantyEstimate): string {
  if (estimate.status === 'expired') return '만료 추정';
  if (estimate.period === 'thisYear') return '올해까지';
  return formatYearsLeft(estimate.usableYears);
}
