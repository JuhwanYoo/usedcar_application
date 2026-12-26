import { getMaker, getVariantYearRange, MODELS, SEGMENT_ORDER } from '@/data/catalog';

import {
  buildSegmentLadder,
  DEFAULT_LOWER_RATIO,
  EMPTY_BUDGET_FILTERS,
  findBudgetCandidates,
  makeSelectionKey,
  sortCandidates,
} from '../budget';
import {
  formatKmShort,
  formatManwon,
  formatPercent,
  formatSignedPercent,
  formatWon,
  formatWonAsManwon,
} from '../format';

import { estimatePrice, getDefaultMileageKm } from '../price';
import type { CarSelection, TrimGrade } from '../types';

const NOW = new Date(2026, 11, 26);

/**
 * 지름길 없이 모든 연식·트림을 훑어서, 구성별로 "예산 안에서 가장 최신 연식 · 가장 높은 트림"을 찾는다.
 * findBudgetCandidates 의 조기 탈락 처리가 결과를 바꾸지 않는지 견주는 기준이다.
 */
function bruteForceKeys(budget: number): Set<string> {
  const grades: TrimGrade[] = ['high', 'mid', 'low'];
  const keys = new Set<string>();
  for (const model of MODELS) {
    const maker = getMaker(model.maker);
    for (const generation of model.generations) {
      for (const variant of generation.variants) {
        const [fromYear, toYear] = getVariantYearRange(generation, variant);
        let foundKey: string | null = null;
        let foundPrice = 0;
        for (let year = toYear; year >= fromYear && foundKey === null; year -= 1) {
          for (const grade of grades) {
            const selection: CarSelection = {
              modelId: model.id,
              generationId: generation.id,
              variantId: variant.id,
              year,
              grade,
              mileageKm: getDefaultMileageKm(year, NOW),
              accident: 'none',
            };
            const price = estimatePrice({ maker, model, generation, variant, selection }, NOW);
            if (price.estimateManwon <= budget) {
              foundKey = makeSelectionKey(selection);
              foundPrice = price.estimateManwon;
              break;
            }
          }
        }
        if (foundKey !== null && foundPrice >= budget * DEFAULT_LOWER_RATIO) keys.add(foundKey);
      }
    }
  }
  return keys;
}

