import { MODELS, resolveCar } from '@/data/catalog';
import { PRICE_MODEL } from '@/data/rules';

import {
  estimateAnnualDepreciationWon,
  estimatePrice,
  getAgeYears,
  getCurveRetention,
  getDefaultMileageKm,
  getDepreciationExponent,
  getNewPriceManwon,
  projectPrices,
  roundPriceManwon,
} from '../price';
import type { CarSelection, ResolvedCar } from '../types';

/** 테스트 기준일: 2026-12-26 */
const NOW = new Date(2026, 11, 26);

function car(overrides: Partial<CarSelection> & Pick<CarSelection, 'modelId' | 'generationId' | 'variantId' | 'year'>): ResolvedCar {
  const selection: CarSelection = {
    grade: 'mid',
    mileageKm: getDefaultMileageKm(overrides.year, NOW),
    accident: 'none',
    ...overrides,
  };
  const resolved = resolveCar(selection);
  if (!resolved) throw new Error(`카탈로그에 없는 차량: ${JSON.stringify(selection)}`);
  return resolved;
}

const AVANTE_2021 = { modelId: 'avante', generationId: 'cn7', variantId: 'g16', year: 2021 };

describe('차령', () => {
  it('연식 중간(7월)에 등록된 것으로 보고 계산한다', () => {
    expect(getAgeYears(2021, NOW)).toBeCloseTo(5.46, 1);
    expect(getAgeYears(2026, NOW)).toBeCloseTo(0.46, 1);
  });

  it('올해 연식이 연초에 음수가 되지 않는다', () => {
    expect(getAgeYears(2027, new Date(2027, 0, 5))).toBe(0);
  });
});

describe('신차가', () => {
  it('트림 등급에 따라 기본·중간·최상위 가격을 돌려준다', () => {
    const variant = car(AVANTE_2021).variant;
    expect(getNewPriceManwon(variant, 'low')).toBe(1570);
    expect(getNewPriceManwon(variant, 'high')).toBe(2453);
    expect(getNewPriceManwon(variant, 'mid')).toBe(2012);
  });
});

