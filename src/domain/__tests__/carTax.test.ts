import { calcCarTax, getAgeReductionRate, getWonPerCc } from '../carTax';

describe('자동차세', () => {
  describe('cc당 세액 구간', () => {
    it.each([
      [998, 80],
      [1000, 80],
      [1001, 140],
      [1598, 140],
      [1600, 140],
      [1601, 200],
      [3470, 200],
    ])('%icc → %i원', (cc, expected) => {
      expect(getWonPerCc(cc)).toBe(expected);
    });
  });

  describe('신차(차령 1~2년) 연세액 — 널리 알려진 실제 고지액과 일치', () => {
    it.each([
      // [배기량, 연간 납부액]
      [998, 103_780], // 모닝·레이·캐스퍼
      [1598, 290_820], // 아반떼 1.6
      [1999, 519_740], // 쏘나타 2.0
      [2497, 649_220], // 그랜저 2.5
      [3470, 902_200], // 3.5
    ])('%icc → %i원', (cc, expected) => {
      const result = calcCarTax({ cc, fuel: 'gasoline', modelYear: 2026, taxYear: 2026 });
      expect(result.totalWon).toBe(expected);
      expect(result.reductionRates).toEqual([0, 0]);
    });
  });

  it('지방교육세는 자동차세의 30%', () => {
    const result = calcCarTax({ cc: 1999, fuel: 'gasoline', modelYear: 2026, taxYear: 2026 });
    expect(result.carTaxWon).toBe(399_800);
    expect(result.educationTaxWon).toBe(119_940);
  });

  describe('차령 경감', () => {
    it.each([
      [1, 0],
      [2, 0],
      [3, 0.05],
      [7, 0.25],
      [10, 0.4],
      [12, 0.5],
      [20, 0.5],
    ])('차령 %i년 → 경감률 %f', (age, expected) => {
      expect(getAgeReductionRate(age)).toBeCloseTo(expected, 10);
    });

    it('차령 7년 2,497cc 는 25% 경감된다', () => {
      const result = calcCarTax({ cc: 2497, fuel: 'gasoline', modelYear: 2020, taxYear: 2026 });
      expect(result.vehicleAge).toBe(7);
      // 기분 본세 249,700 × 0.75 = 187,275 → 10원 미만 절사 187,270, 교육세 56,180
      expect(result.carTaxWon).toBe(187_270 * 2);
      expect(result.educationTaxWon).toBe(56_180 * 2);
    });

    it('차령 12년 이상은 50%에서 멈춘다', () => {
      const twelve = calcCarTax({ cc: 1999, fuel: 'gasoline', modelYear: 2015, taxYear: 2026 });
      const twenty = calcCarTax({ cc: 1999, fuel: 'gasoline', modelYear: 2007, taxYear: 2026 });
      expect(twelve.totalWon).toBe(259_860);
      expect(twenty.totalWon).toBe(twelve.totalWon);
    });

    it('하반기 등록 차량은 1기분 차령이 1년 적다', () => {
      const firstHalf = calcCarTax({ cc: 1999, fuel: 'gasoline', modelYear: 2024, taxYear: 2026 });
      const secondHalf = calcCarTax({
        cc: 1999,
        fuel: 'gasoline',
        modelYear: 2024,
        taxYear: 2026,
        registeredInSecondHalf: true,
      });
      expect(firstHalf.reductionRates).toEqual([0.05, 0.05]);
      expect(secondHalf.reductionRates).toEqual([0, 0.05]);
      expect(secondHalf.totalWon).toBeGreaterThan(firstHalf.totalWon);
    });

    it('해가 지날수록 세금이 줄거나 같다', () => {
      let previous = Number.POSITIVE_INFINITY;
      for (let taxYear = 2020; taxYear <= 2040; taxYear += 1) {
        const { totalWon } = calcCarTax({ cc: 1598, fuel: 'gasoline', modelYear: 2020, taxYear });
        expect(totalWon).toBeLessThanOrEqual(previous);
        previous = totalWon;
      }
    });
  });

  describe('전기차', () => {
    it('배기량·차령과 무관하게 13만원', () => {
      const fresh = calcCarTax({ cc: 0, fuel: 'ev', modelYear: 2026, taxYear: 2026 });
      const old = calcCarTax({ cc: 0, fuel: 'ev', modelYear: 2016, taxYear: 2026 });
      expect(fresh.totalWon).toBe(130_000);
      expect(old.totalWon).toBe(130_000);
      expect(fresh.isFlat).toBe(true);
    });
  });

  describe('1월 연납 공제', () => {
    it('공제율 5%, 실질 약 4.58% (평년)', () => {
      const result = calcCarTax({ cc: 1999, fuel: 'gasoline', modelYear: 2027, taxYear: 2027 });
      // 399,800 × 334/365 × 5% = 18,292 → 18,290, 교육세분 5,480
      expect(result.prepayDiscountWon).toBe(23_770);
      expect(result.totalWithPrepayWon).toBe(519_740 - 23_770);
      expect(result.prepayDiscountWon / result.totalWon).toBeCloseTo(0.0457, 3);
    });

    it('윤년에는 335/366 로 계산한다', () => {
      const result = calcCarTax({ cc: 1999, fuel: 'gasoline', modelYear: 2028, taxYear: 2028 });
      // 399,800 × 335/366 × 5% = 18,296.8 → 18,290
      expect(result.prepayDiscountWon).toBe(18_290 + 5_480);
    });
  });
});