describe('예산별 차량 찾기', () => {
  const BUDGET = 2000;
  const candidates = findBudgetCandidates(BUDGET, EMPTY_BUDGET_FILTERS, NOW);

  it('결과가 충분히 나온다', () => {
    expect(candidates.length).toBeGreaterThan(15);
  });

  it.each([300, 1000, 2500, 6000, 15000])('예산 %i만원: 모든 연식을 훑은 결과와 같다', (budget) => {
    const expected = bruteForceKeys(budget);
    const found = findBudgetCandidates(budget, EMPTY_BUDGET_FILTERS, NOW);
    // 차종당 하나만 고르므로, 고른 후보는 모두 전수 조사 결과 안에 있어야 한다
    for (const candidate of found) {
      expect(expected.has(candidate.key)).toBe(true);
    }
    // 전수 조사에서 후보가 나온 차종은 빠짐없이 결과에 있어야 한다
    const expectedModels = new Set([...expected].map((key) => key.split(':')[0]));
    expect(new Set(found.map((candidate) => candidate.car.model.id))).toEqual(expectedModels);
  });

  it('비싼 차도 예산이 맞으면 나온다 — 8,000만원이면 2022년식 BMW X7', () => {
    const found = findBudgetCandidates(8000, EMPTY_BUDGET_FILTERS, NOW);
    const x7 = found.find((candidate) => candidate.car.model.id === 'bmw-x7');
    expect(x7).toBeDefined();
    expect(x7?.car.generation.id).toBe('g07');
    expect(x7?.car.selection.year).toBeGreaterThanOrEqual(2021);
  });

  it('차체 필터에 쿠페·픽업을 쓸 수 있다', () => {
    const pickups = findBudgetCandidates(3000, { ...EMPTY_BUDGET_FILTERS, bodies: ['pickup'] }, NOW);
    expect(pickups.length).toBeGreaterThan(2);
    for (const candidate of pickups) expect(candidate.car.model.body).toBe('pickup');

    const coupes = findBudgetCandidates(5000, { ...EMPTY_BUDGET_FILTERS, bodies: ['coupe'] }, NOW);
    expect(coupes.length).toBeGreaterThan(2);
    for (const candidate of coupes) expect(candidate.car.model.body).toBe('coupe');
  });

  it('모든 후보가 예산 이하이고 하한(예산의 75%) 이상이다', () => {
    for (const candidate of candidates) {
      expect(candidate.price.estimateManwon).toBeLessThanOrEqual(BUDGET);
      expect(candidate.price.estimateManwon).toBeGreaterThanOrEqual(BUDGET * DEFAULT_LOWER_RATIO);
    }
  });

  it('차종당 하나씩만 나온다', () => {
    const modelIds = candidates.map((c) => c.car.model.id);
    expect(new Set(modelIds).size).toBe(modelIds.length);
  });

  it('후보 key 가 고유하다', () => {
    const keys = candidates.map((c) => c.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(candidates[0].key).toBe(makeSelectionKey(candidates[0].car.selection));
  });

  it('기본 정렬은 연식 최신순', () => {
    for (let i = 1; i < candidates.length; i += 1) {
      expect(candidates[i].car.selection.year).toBeLessThanOrEqual(candidates[i - 1].car.selection.year);
    }
  });

  it('주행거리는 연식 평균, 무사고 기준이다', () => {
    for (const candidate of candidates) {
      expect(candidate.car.selection.accident).toBe('none');
      expect(candidate.price.factors.mileage).toBeCloseTo(1, 1);
    }
  });

  it('같은 예산이면 차급이 다른 차들이 함께 나온다 (작은 새 차 ~ 큰 헌 차)', () => {
    const segments = new Set(candidates.map((c) => c.car.model.segment));
    expect(segments.size).toBeGreaterThanOrEqual(4);
    const years = candidates.map((c) => c.car.selection.year);
    expect(Math.max(...years) - Math.min(...years)).toBeGreaterThanOrEqual(5);
  });

  it('예산이 너무 낮으면 빈 목록', () => {
    expect(findBudgetCandidates(30, EMPTY_BUDGET_FILTERS, NOW)).toEqual([]);
  });

  it('예산이 높아지면 더 비싼 차가 나온다', () => {
    const high = findBudgetCandidates(6000, EMPTY_BUDGET_FILTERS, NOW);
    const maxHigh = Math.max(...high.map((c) => c.price.estimateManwon));
    const maxLow = Math.max(...candidates.map((c) => c.price.estimateManwon));
    expect(maxHigh).toBeGreaterThan(maxLow);
  });

  describe('필터', () => {
    it('차급', () => {
      const result = findBudgetCandidates(BUDGET, { ...EMPTY_BUDGET_FILTERS, segments: ['semiLarge', 'large'] }, NOW);
      expect(result.length).toBeGreaterThan(0);
      for (const c of result) expect(['semiLarge', 'large']).toContain(c.car.model.segment);
    });

    it('차체', () => {
      const result = findBudgetCandidates(BUDGET, { ...EMPTY_BUDGET_FILTERS, bodies: ['suv'] }, NOW);
      expect(result.length).toBeGreaterThan(0);
      for (const c of result) expect(c.car.model.body).toBe('suv');
    });

    it('연료', () => {
      const result = findBudgetCandidates(BUDGET, { ...EMPTY_BUDGET_FILTERS, fuels: ['hybrid'] }, NOW);
      expect(result.length).toBeGreaterThan(0);
      for (const c of result) expect(c.car.variant.fuel).toBe('hybrid');
    });

    it('LPG 는 연료 필터에서 직접 고를 때만 대표 구성으로 나온다', () => {
      // 필터가 없으면, 다른 연료 후보가 있는 차종에서는 LPG 가 뽑히지 않는다
      const sonata = candidates.find((c) => c.car.model.id === 'sonata');
      expect(sonata).toBeDefined();
      expect(sonata?.car.variant.fuel).not.toBe('lpg');

      const lpgOnly = findBudgetCandidates(BUDGET, { ...EMPTY_BUDGET_FILTERS, fuels: ['lpg'] }, NOW);
      expect(lpgOnly.length).toBeGreaterThan(0);
      for (const c of lpgOnly) expect(c.car.variant.fuel).toBe('lpg');

      const withLpg = findBudgetCandidates(
        BUDGET,
        { ...EMPTY_BUDGET_FILTERS, fuels: ['gasoline', 'lpg'] },
        NOW,
      );
      expect(withLpg.some((c) => c.car.variant.fuel === 'lpg')).toBe(true);
    });

    it('국산·수입', () => {
      const imports = findBudgetCandidates(3000, { ...EMPTY_BUDGET_FILTERS, origin: 'import' }, NOW);
      expect(imports.length).toBeGreaterThan(0);
      for (const c of imports) expect(getMaker(c.car.model.maker).origin).toBe('import');
    });
  });

  describe('정렬', () => {
    it('가격 높은순', () => {
      const sorted = sortCandidates(candidates, 'priceHigh');
      for (let i = 1; i < sorted.length; i += 1) {
        expect(sorted[i].price.estimateManwon).toBeLessThanOrEqual(sorted[i - 1].price.estimateManwon);
      }
    });

    it('차급 높은순 — 원본 배열은 바꾸지 않는다', () => {
      const before = candidates.map((c) => c.key);
      const sorted = sortCandidates(candidates, 'segmentHigh');
      expect(candidates.map((c) => c.key)).toEqual(before);
      expect(sorted[0].car.model.segment).toBe('large');
    });
  });

  describe('차급별 요약', () => {
    const ladder = buildSegmentLadder(candidates);

    it('작은 차급부터 순서대로, 후보가 있는 차급만 나온다', () => {
      expect(ladder.length).toBeGreaterThanOrEqual(4);
      const order = ladder.map((step) => SEGMENT_ORDER.indexOf(step.segment));
      expect(order).toEqual([...order].sort((a, b) => a - b));
      expect(ladder.reduce((sum, step) => sum + step.count, 0)).toBe(candidates.length);
    });

    it('차급마다 그 차급에서 가장 최신 연식인 차를 대표로 고른다', () => {
      for (const step of ladder) {
        const inSegment = candidates.filter((c) => c.car.model.segment === step.segment);
        expect(step.count).toBe(inSegment.length);
        expect(step.best.car.model.segment).toBe(step.segment);
        expect(step.best.car.selection.year).toBe(Math.max(...inSegment.map((c) => c.car.selection.year)));
      }
    });

    it('같은 예산이면 큰 차급일수록 연식이 오래된다(경차 vs 대형)', () => {
      const light = ladder.find((step) => step.segment === 'light');
      const large = ladder.find((step) => step.segment === 'large');
      if (light && large) {
        expect(large.best.car.selection.year).toBeLessThan(light.best.car.selection.year);
      }
    });

    it('후보가 없으면 빈 배열', () => {
      expect(buildSegmentLadder([])).toEqual([]);
    });
  });
});

describe('표시 포맷', () => {
  it('만원 금액', () => {
    expect(formatManwon(1850)).toBe('1,850만원');
    expect(formatManwon(12_500)).toBe('1억 2,500만원');
    expect(formatManwon(20_000)).toBe('2억원');
    expect(formatManwon(950, false)).toBe('950만');
    expect(formatManwon(12_500, false)).toBe('1억 2,500만');
  });

  it('원 금액', () => {
    expect(formatWon(290_820)).toBe('290,820원');
    expect(formatWonAsManwon(853_000)).toBe('85만원');
    expect(formatWonAsManwon(86_000)).toBe('8.6만원');
    expect(formatWonAsManwon(50_000)).toBe('5만원');
    expect(formatWonAsManwon(12_340_000)).toBe('1,234만원');
  });

  it('주행거리와 비율', () => {
    expect(formatKmShort(85_000)).toBe('8.5만km');
    expect(formatKmShort(120_000)).toBe('12만km');
    expect(formatKmShort(8000)).toBe('8,000km');
    expect(formatPercent(0.683)).toBe('68%');
    expect(formatSignedPercent(0.03)).toBe('+3.0%');
    expect(formatSignedPercent(-0.05)).toBe('-5.0%');
    expect(formatSignedPercent(0)).toBe('0.0%');
    // 반올림해서 0 이 되는 음수는 '-0.0%' 가 아니라 '0.0%'
    expect(formatSignedPercent(-0.0002)).toBe('0.0%');
    expect(formatSignedPercent(-0.004, 0)).toBe('0%');
    expect(formatSignedPercent(-0.153, 0)).toBe('-15%');
  });
});
