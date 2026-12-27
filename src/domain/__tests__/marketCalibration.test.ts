/**
 * 추정 시세가 공개된 시세 자료에서 크게 벗어나지 않는지 본다.
 *
 * 기준표(marketReferences.ts)는 계수를 맞출 때 쓴 자료이기도 하므로, 여기서 재는 오차는
 * "처음 보는 차를 얼마나 잘 맞히는가"가 아니라 "맞춰 둔 상태가 유지되는가"를 뜻한다.
 * 계수나 카탈로그 가격을 고친 뒤 이 테스트가 깨지면 기준표와 다시 맞춰 봐야 한다.
 *
 * 차종별 비교표를 보려면: MARKET_REPORT=1 npx jest marketCalibration
 */

import { getMaker, resolveCar } from '@/data/catalog';
import { PRICE_CALIBRATION } from '@/data/rules';

import { estimatePrice, getDefaultMileageKm } from '../price';
import type { CarSelection, Origin } from '../types';
import {
  MARKET_BANDS,
  MARKET_POINTS,
  type MarketBand,
  type MarketPoint,
  type YearMonth,
} from './marketReferences';

interface Comparison {
  label: string;
  origin: Origin;
  /** 차령(년). 구간 자료는 연식대의 평균 */
  ageYears: number;
  /** 공개 시세(만원). 구간 자료는 구간의 가운데 값 */
  referenceManwon: number;
  /** 같은 조건으로 계산한 우리 추정(만원) */
  oursManwon: number;
  /** 구간 자료일 때 그 구간 */
  band?: [low: number, high: number];
}

const AGE_BUCKETS: [from: number, to: number][] = [
  [0, 3],
  [3, 6],
  [6, 9],
  [9, 20],
];

/** 자료 기준 월의 15일을 계산 시점으로 본다 */
function dateOf([year, month]: YearMonth): Date {
  return new Date(year, month - 1, 15);
}

/**
 * 한 연식의 추정값. 기준 자료가 특정 트림이면 그 트림 신차가에, 아니면 중간 트림 신차가에
 * 우리 잔존율을 곱한다.
 */
function estimateFor(ref: MarketBand | MarketPoint, year: number, mileageKm: number) {
  const selection: CarSelection = {
    modelId: ref.modelId,
    generationId: ref.generationId,
    variantId: ref.variantId,
    year,
    grade: 'mid',
    mileageKm,
    accident: 'none',
  };
  const car = resolveCar(selection);
  if (!car) throw new Error(`카탈로그에 없는 차량: ${ref.label} ${year}`);
  const estimate = estimatePrice(car, dateOf(ref.asOf));
  return {
    origin: getMaker(car.model.maker).origin,
    ageYears: estimate.ageYears,
    valueManwon: estimate.retentionRate * (ref.trimPriceManwon ?? estimate.newPriceManwon),
  };
}

function comparePoint(ref: MarketPoint): Comparison {
  const ours = estimateFor(ref, ref.year, ref.mileageKm);
  return {
    label: ref.label,
    origin: ours.origin,
    ageYears: ours.ageYears,
    referenceManwon: ref.priceManwon,
    oursManwon: ours.valueManwon,
  };
}

function compareBand(ref: MarketBand): Comparison {
  const now = dateOf(ref.asOf);
  const perYear: ReturnType<typeof estimateFor>[] = [];
  for (let year = ref.years[0]; year <= ref.years[1]; year += 1) {
    perYear.push(estimateFor(ref, year, getDefaultMileageKm(year, now)));
  }
  const mean = (pick: (item: ReturnType<typeof estimateFor>) => number) =>
    perYear.reduce((sum, item) => sum + pick(item), 0) / perYear.length;
  return {
    label: `${ref.label} ${ref.years[0]}~${ref.years[1]}`,
    origin: perYear[0].origin,
    ageYears: mean((item) => item.ageYears),
    referenceManwon: (ref.low + ref.high) / 2,
    oursManwon: mean((item) => item.valueManwon),
    band: [ref.low, ref.high],
  };
}

const COMPARISONS: Comparison[] = [...MARKET_POINTS.map(comparePoint), ...MARKET_BANDS.map(compareBand)];

/** 우리 추정 ÷ 공개 시세 의 로그. 0이면 같고, +0.1이면 약 10% 높다 */
const logError = (item: Comparison) => Math.log(item.oursManwon / item.referenceManwon);
const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const signedPercent = (log: number) => `${log >= 0 ? '+' : ''}${((Math.exp(log) - 1) * 100).toFixed(0)}%`;

