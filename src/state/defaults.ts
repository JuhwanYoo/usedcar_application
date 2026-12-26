/**
 * 저장되는 앱 상태의 모양과 기본값, 그리고 저장소에서 읽어온 값을 검증하는 함수.
 * 저장소(AsyncStorage)를 쓰지 않는 순수 코드라 단위 테스트가 가능하다.
 */

import { BODY_ORDER } from '@/data/catalog';
import { DEFAULT_ANNUAL_KM, DEFAULT_FUEL_PRICES } from '@/data/rules';
import { EMPTY_BUDGET_FILTERS, makeSelectionKey, type BudgetFilters } from '@/domain/budget';
import { normalizeSelection } from '@/domain/selection';
import type {
  AccidentHistory,
  BodyType,
  CarSelection,
  DriverProfile,
  DriverScope,
  FuelPrices,
  FuelType,
  InsuranceExperience,
  Origin,
  RecentAccidents,
  Segment,
  TrimGrade,
} from '@/domain/types';

/** 예산 목록 정렬 기준 */
export type BudgetSortKey = 'newest' | 'priceHigh' | 'segmentHigh' | 'costLow';

export interface PersistedState {
  /** 지금 보고 있는 차. 아직 고르지 않았으면 null */
  selection: CarSelection | null;
  profile: DriverProfile;
  fuelPrices: FuelPrices;
  /** 예산(만원) */
  budgetManwon: number;
  budgetFilters: BudgetFilters;
  budgetSort: BudgetSortKey;
  /** 비교함에 담은 차 */
  compare: CarSelection[];
}

/** 비교함에 담을 수 있는 최대 대수 */
export const COMPARE_MAX = 3;

export const AGE_MIN = 18;
export const AGE_MAX = 80;
export const ANNUAL_KM_MIN = 3_000;
export const ANNUAL_KM_MAX = 40_000;
export const BUDGET_MIN_MANWON = 300;
export const BUDGET_MAX_MANWON = 10_000;
export const FUEL_PRICE_MIN = 50;
export const FUEL_PRICE_MAX = 5_000;

export const DEFAULT_PROFILE: DriverProfile = {
  age: 30,
  experience: 'y3plus',
  scope: 'self',
  recentAccidents: 'zero',
  ownDamage: true,
  annualKm: DEFAULT_ANNUAL_KM,
};

export const DEFAULT_STATE: PersistedState = {
  selection: null,
  profile: DEFAULT_PROFILE,
  fuelPrices: DEFAULT_FUEL_PRICES,
  budgetManwon: 2_000,
  budgetFilters: EMPTY_BUDGET_FILTERS,
  budgetSort: 'newest',
  compare: [],
};

