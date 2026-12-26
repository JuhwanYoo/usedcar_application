/**
 * 예산으로 살 수 있는 차 찾기.
 *
 * 차종마다 "예산 안에서 가장 최신 연식 · 가장 높은 트림"을 하나씩 뽑는다.
 * 주행거리는 연식 평균, 무사고 기준으로 본다.
 */

import { getMaker, getVariantYearRange, MODELS, SEGMENT_ORDER } from '@/data/catalog';

import { estimatePrice, getDefaultMileageKm, type PriceEstimate } from './price';
import type {
  BodyType,
  CarModel,
  CarSelection,
  FuelType,
  Origin,
  ResolvedCar,
  Segment,
  TrimGrade,
} from './types';

export interface BudgetFilters {
  /** 비어 있으면 전체 */
  segments: Segment[];
  bodies: BodyType[];
  fuels: FuelType[];
  /** 'all' 이면 국산·수입 모두 */
  origin: Origin | 'all';
}

export const EMPTY_BUDGET_FILTERS: BudgetFilters = {
  segments: [],
  bodies: [],
  fuels: [],
  origin: 'all',
};

export interface BudgetCandidate {
  /** 목록 key 및 비교 선택에 쓰는 고유값 */
  key: string;
  car: ResolvedCar;
  price: PriceEstimate;
}

export interface BudgetSearchOptions {
  /**
   * 예산 대비 하한 비율. 추정 시세가 예산 × lowerRatio 보다 낮은 차는
   * "비슷한 예산대"가 아니라고 보고 제외한다.
   */
  lowerRatio?: number;
}

/** 예산 하한 기본값: 예산의 75% */
export const DEFAULT_LOWER_RATIO = 0.75;

const GRADES_HIGH_TO_LOW: TrimGrade[] = ['high', 'mid', 'low'];

export function makeSelectionKey(selection: CarSelection): string {
  return [
    selection.modelId,
    selection.generationId,
    selection.variantId,
    selection.year,
    selection.grade,
  ].join(':');
}

function matchesModel(model: CarModel, filters: BudgetFilters): boolean {
  if (filters.segments.length > 0 && !filters.segments.includes(model.segment)) return false;
  if (filters.bodies.length > 0 && !filters.bodies.includes(model.body)) return false;
  if (filters.origin !== 'all' && getMaker(model.maker).origin !== filters.origin) return false;
  return true;
}

/**
 * 두 후보 중 더 나은 쪽.
 * LPG 는 일반 구매자가 덜 찾는 구성이라, 사용자가 연료 필터에서 직접 고르지 않았다면 뒤로 미룬다.
 * 그다음은 연식이 최신인 쪽, 같으면 예산에 더 가까운(비싼) 쪽.
 */
function isBetter(a: BudgetCandidate, b: BudgetCandidate, deprioritizeLpg: boolean): boolean {
  if (deprioritizeLpg) {
    const aLpg = a.car.variant.fuel === 'lpg';
    const bLpg = b.car.variant.fuel === 'lpg';
    if (aLpg !== bLpg) return bLpg;
  }
  if (a.car.selection.year !== b.car.selection.year) {
    return a.car.selection.year > b.car.selection.year;
  }
  return a.price.estimateManwon > b.price.estimateManwon;
}

/**
 * 예산(만원) 안에서 살 수 있는 차 목록. 차종당 하나씩, 연식 최신순으로 정렬해 돌려준다.
 */