describe('시세 추정', () => {
  it('범위는 하한 ≤ 추정 ≤ 상한이고 신차가를 넘지 않는다', () => {
    const result = estimatePrice(car(AVANTE_2021), NOW);
    expect(result.lowManwon).toBeLessThanOrEqual(result.estimateManwon);
    expect(result.highManwon).toBeGreaterThanOrEqual(result.estimateManwon);
    expect(result.estimateManwon).toBeLessThan(result.newPriceManwon);
    expect(result.retentionRate).toBeGreaterThan(0);
    expect(result.retentionRate).toBeLessThan(1);
  });

  it('연식이 오래될수록 싸다', () => {
    const newer = estimatePrice(car({ ...AVANTE_2021, year: 2023 }), NOW);
    const older = estimatePrice(car({ ...AVANTE_2021, year: 2020 }), NOW);
    expect(newer.estimateManwon).toBeGreaterThan(older.estimateManwon);
  });

  it('주행거리가 많을수록 싸고, 보정 폭에는 한도가 있다', () => {
    const base = estimatePrice(car(AVANTE_2021), NOW);
    const high = estimatePrice(car({ ...AVANTE_2021, mileageKm: 150_000 }), NOW);
    const extreme = estimatePrice(car({ ...AVANTE_2021, mileageKm: 900_000 }), NOW);
    const low = estimatePrice(car({ ...AVANTE_2021, mileageKm: 10_000 }), NOW);
    expect(high.estimateManwon).toBeLessThan(base.estimateManwon);
    expect(low.estimateManwon).toBeGreaterThan(base.estimateManwon);
    expect(extreme.factors.mileage).toBeCloseTo(0.8, 5);
    expect(low.factors.mileage).toBeLessThanOrEqual(1.1);
  });

  it('평균 주행거리면 주행거리 보정이 거의 없다', () => {
    const result = estimatePrice(car(AVANTE_2021), NOW);
    expect(result.factors.mileage).toBeCloseTo(1, 2);
  });

  it('사고 이력이 있으면 싸다', () => {
    const none = estimatePrice(car(AVANTE_2021), NOW);
    const minor = estimatePrice(car({ ...AVANTE_2021, accident: 'minor' }), NOW);
    const major = estimatePrice(car({ ...AVANTE_2021, accident: 'major' }), NOW);
    expect(minor.estimateManwon).toBeLessThan(none.estimateManwon);
    expect(major.estimateManwon).toBeLessThan(minor.estimateManwon);
  });

  it('트림이 높을수록 비싸다', () => {
    const low = estimatePrice(car({ ...AVANTE_2021, grade: 'low' }), NOW);
    const high = estimatePrice(car({ ...AVANTE_2021, grade: 'high' }), NOW);
    expect(high.estimateManwon).toBeGreaterThan(low.estimateManwon);
  });

  it('아주 오래된 차도 최저 시세(100만원) 아래로 내려가지 않는다', () => {
    const result = estimatePrice(
      car({ modelId: 'morning', generationId: 'ta', variantId: 'g10', year: 2011, mileageKm: 400_000, accident: 'major', grade: 'low' }),
      new Date(2045, 0, 1),
    );
    expect(result.estimateManwon).toBeGreaterThanOrEqual(100);
  });

  it('카탈로그의 모든 차량·연식에서 유한한 양수 시세가 나온다', () => {
    for (const model of MODELS) {
      for (const generation of model.generations) {
        for (const variant of generation.variants) {
          const year = variant.years?.[0] ?? generation.years[0];
          const result = estimatePrice(
            car({ modelId: model.id, generationId: generation.id, variantId: variant.id, year: Math.max(year, generation.years[0]) }),
            NOW,
          );
          expect(Number.isFinite(result.estimateManwon)).toBe(true);
          expect(result.estimateManwon).toBeGreaterThan(0);
          expect(result.estimateManwon).toBeLessThanOrEqual(result.newPriceManwon);
        }
      }
    }
  });

  describe('시세 수준 점검 — 2026년 말 시장에서 통상 거래되는 범위 안인지', () => {
    it.each([
      // [설명, 선택, 하한, 상한] (만원)
      ['2021 아반떼 CN7 1.6', AVANTE_2021, 1150, 1700],
      ['2019 그랜저 IG 2.4', { modelId: 'grandeur', generationId: 'ig', variantId: 'g24', year: 2019 }, 1500, 2300],
      ['2023 쏘렌토 MQ4 하이브리드', { modelId: 'sorento', generationId: 'mq4', variantId: 'h16t', year: 2023 }, 3000, 3900],
      ['2019 카니발 YP 2.2 디젤', { modelId: 'carnival', generationId: 'yp', variantId: 'd22', year: 2019 }, 1350, 2100],
      ['2020 레이', { modelId: 'ray', generationId: 'tam-fl', variantId: 'g10', year: 2020 }, 900, 1300],
      ['2018 말리부 1.5 터보', { modelId: 'malibu', generationId: 'v400', variantId: 'g15t', year: 2018 }, 800, 1350],
      ['2020 BMW 520i', { modelId: 'bmw-5', generationId: 'g30', variantId: '520i', year: 2020 }, 2500, 3700],
      ['2022 아이오닉 5 롱레인지', { modelId: 'ioniq5', generationId: 'ne', variantId: 'lr', year: 2022 }, 2500, 3400],
      ['2016 쏘나타 LF 2.0', { modelId: 'sonata', generationId: 'lf', variantId: 'g20', year: 2016 }, 650, 1150],
    ])('%s', (_label, selection, low, high) => {
      const result = estimatePrice(car(selection), NOW);
      expect(result.estimateManwon).toBeGreaterThanOrEqual(low);
      expect(result.estimateManwon).toBeLessThanOrEqual(high);
    });
  });
});

