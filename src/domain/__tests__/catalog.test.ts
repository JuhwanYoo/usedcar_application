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
            // 전비 km/kWh
            expect(variant.efficiency).toBeGreaterThan(3);
            expect(variant.efficiency).toBeLessThan(8);
          } else {
            expect(variant.cc).toBeGreaterThan(600);
            expect(variant.cc).toBeLessThan(6000);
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
    const avante = MODELS.find((m) => m.id === 'avante');
    const current = avante?.generations.find((g) => g.id === 'cn7-fl');
    expect(current).toBeDefined();
    if (!current) return;
    const years = getGenerationYears(current);
    expect(years[0]).toBe(CATALOG_LATEST_YEAR);
    expect(years[years.length - 1]).toBe(2023);
    expect(formatGenerationYears(current)).toBe('2023년~현재');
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
