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
    expect(x7.generations.map((g) => g.id)).toEqual(['g07', 'g07-lci']);

    const [first, lci] = x7.generations;
    // 출시 첫해(2019)에는 디젤 두 가지만 있었다
    expect(getVariantsForYear(first, 2019).map((v) => v.id)).toEqual(['30d', 'm50d']);
    expect(getVariantsForYear(lci, 2024).map((v) => v.id)).toEqual(['40i', '40d', 'm60i']);

    const car = resolveCar({
      modelId: 'bmw-x7',
      generationId: 'g07-lci',
      variantId: '40i',
      year: 2024,
      grade: 'mid',
      mileageKm: 30_000,
      accident: 'none',
    });
    expect(car).not.toBeNull();
    if (!car) return;
    expect(formatCarName(car)).toBe('BMW X7 (G07 LCI)');
    expect(car.variant.cc).toBe(2998);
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
