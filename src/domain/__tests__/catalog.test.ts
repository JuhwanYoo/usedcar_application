import {
  CATALOG_LATEST_YEAR,
  formatCarName,
  formatGenerationYears,
  getGenerationYears,
  getMaker,
  getVariantsForYear,
  getVariantYearRange,
  MAKERS,
  MODELS,
  resolveCar,
} from '@/data/catalog';
import { getGenerationPhoto, getLookChangeYears } from '@/data/photos';

describe('차량 카탈로그 무결성', () => {
  it('차종 id 가 중복되지 않는다', () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('모든 제조사에 차종이 하나 이상 있다', () => {
    for (const maker of MAKERS) {
      expect(MODELS.some((m) => m.maker === maker.id)).toBe(true);
    }
  });

  it('모든 차종의 제조사가 등록되어 있다', () => {
    for (const model of MODELS) {
      expect(() => getMaker(model.maker)).not.toThrow();
    }
  });

  describe.each(MODELS.map((m) => [m.id, m] as const))('%s', (_id, model) => {
    it('세대 id 가 중복되지 않고 연식 범위가 올바르다', () => {
      const ids = model.generations.map((g) => g.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(model.generations.length).toBeGreaterThan(0);
      for (const generation of model.generations) {
        const [from, to] = generation.years;
        expect(from).toBeGreaterThanOrEqual(2005);
        expect(from).toBeLessThanOrEqual(CATALOG_LATEST_YEAR);
        if (to !== null) {
          expect(to).toBeGreaterThanOrEqual(from);
          expect(to).toBeLessThanOrEqual(CATALOG_LATEST_YEAR);
        }
      }
    });

    it('세대가 오래된 순으로 정렬되어 있다', () => {
      const starts = model.generations.map((g) => g.years[0]);
      expect([...starts].sort((a, b) => a - b)).toEqual(starts);
    });

    it('엔진 구성 값이 상식 범위 안에 있다', () => {
      for (const generation of model.generations) {
        const ids = generation.variants.map((v) => v.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(generation.variants.length).toBeGreaterThan(0);

        for (const variant of generation.variants) {
          const [min, max] = variant.priceManwon;
          expect(min).toBeGreaterThan(500);
          expect(max).toBeGreaterThanOrEqual(min);
          expect(max).toBeLessThan(30_000);

          if (variant.fuel === 'ev') {
            expect(variant.cc).toBe(0);
            // 전비 km/kWh (대형 고성능 전기차는 3 안팎까지 내려간다)
            expect(variant.efficiency).toBeGreaterThan(2.5);
            expect(variant.efficiency).toBeLessThan(8);
          } else {
            // 가장 큰 엔진은 6.2L V8(6,162cc)
            expect(variant.cc).toBeGreaterThan(600);
            expect(variant.cc).toBeLessThan(7000);
            // 연비 km/L
            expect(variant.efficiency).toBeGreaterThan(5);
            expect(variant.efficiency).toBeLessThan(25);
          }

          // 구성의 판매 연식이 세대 범위 안에서 최소 1년은 있어야 한다
          const [from, to] = getVariantYearRange(generation, variant);
          expect(to).toBeGreaterThanOrEqual(from);
        }
      }
    });

    it('세대의 모든 연식에 고를 수 있는 구성이 하나 이상 있다', () => {
      for (const generation of model.generations) {
        for (const year of getGenerationYears(generation)) {
          expect(getVariantsForYear(generation, year).length).toBeGreaterThan(0);
        }
      }
    });
  });
});

describe('카탈로그 조회', () => {
  it('연식 목록은 최신순이고 현재 판매 중이면 최신 연식까지 나온다', () => {
    const sonata = MODELS.find((m) => m.id === 'sonata');
    const current = sonata?.generations.find((g) => g.id === 'dn8-fl');
    expect(current).toBeDefined();
    if (!current) return;
    const years = getGenerationYears(current);
    expect(years[0]).toBe(CATALOG_LATEST_YEAR);
    expect(years[years.length - 1]).toBe(2023);
    expect(formatGenerationYears(current)).toBe('2023년~현재');
  });

  it('판매가 끝난 세대는 끝 연식까지만 나온다', () => {
    const avante = MODELS.find((m) => m.id === 'avante');
    const ended = avante?.generations.find((g) => g.id === 'cn7');
    expect(ended).toBeDefined();
    if (!ended) return;
    expect(getGenerationYears(ended)).toEqual([2023, 2022, 2021, 2020]);
    expect(formatGenerationYears(ended)).toBe('2020~2023년');
  });

  it('BMW X7 을 세대·연식·구성까지 고를 수 있다', () => {
    const x7 = MODELS.find((m) => m.id === 'bmw-x7');
    expect(x7).toBeDefined();
    if (!x7) return;
    expect(x7.name).toBe('X7');
    // 부분변경(LCI)도 같은 세대라서 세대는 하나이고, 연식 하나로 2019년식부터 지금까지 고른다
    expect(x7.generations.map((g) => g.id)).toEqual(['g07']);

    const [g07] = x7.generations;
    expect(getGenerationYears(g07)).toEqual([2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019]);
    // 출시 첫해(2019)에는 디젤 두 가지만 있었다
    expect(getVariantsForYear(g07, 2019).map((v) => v.id)).toEqual(['30d', 'm50d']);
    expect(getVariantsForYear(g07, 2022).map((v) => v.id)).toEqual(['40d', '40i', 'm50i']);
    // 2023년식부터는 부분변경 모델의 구성과 가격
    expect(getVariantsForYear(g07, 2023).map((v) => v.id)).toEqual(['40i-lci', '40d-lci', 'm60i']);
    expect(getVariantsForYear(g07, 2024).map((v) => v.label)).toEqual(['xDrive40i', 'xDrive40d', 'M60i xDrive']);

    const car = resolveCar({
      modelId: 'bmw-x7',
      generationId: 'g07',
      variantId: '40i-lci',
      year: 2024,
      grade: 'mid',
      mileageKm: 30_000,
      accident: 'none',
    });
    expect(car).not.toBeNull();
    if (!car) return;
    expect(formatCarName(car)).toBe('BMW X7 (G07)');
    expect(car.variant.cc).toBe(2998);
    expect(car.variant.priceManwon[0]).toBe(14580);
  });

  it('같은 세대의 부분변경 모델은 세대를 나누지 않아서, 연식을 바꾸면 사진이 바뀐다', () => {
    // 세대 카드가 따로 있으면 연식 칸에서 부분변경 전후를 오갈 수 없다
    const cases = [
      ['bmw-x7', 'g07', 2023],
      ['porsche-911', '991', 2016],
      ['jeep-wrangler', 'jl', 2024],
    ] as const;
    for (const [modelId, generationId, changeYear] of cases) {
      const generation = MODELS.find((m) => m.id === modelId)?.generations.find((g) => g.id === generationId);
      expect([modelId, generation !== undefined]).toEqual([modelId, true]);
      if (!generation) continue;
      const years = getGenerationYears(generation);
      expect([modelId, years.includes(changeYear - 1), years.includes(changeYear)]).toEqual([modelId, true, true]);
      expect([modelId, getLookChangeYears(modelId, generationId)]).toEqual([modelId, [changeYear]]);
      const before = getGenerationPhoto(modelId, generationId, changeYear - 1);
      const after = getGenerationPhoto(modelId, generationId, changeYear);
      expect([modelId, before !== null && after !== null && before.sourceUrl !== after.sourceUrl]).toEqual([
        modelId,
        true,
      ]);
      // 부분변경 전후로 구성의 가격이 다르므로, 같은 이름의 구성이 한 연식에 두 번 나오면 안 된다
      for (const year of years) {
        const labels = getVariantsForYear(generation, year).map((v) => v.label);
        expect([modelId, year, new Set(labels).size]).toEqual([modelId, year, labels.length]);
      }
    }
  });

  it('픽업트럭은 모두 화물차로 분류되어 있다', () => {
    const pickups = MODELS.filter((m) => m.body === 'pickup');
    expect(pickups.length).toBeGreaterThan(5);
    for (const model of pickups) {
      expect(model.taxClass).toBe('cargo');
    }
    // 반대로 화물차 분류는 픽업에만 쓴다
    for (const model of MODELS.filter((m) => m.taxClass === 'cargo')) {
      expect(model.body).toBe('pickup');
    }
  });

  it('검색용 다른 이름이 비어 있지 않다', () => {
    for (const maker of MAKERS) {
      for (const keyword of maker.keywords ?? []) expect(keyword.trim().length).toBeGreaterThan(0);
    }
    for (const model of MODELS) {
      for (const keyword of model.keywords ?? []) expect(keyword.trim().length).toBeGreaterThan(0);
    }
  });

  it('연식에 맞지 않는 구성은 걸러진다', () => {
    const sonata = MODELS.find((m) => m.id === 'sonata');
    const lf = sonata?.generations.find((g) => g.id === 'lf');
    expect(lf).toBeDefined();
    if (!lf) return;
    // LF 쏘나타 디젤·하이브리드는 2015년부터
    expect(getVariantsForYear(lf, 2014).map((v) => v.id)).toEqual(['g20', 'l20']);
    expect(getVariantsForYear(lf, 2016).map((v) => v.id)).toContain('d17');
  });

  it('선택값을 차량 정보로 풀어낸다', () => {
    const car = resolveCar({
      modelId: 'avante',
      generationId: 'cn7',
      variantId: 'g16',
      year: 2021,
      grade: 'mid',
      mileageKm: 60_000,
      accident: 'none',
    });
    expect(car).not.toBeNull();
    if (!car) return;
    expect(formatCarName(car)).toBe('현대 아반떼 CN7');
    expect(car.variant.cc).toBe(1598);
  });

  it('카탈로그에 없는 선택값은 null', () => {
    expect(
      resolveCar({
        modelId: 'no-such-model',
        generationId: 'x',
        variantId: 'y',
        year: 2020,
        grade: 'mid',
        mileageKm: 0,
        accident: 'none',
      }),
    ).toBeNull();
  });

  it('세대 이름이 제조사 이름으로 시작하면 제조사를 한 번만 쓴다', () => {
    const car = resolveCar({
      modelId: 'g80',
      generationId: 'dh',
      variantId: 'g33',
      year: 2015,
      grade: 'mid',
      mileageKm: 150_000,
      accident: 'none',
    });
    expect(car).not.toBeNull();
    if (!car) return;
    expect(formatCarName(car)).toBe('제네시스 (DH)');
  });
});