describe('잔존율 곡선과 감가 보정', () => {
  const avante = car(AVANTE_2021);
  const bmw5 = car({ modelId: 'bmw-5', generationId: 'g30', variantId: '520i', year: 2020 });

  it('두 곡선 모두 해마다 내려가고 0과 1 사이에 있다', () => {
    for (const table of [PRICE_MODEL.baseRetention, PRICE_MODEL.importRetention]) {
      expect(table).toHaveLength(21);
      expect(table[0]).toBeLessThan(1);
      expect(table[table.length - 1]).toBeGreaterThan(0);
      for (let age = 1; age < table.length; age += 1) {
        expect(table[age]).toBeLessThan(table[age - 1]);
      }
    }
  });

  it('국산차는 국산 곡선을, 수입차는 수입 곡선을 읽는다', () => {
    expect(getCurveRetention(avante.model, 3)).toBe(PRICE_MODEL.baseRetention[3]);
    expect(getCurveRetention(bmw5.model, 3)).toBe(PRICE_MODEL.importRetention[3]);
  });

  it('수입차는 처음 몇 해에 더 많이 떨어진다', () => {
    for (const age of [1, 3, 5]) {
      expect(getCurveRetention(bmw5.model, age)).toBeLessThan(getCurveRetention(avante.model, age));
    }
  });

  it('차령 사이 값은 선형으로 잇고, 표를 넘으면 해마다 10%씩 더 내린다', () => {
    const table = PRICE_MODEL.baseRetention;
    expect(getCurveRetention(avante.model, 3.5)).toBeCloseTo((table[3] + table[4]) / 2, 10);
    expect(getCurveRetention(avante.model, 22)).toBeCloseTo(table[20] * 0.9 * 0.9, 10);
  });

  it('감가 지수는 차급 · 차체 · 연료 · 차종 보정을 곱한 값이다', () => {
    const { model, generation, variant } = avante;
    const resale = generation.resale ?? model.resale ?? 1;
    expect(getDepreciationExponent(model, generation, variant)).toBeCloseTo(
      PRICE_MODEL.segmentFactor.compact * PRICE_MODEL.bodyFactor.sedan * PRICE_MODEL.fuelFactor.gasoline * resale,
      10,
    );
  });

  it('전기차는 국산·수입에 따라 다른 감가 지수와 보조금 보정을 쓴다', () => {
    const ioniq5 = car({ modelId: 'ioniq5', generationId: 'ne', variantId: 'lr', year: 2022 });
    const ix3 = car({ modelId: 'bmw-ix3', generationId: 'g08', variantId: 'ev', year: 2022 });
    for (const [target, origin] of [
      [ioniq5, 'domestic'],
      [ix3, 'import'],
    ] as const) {
      const { model, generation, variant } = target;
      const resale = generation.resale ?? model.resale ?? 1;
      const exponent = getDepreciationExponent(model, generation, variant);
      expect(exponent).toBeCloseTo(
        PRICE_MODEL.segmentFactor[model.segment] *
          PRICE_MODEL.bodyFactor[model.body] *
          PRICE_MODEL.evFactor[origin] *
          resale,
        10,
      );
      const result = estimatePrice(target, NOW);
      expect(result.factors.age).toBeCloseTo(
        Math.pow(getCurveRetention(model, result.ageYears), exponent) * PRICE_MODEL.evSubsidyPriceFactor[origin],
        10,
      );
    }
  });

  it('엔진별 보정값이 있으면 세대·차종 값보다 먼저 쓴다', () => {
    const gasoline = car({ modelId: 'g80', generationId: 'rg3', variantId: 'g25t', year: 2022 });
    const electric = car({ modelId: 'g80', generationId: 'rg3', variantId: 'ev', year: 2022 });
    expect(electric.variant.resale).toBeDefined();
    expect(gasoline.variant.resale).toBeUndefined();
    const base = PRICE_MODEL.segmentFactor[electric.model.segment] * PRICE_MODEL.bodyFactor[electric.model.body];
    expect(getDepreciationExponent(electric.model, electric.generation, electric.variant)).toBeCloseTo(
      base * PRICE_MODEL.evFactor.domestic * (electric.variant.resale ?? 1),
      10,
    );
    expect(getDepreciationExponent(gasoline.model, gasoline.generation, gasoline.variant)).toBeCloseTo(
      base * PRICE_MODEL.fuelFactor.gasoline * (gasoline.generation.resale ?? 1),
      10,
    );
  });

  it('같은 연식이면 새 세대가 앞 세대보다 신차가 대비 크게 낮지 않다', () => {
    // 세대별 보정값을 따로 주다 보면 세대가 바뀌는 해에 값이 거꾸로 갈 수 있어 지켜본다
    const reversed: string[] = [];
    for (const model of MODELS) {
      for (let i = 1; i < model.generations.length; i += 1) {
        const previous = model.generations[i - 1];
        const next = model.generations[i];
        const year = next.years[0];
        if (previous.years[1] !== year) continue;
        for (const nextVariant of next.variants) {
          const previousVariant = previous.variants.find((variant) => variant.fuel === nextVariant.fuel);
          if (!previousVariant) continue;
          const inYear = (range?: [number, number | null]) => !range || (range[0] <= year && (range[1] ?? year) >= year);
          if (!inYear(previousVariant.years) || !inYear(nextVariant.years)) continue;
          const rate = (generationId: string, variantId: string) =>
            estimatePrice(car({ modelId: model.id, generationId, variantId, year }), NOW).retentionRate;
          const before = rate(previous.id, previousVariant.id);
          const after = rate(next.id, nextVariant.id);
          if (after < before * 0.9) {
            reversed.push(`${model.name} ${year}: ${previous.name} ${before.toFixed(3)} → ${next.name} ${after.toFixed(3)}`);
          }
          break;
        }
      }
    }
    expect(reversed).toEqual([]);
  });
});