export function findBudgetCandidates(
  budgetManwon: number,
  filters: BudgetFilters,
  now: Date,
  options: BudgetSearchOptions = {},
): BudgetCandidate[] {
  const lowerBound = budgetManwon * (options.lowerRatio ?? DEFAULT_LOWER_RATIO);
  const deprioritizeLpg = !filters.fuels.includes('lpg');
  const results: BudgetCandidate[] = [];

  for (const model of MODELS) {
    if (!matchesModel(model, filters)) continue;
    const maker = getMaker(model.maker);
    let best: BudgetCandidate | null = null;

    for (const generation of model.generations) {
      for (const variant of generation.variants) {
        if (filters.fuels.length > 0 && !filters.fuels.includes(variant.fuel)) continue;
        const [fromYear, toYear] = getVariantYearRange(generation, variant);

        const candidateOf = (year: number, grade: TrimGrade): BudgetCandidate => {
          const selection: CarSelection = {
            modelId: model.id,
            generationId: generation.id,
            variantId: variant.id,
            year,
            grade,
            mileageKm: getDefaultMileageKm(year, now),
            accident: 'none',
          };
          const car: ResolvedCar = { maker, model, generation, variant, selection };
          return { key: makeSelectionKey(selection), car, price: estimatePrice(car, now) };
        };

        // 가장 싼 조합(가장 오래된 연식 · 기본 트림)도 예산을 넘으면 더 볼 필요가 없다.
        // 차종이 많아져서, 예산이 낮을 때 비싼 차의 모든 연식을 훑지 않도록 먼저 걸러낸다.
        if (candidateOf(fromYear, 'low').price.estimateManwon > budgetManwon) continue;

        let found: BudgetCandidate | null = null;
        for (let year = toYear; year >= fromYear && !found; year -= 1) {
          for (const grade of GRADES_HIGH_TO_LOW) {
            const candidate = candidateOf(year, grade);
            if (candidate.price.estimateManwon <= budgetManwon) {
              found = candidate;
              break;
            }
          }
        }

        if (!found || found.price.estimateManwon < lowerBound) continue;
        if (!best || isBetter(found, best, deprioritizeLpg)) best = found;
      }
    }

    if (best) results.push(best);
  }

  return sortCandidates(results, 'newest');
}

export type BudgetSort = 'newest' | 'priceHigh' | 'segmentHigh';

/** 후보 정렬. 유지비 기준 정렬은 운전자 정보가 필요해 화면 쪽에서 처리한다 */
export function sortCandidates(candidates: BudgetCandidate[], sort: BudgetSort): BudgetCandidate[] {
  const byPrice = (a: BudgetCandidate, b: BudgetCandidate) =>
    b.price.estimateManwon - a.price.estimateManwon;
  const sorted = [...candidates];
  switch (sort) {
    case 'newest':
      sorted.sort((a, b) => b.car.selection.year - a.car.selection.year || byPrice(a, b));
      break;
    case 'priceHigh':
      sorted.sort(byPrice);
      break;
    case 'segmentHigh':
      sorted.sort(
        (a, b) =>
          SEGMENT_ORDER.indexOf(b.car.model.segment) - SEGMENT_ORDER.indexOf(a.car.model.segment) ||
          b.car.selection.year - a.car.selection.year ||
          byPrice(a, b),
      );
      break;
  }
  return sorted;
}

export interface SegmentLadderStep {
  segment: Segment;
  /** 이 차급에서 가장 최신 연식으로 살 수 있는 차 */
  best: BudgetCandidate;
  /** 이 차급에서 살 수 있는 차종 수 */
  count: number;
}

/**
 * 같은 예산으로 차급마다 어느 연식까지 살 수 있는지를 작은 차급부터 차례로 정리한다.
 * 차급이 올라갈수록 연식이 오래되는 흐름을 한눈에 보여주기 위한 요약이다.
 */
export function buildSegmentLadder(candidates: BudgetCandidate[]): SegmentLadderStep[] {
  const steps: SegmentLadderStep[] = [];
  for (const segment of SEGMENT_ORDER) {
    const inSegment = sortCandidates(
      candidates.filter((candidate) => candidate.car.model.segment === segment),
      'newest',
    );
    if (inSegment.length > 0) steps.push({ segment, best: inSegment[0], count: inSegment.length });
  }
  return steps;
}