function groups() {
  const result: { name: string; items: Comparison[] }[] = [];
  for (const origin of ['domestic', 'import'] as const) {
    for (const [from, to] of AGE_BUCKETS) {
      const items = COMPARISONS.filter(
        (item) => item.origin === origin && item.ageYears >= from && item.ageYears < to,
      );
      if (items.length > 0) {
        result.push({ name: `${origin === 'domestic' ? '국산' : '수입'} ${from}~${to}년`, items });
      }
    }
  }
  return result;
}

describe('공개 시세와 추정 시세 비교', () => {
  it('기준표가 충분히 넓다 (국산·수입, 새 차부터 10년 넘은 차까지)', () => {
    expect(COMPARISONS.length).toBeGreaterThanOrEqual(100);
    const names = groups().map((group) => group.name);
    expect(names).toEqual(
      expect.arrayContaining(['국산 0~3년', '국산 3~6년', '국산 6~9년', '국산 9~20년', '수입 3~6년', '수입 6~9년']),
    );
  });

  it('계산 기준 화면에 적는 건수·평균 오차와 맞는다', () => {
    const meanAbs = average(COMPARISONS.map((item) => Math.abs(logError(item))));
    expect(COMPARISONS).toHaveLength(PRICE_CALIBRATION.referenceCount);
    expect(meanAbs).toBeLessThan(PRICE_CALIBRATION.fittedError);
    // 맞춰 본 차의 오차가 처음 보는 차의 오차보다 작다고 적어 두었으므로 순서가 뒤집히면 안 된다
    expect(PRICE_CALIBRATION.fittedError).toBeLessThan(PRICE_CALIBRATION.unseenError);
  });

  it('국산·수입, 차령대별로 한쪽으로 10% 넘게 치우치지 않는다', () => {
    for (const group of groups()) {
      const bias = average(group.items.map(logError));
      // 어느 묶음에서 깨졌는지 보이도록 이름과 함께 비교한다
      expect(`${group.name} ${Math.abs(bias) < 0.1 ? '통과' : signedPercent(bias)}`).toBe(`${group.name} 통과`);
    }
  });

  it('어느 차종도 공개 시세의 0.8배~1.25배를 벗어나지 않는다', () => {
    const off = COMPARISONS.filter((item) => Math.abs(logError(item)) > Math.log(1.25)).map(
      (item) => `${item.label} ${signedPercent(logError(item))}`,
    );
    expect(off).toEqual([]);
  });

  it('구간으로 공개된 자료는 열에 아홉 넘게 그 구간 안에 들어간다', () => {
    const bands = COMPARISONS.filter((item) => item.band);
    const inside = bands.filter(
      (item) => item.band && item.oursManwon >= item.band[0] && item.oursManwon <= item.band[1],
    );
    expect(inside.length / bands.length).toBeGreaterThan(0.9);
  });

  it('요청하면 비교표를 출력한다', () => {
    if (!process.env.MARKET_REPORT) return;
    const rows = [...COMPARISONS]
      .sort((a, b) => a.origin.localeCompare(b.origin) || a.ageYears - b.ageYears)
      .map((item) =>
        [
          item.origin === 'domestic' ? '국산' : '수입',
          `${item.ageYears.toFixed(1).padStart(4)}년`,
          signedPercent(logError(item)).padStart(5),
          `${String(Math.round(item.oursManwon)).padStart(5)} / ${String(Math.round(item.referenceManwon)).padStart(5)}`,
          item.label,
          item.band ? `(구간 ${item.band[0]}~${item.band[1]})` : '',
        ].join('  '),
      );
    const summary = groups().map(
      (group) =>
        `${group.name}: ${group.items.length}건, 치우침 ${signedPercent(average(group.items.map(logError)))}, ` +
        `평균 오차 ${(average(group.items.map((item) => Math.abs(logError(item)))) * 100).toFixed(1)}%`,
    );
    const total = `전체 ${COMPARISONS.length}건, 평균 오차 ${(average(COMPARISONS.map((item) => Math.abs(logError(item)))) * 100).toFixed(1)}%`;
    console.log(['추정 / 공개 시세 (만원)', ...rows, '', ...summary, total].join('\n'));
  });
});