describe('시세 전망', () => {
  it('현재를 포함해 요청한 연수만큼 돌려주고 해마다 떨어진다', () => {
    const points = projectPrices(car(AVANTE_2021), NOW, 5, 15_000);
    expect(points).toHaveLength(6);
    expect(points[0].yearsAhead).toBe(0);
    expect(points[0].calendarYear).toBe(2026);
    expect(points[5].calendarYear).toBe(2031);
    expect(points[0].estimateManwon).toBe(estimatePrice(car(AVANTE_2021), NOW).estimateManwon);
    for (let i = 1; i < points.length; i += 1) {
      expect(points[i].estimateManwon).toBeLessThan(points[i - 1].estimateManwon);
    }
  });

  it('1년 예상 감가는 양수이고 현재 시세보다 작다', () => {
    const target = car(AVANTE_2021);
    const depreciation = estimateAnnualDepreciationWon(target, NOW, 15_000);
    expect(depreciation).toBeGreaterThan(0);
    expect(depreciation).toBeLessThan(estimatePrice(target, NOW).estimateManwon * 10_000);
  });

  it('많이 탈수록 감가가 크다', () => {
    const target = car(AVANTE_2021);
    expect(estimateAnnualDepreciationWon(target, NOW, 30_000)).toBeGreaterThan(
      estimateAnnualDepreciationWon(target, NOW, 5_000),
    );
  });
});

describe('가격 반올림', () => {
  it('500만원 이상은 10만원, 미만은 5만원 단위', () => {
    expect(roundPriceManwon(1234)).toBe(1230);
    expect(roundPriceManwon(1236)).toBe(1240);
    expect(roundPriceManwon(432)).toBe(430);
    expect(roundPriceManwon(433)).toBe(435);
  });
});