const GRADES: TrimGrade[] = ['low', 'mid', 'high'];
const ACCIDENTS: AccidentHistory[] = ['none', 'minor', 'major'];
const EXPERIENCES: InsuranceExperience[] = ['none', 'y1', 'y2', 'y3plus'];
const SCOPES: DriverScope[] = ['self', 'couple', 'family', 'anyone'];
const RECENT_ACCIDENTS: RecentAccidents[] = ['zero', 'one', 'twoPlus'];
const SEGMENTS: Segment[] = ['light', 'small', 'compact', 'midsize', 'semiLarge', 'large'];
const BODIES: BodyType[] = BODY_ORDER;
const FUELS: FuelType[] = ['gasoline', 'diesel', 'lpg', 'hybrid', 'ev'];
const ORIGINS: (Origin | 'all')[] = ['all', 'domestic', 'import'];
const SORTS: BudgetSortKey[] = ['newest', 'priceHigh', 'segmentHigh', 'costLow'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** 유한한 숫자면 범위 안으로 맞춰 돌려주고, 아니면 fallback */
function readNumber(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? clamp(value, min, max) : fallback;
}

function readEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function readEnumList<T extends string>(value: unknown, allowed: readonly T[]): T[] {
  if (!Array.isArray(value)) return [];
  return allowed.filter((item) => value.includes(item));
}

/** 저장돼 있던 차량 선택값을 검증한다. 쓸 수 없으면 null */
export function sanitizeSelection(value: unknown): CarSelection | null {
  if (!isRecord(value)) return null;
  const { modelId, generationId, variantId, year, mileageKm } = value;
  if (typeof modelId !== 'string' || typeof generationId !== 'string' || typeof variantId !== 'string') {
    return null;
  }
  if (typeof year !== 'number' || !Number.isFinite(year)) return null;
  return normalizeSelection({
    modelId,
    generationId,
    variantId,
    year,
    grade: readEnum(value.grade, GRADES, 'mid'),
    mileageKm: typeof mileageKm === 'number' && Number.isFinite(mileageKm) ? mileageKm : 0,
    accident: readEnum(value.accident, ACCIDENTS, 'none'),
  });
}

export function sanitizeProfile(value: unknown): DriverProfile {
  if (!isRecord(value)) return DEFAULT_PROFILE;
  return {
    age: Math.round(readNumber(value.age, AGE_MIN, AGE_MAX, DEFAULT_PROFILE.age)),
    experience: readEnum(value.experience, EXPERIENCES, DEFAULT_PROFILE.experience),
    scope: readEnum(value.scope, SCOPES, DEFAULT_PROFILE.scope),
    recentAccidents: readEnum(value.recentAccidents, RECENT_ACCIDENTS, DEFAULT_PROFILE.recentAccidents),
    ownDamage: typeof value.ownDamage === 'boolean' ? value.ownDamage : DEFAULT_PROFILE.ownDamage,
    annualKm: readNumber(value.annualKm, ANNUAL_KM_MIN, ANNUAL_KM_MAX, DEFAULT_PROFILE.annualKm),
  };
}

export function sanitizeFuelPrices(value: unknown): FuelPrices {
  if (!isRecord(value)) return DEFAULT_FUEL_PRICES;
  const read = (key: keyof FuelPrices) =>
    Math.round(readNumber(value[key], FUEL_PRICE_MIN, FUEL_PRICE_MAX, DEFAULT_FUEL_PRICES[key]));
  return {
    gasoline: read('gasoline'),
    diesel: read('diesel'),
    lpg: read('lpg'),
    electricity: read('electricity'),
  };
}

export function sanitizeFilters(value: unknown): BudgetFilters {
  if (!isRecord(value)) return EMPTY_BUDGET_FILTERS;
  return {
    segments: readEnumList(value.segments, SEGMENTS),
    bodies: readEnumList(value.bodies, BODIES),
    fuels: readEnumList(value.fuels, FUELS),
    origin: readEnum(value.origin, ORIGINS, 'all'),
  };
}

function sanitizeCompare(value: unknown): CarSelection[] {
  if (!Array.isArray(value)) return [];
  const result: CarSelection[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    const selection = sanitizeSelection(item);
    if (!selection) continue;
    const key = makeSelectionKey(selection);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(selection);
    if (result.length >= COMPARE_MAX) break;
  }
  return result;
}

/**
 * 저장소에서 읽은 값을 지금 버전의 상태로 바꾼다.
 * 앱 업데이트로 카탈로그나 상태 모양이 달라져도 깨지지 않도록 항목마다 검증하고,
 * 쓸 수 없는 값은 기본값으로 되돌린다.
 */
export function sanitizePersistedState(value: unknown): PersistedState {
  if (!isRecord(value)) return DEFAULT_STATE;
  return {
    selection: sanitizeSelection(value.selection),
    profile: sanitizeProfile(value.profile),
    fuelPrices: sanitizeFuelPrices(value.fuelPrices),
    budgetManwon: Math.round(
      readNumber(value.budgetManwon, BUDGET_MIN_MANWON, BUDGET_MAX_MANWON, DEFAULT_STATE.budgetManwon),
    ),
    budgetFilters: sanitizeFilters(value.budgetFilters),
    budgetSort: readEnum(value.budgetSort, SORTS, DEFAULT_STATE.budgetSort),
    compare: sanitizeCompare(value.compare),
  };
}

export type CompareToggleResult = 'added' | 'removed' | 'full';

/** 비교함에 담거나 뺀다. 가득 차 있으면 그대로 두고 'full' 을 돌려준다 */
export function toggleCompareList(
  list: CarSelection[],
  selection: CarSelection,
): { list: CarSelection[]; result: CompareToggleResult } {
  const key = makeSelectionKey(selection);
  if (list.some((item) => makeSelectionKey(item) === key)) {
    return { list: list.filter((item) => makeSelectionKey(item) !== key), result: 'removed' };
  }
  if (list.length >= COMPARE_MAX) return { list, result: 'full' };
  return { list: [...list, selection], result: 'added' };
}
