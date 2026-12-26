import { resolveCar } from '@/data/catalog';
import { DEFAULT_FUEL_PRICES } from '@/data/rules';

import { calcAcquisition } from '../acquisition';
import { estimateInsurance, getAgeFactor, getMileageDiscountRate } from '../insurance';
import { getDefaultMileageKm } from '../price';
import { calcFuelCost, estimateMaintenanceWon, getMaintenanceAgeFactor } from '../running';
import { calcOwnershipCost, calcTco } from '../tco';
import type { CarSelection, DriverProfile, ResolvedCar } from '../types';

const NOW = new Date(2026, 11, 26);

const PROFILE: DriverProfile = {
  age: 40,
  experience: 'y3plus',
  scope: 'self',
  recentAccidents: 'zero',
  ownDamage: true,
  annualKm: 15_000,
};

function car(partial: Pick<CarSelection, 'modelId' | 'generationId' | 'variantId' | 'year'>): ResolvedCar {
  const resolved = resolveCar({
    grade: 'mid',
    mileageKm: getDefaultMileageKm(partial.year, NOW),
    accident: 'none',
    ...partial,
  });
  if (!resolved) throw new Error('카탈로그에 없는 차량');
  return resolved;
}

const AVANTE = car({ modelId: 'avante', generationId: 'cn7', variantId: 'g16', year: 2021 });
const IONIQ5 = car({ modelId: 'ioniq5', generationId: 'ne', variantId: 'lr', year: 2022 });

function insure(profile: Partial<DriverProfile>, valueManwon = 2000) {
  return estimateInsurance({
    profile: { ...PROFILE, ...profile },
    segment: 'compact',
    origin: 'domestic',
    fuel: 'gasoline',
    vehicleValueManwon: valueManwon,
  });
}

describe('보험료 추정', () => {
  it('연령 계수: 20대 초반이 가장 높고 30대 중반~50대가 가장 낮다', () => {
    expect(getAgeFactor(20)).toBeGreaterThan(getAgeFactor(22));
    expect(getAgeFactor(22)).toBeGreaterThan(getAgeFactor(25));
    expect(getAgeFactor(25)).toBeGreaterThan(getAgeFactor(27));
    expect(getAgeFactor(27)).toBeGreaterThan(getAgeFactor(32));
    expect(getAgeFactor(32)).toBeGreaterThan(getAgeFactor(40));
    expect(getAgeFactor(72)).toBeGreaterThan(getAgeFactor(50));
  });

  it('나이가 어릴수록 보험료가 높다', () => {
    const at22 = insure({ age: 22 }).totalWon;
    const at27 = insure({ age: 27 }).totalWon;
    const at40 = insure({ age: 40 }).totalWon;
    expect(at22).toBeGreaterThan(at27);
    expect(at27).toBeGreaterThan(at40);
  });

  it('가입경력이 짧을수록 높다', () => {
    const none = insure({ experience: 'none' }).totalWon;
    const y1 = insure({ experience: 'y1' }).totalWon;
    const y3 = insure({ experience: 'y3plus' }).totalWon;
    expect(none).toBeGreaterThan(y1);
    expect(y1).toBeGreaterThan(y3);
  });

  it('운전자 범위가 넓을수록, 사고가 많을수록 높다', () => {
    expect(insure({ scope: 'anyone' }).totalWon).toBeGreaterThan(insure({ scope: 'family' }).totalWon);
    expect(insure({ scope: 'family' }).totalWon).toBeGreaterThan(insure({ scope: 'couple' }).totalWon);
    expect(insure({ scope: 'couple' }).totalWon).toBeGreaterThan(insure({ scope: 'self' }).totalWon);
    expect(insure({ recentAccidents: 'twoPlus' }).totalWon).toBeGreaterThan(
      insure({ recentAccidents: 'one' }).totalWon,
    );
  });

  it('자차를 빼면 싸지고 자차 보험료는 0', () => {
    const withOwn = insure({ ownDamage: true });
    const without = insure({ ownDamage: false });
    expect(without.totalWon).toBeLessThan(withOwn.totalWon);
    expect(without.ownDamageBaseWon).toBe(0);
  });

  it('차량가액이 높을수록 자차 보험료가 높다', () => {
    expect(insure({}, 5000).ownDamageBaseWon).toBeGreaterThan(insure({}, 2000).ownDamageBaseWon);
    expect(insure({}, 2000).ownDamageBaseWon).toBeGreaterThan(insure({}, 500).ownDamageBaseWon);
  });

  it('자차 보험료는 가액 구간별 요율을 누진 적용한다', () => {
    // 1,000만 × 1.8% + 1,000만 × 1.3% = 31만원
    expect(insure({}, 2000).ownDamageBaseWon).toBe(310_000);
  });

  it('같은 가액이면 수입차·전기차 자차 보험료가 더 높다', () => {
    const base = { profile: PROFILE, segment: 'midsize' as const, vehicleValueManwon: 3000 };
    const domestic = estimateInsurance({ ...base, origin: 'domestic', fuel: 'gasoline' });
    const imported = estimateInsurance({ ...base, origin: 'import', fuel: 'gasoline' });
    const electric = estimateInsurance({ ...base, origin: 'domestic', fuel: 'ev' });
    expect(imported.totalWon).toBeGreaterThan(domestic.totalWon);
    expect(electric.totalWon).toBeGreaterThan(domestic.totalWon);
  });

  it('주행거리가 짧으면 마일리지 특약 할인을 받는다', () => {
    expect(getMileageDiscountRate(3000)).toBe(0.3);
    expect(getMileageDiscountRate(10_000)).toBe(0.15);
    expect(getMileageDiscountRate(15_000)).toBe(0.03);
    expect(getMileageDiscountRate(20_000)).toBe(0);
    expect(insure({ annualKm: 5000 }).totalWon).toBeLessThan(insure({ annualKm: 20_000 }).totalWon);
  });

  it('추정 범위는 하한 < 추정 < 상한', () => {
    const result = insure({});
    expect(result.lowWon).toBeLessThan(result.totalWon);
    expect(result.highWon).toBeGreaterThan(result.totalWon);
  });

  it('보험료 수준 점검 — 통상적인 범위 안인지', () => {
    // 40세·경력 3년 이상·2,000만원 준중형: 60~90만원대
    const typical = insure({ annualKm: 20_000 }).totalWon;
    expect(typical).toBeGreaterThan(550_000);
    expect(typical).toBeLessThan(900_000);
    // 22세·첫 가입: 150~300만원대
    const young = insure({ age: 22, experience: 'none', annualKm: 20_000 }).totalWon;
    expect(young).toBeGreaterThan(1_500_000);
    expect(young).toBeLessThan(3_000_000);
  });
});

describe('연료비', () => {
  it('연간 주행거리 ÷ 연비 × 단가', () => {
    const result = calcFuelCost({
      fuel: 'gasoline',
      efficiency: 15,
      annualKm: 15_000,
      prices: DEFAULT_FUEL_PRICES,
    });
    expect(result.annualUsage).toBeCloseTo(1000, 5);
    expect(result.annualWon).toBe(1_834_000);
    expect(result.wonPerKm).toBeCloseTo(1834 / 15, 5);
  });

  it('하이브리드는 휘발유, 전기차는 전기 단가를 쓴다', () => {
    const prices = { gasoline: 1000, diesel: 2000, lpg: 3000, electricity: 400 };
    expect(calcFuelCost({ fuel: 'hybrid', efficiency: 20, annualKm: 20_000, prices }).unitPrice).toBe(1000);
    expect(calcFuelCost({ fuel: 'diesel', efficiency: 20, annualKm: 20_000, prices }).unitPrice).toBe(2000);
    expect(calcFuelCost({ fuel: 'lpg', efficiency: 10, annualKm: 20_000, prices }).unitPrice).toBe(3000);
    const ev = calcFuelCost({ fuel: 'ev', efficiency: 5, annualKm: 20_000, prices });
    expect(ev.unitPrice).toBe(400);
    expect(ev.annualWon).toBe(1_600_000);
  });

  it('연비가 0 이하면 0원', () => {
    expect(
      calcFuelCost({ fuel: 'gasoline', efficiency: 0, annualKm: 10_000, prices: DEFAULT_FUEL_PRICES })
        .annualWon,
    ).toBe(0);
  });
});

describe('정비·소모품비', () => {
  const base = { segment: 'midsize' as const, origin: 'domestic' as const, fuel: 'gasoline' as const, ageYears: 5, annualKm: 15_000 };

  it('기준 조건(국산 중형 가솔린, 차령 5년, 연 15,000km)은 50만원', () => {
    expect(estimateMaintenanceWon(base)).toBe(500_000);
  });

  it('차령이 높을수록, 수입차일수록, 많이 탈수록 높다', () => {
    expect(getMaintenanceAgeFactor(1)).toBeLessThan(getMaintenanceAgeFactor(5));
    expect(getMaintenanceAgeFactor(5)).toBeLessThan(getMaintenanceAgeFactor(8));
    expect(getMaintenanceAgeFactor(8)).toBeLessThan(getMaintenanceAgeFactor(14));
    expect(estimateMaintenanceWon({ ...base, origin: 'import' })).toBe(1_000_000);
    expect(estimateMaintenanceWon({ ...base, annualKm: 30_000 })).toBeGreaterThan(estimateMaintenanceWon(base));
  });

  it('전기차는 내연기관보다 낮다', () => {
    expect(estimateMaintenanceWon({ ...base, fuel: 'ev' })).toBeLessThan(estimateMaintenanceWon(base));
  });
});

describe('취득세', () => {
  it('일반 승용차는 7%', () => {
    const result = calcAcquisition({ priceManwon: 2000, segment: 'midsize', fuel: 'gasoline', purchaseYear: 2026 });
    expect(result.taxWon).toBe(1_400_000);
    expect(result.reliefWon).toBe(0);
    expect(result.reliefReason).toBeNull();
    expect(result.totalWon).toBe(result.taxWon + result.extraWon);
  });

  it('경차는 4%이고 75만원까지 감면된다', () => {
    const cheap = calcAcquisition({ priceManwon: 1000, segment: 'light', fuel: 'gasoline', purchaseYear: 2026 });
    expect(cheap.taxBeforeReliefWon).toBe(400_000);
    expect(cheap.taxWon).toBe(0);
    expect(cheap.reliefReason).toBe('lightCar');

    const pricey = calcAcquisition({ priceManwon: 2000, segment: 'light', fuel: 'gasoline', purchaseYear: 2026 });
    expect(pricey.taxBeforeReliefWon).toBe(800_000);
    expect(pricey.taxWon).toBe(50_000);
  });

  it('경차 감면은 2027년까지만 적용한다', () => {
    const after = calcAcquisition({ priceManwon: 1000, segment: 'light', fuel: 'gasoline', purchaseYear: 2028 });
    expect(after.taxWon).toBe(400_000);
  });

  it('전기차 감면 한도는 연도별로 줄어든다', () => {
    const tax = (purchaseYear: number) =>
      calcAcquisition({ priceManwon: 4000, segment: 'midsize', fuel: 'ev', purchaseYear }).taxWon;
    expect(tax(2026)).toBe(2_800_000 - 1_400_000);
    expect(tax(2027)).toBe(2_800_000 - 900_000);
    expect(tax(2028)).toBe(2_800_000 - 700_000);
    expect(tax(2031)).toBe(2_800_000);
  });

  it('경형 전기차는 감면 한도가 큰 쪽 하나만 적용한다', () => {
    const result = calcAcquisition({ priceManwon: 2500, segment: 'light', fuel: 'ev', purchaseYear: 2026 });
    expect(result.taxBeforeReliefWon).toBe(1_000_000);
    expect(result.reliefWon).toBe(1_000_000);
    expect(result.reliefReason).toBe('ev');
    expect(result.taxWon).toBe(0);
  });

  it('픽업트럭(화물차)은 5%', () => {
    const result = calcAcquisition({
      priceManwon: 3000,
      segment: 'midsize',
      fuel: 'diesel',
      taxClass: 'cargo',
      purchaseYear: 2026,
    });
    expect(result.rate).toBe(0.05);
    expect(result.taxWon).toBe(1_500_000);
    expect(result.reliefReason).toBeNull();
  });

  it('전기 픽업은 5%에서 전기차 감면을 받는다', () => {
    const result = calcAcquisition({
      priceManwon: 4500,
      segment: 'midsize',
      fuel: 'ev',
      taxClass: 'cargo',
      purchaseYear: 2026,
    });
    expect(result.taxBeforeReliefWon).toBe(2_250_000);
    expect(result.reliefReason).toBe('ev');
    expect(result.taxWon).toBe(2_250_000 - 1_400_000);
  });

  it('취득가액 50만원 이하는 면세', () => {
    expect(calcAcquisition({ priceManwon: 50, segment: 'midsize', fuel: 'gasoline', purchaseYear: 2026 }).taxWon).toBe(0);
    expect(calcAcquisition({ priceManwon: 51, segment: 'midsize', fuel: 'gasoline', purchaseYear: 2026 }).taxWon).toBe(35_700);
  });
});

describe('유지비 합계', () => {
  it('연간 유지비 = 보험료 + 자동차세 + 연료비 + 정비비', () => {
    const cost = calcOwnershipCost(AVANTE, PROFILE, DEFAULT_FUEL_PRICES, NOW);
    expect(cost.annualWon).toBe(
      cost.insurance.totalWon + cost.carTax.totalWon + cost.fuel.annualWon + cost.maintenanceWon,
    );
    expect(cost.monthlyWon).toBeCloseTo(cost.annualWon / 12, -3);
    expect(cost.depreciationWon).toBeGreaterThan(0);
  });

  it('2021년식 1.6 가솔린의 2026년 자동차세는 차령 6년(20% 경감) 기준', () => {
    const cost = calcOwnershipCost(AVANTE, PROFILE, DEFAULT_FUEL_PRICES, NOW);
    expect(cost.carTax.vehicleAge).toBe(6);
    // 기분 본세 111,860 × 0.8 = 89,488 → 89,480, 교육세 26,840
    expect(cost.carTax.totalWon).toBe((89_480 + 26_840) * 2);
  });

  it('전기차는 자동차세 13만원이고 취득세 감면을 받는다', () => {
    const cost = calcOwnershipCost(IONIQ5, PROFILE, DEFAULT_FUEL_PRICES, NOW);
    expect(cost.carTax.totalWon).toBe(130_000);
    expect(cost.acquisition.reliefReason).toBe('ev');
    expect(cost.fuel.unitPrice).toBe(DEFAULT_FUEL_PRICES.electricity);
  });

  it('픽업트럭은 화물차 기준으로 자동차세 28,500원, 취득세 5%', () => {
    const pickup = car({ modelId: 'rexton-sports', generationId: 'q250', variantId: 'd22', year: 2022 });
    const cost = calcOwnershipCost(pickup, PROFILE, DEFAULT_FUEL_PRICES, NOW);
    expect(cost.carTax.totalWon).toBe(28_500);
    expect(cost.carTax.basis).toBe('cargo');
    expect(cost.acquisition.rate).toBe(0.05);

    // 같은 2.2 디젤 엔진의 렉스턴(승용 SUV)은 배기량 기준으로 낸다
    const suv = car({ modelId: 'rexton', generationId: 'y450', variantId: 'd22', year: 2022 });
    const suvCost = calcOwnershipCost(suv, PROFILE, DEFAULT_FUEL_PRICES, NOW);
    expect(suvCost.carTax.basis).toBe('displacement');
    expect(suvCost.carTax.totalWon).toBeGreaterThan(400_000);
    expect(suvCost.acquisition.rate).toBe(0.07);
  });

  it('BMW X7 유지비 수준 점검 — 대형 수입 SUV 는 국산 준중형의 두 배를 넘는다', () => {
    const x7 = car({ modelId: 'bmw-x7', generationId: 'g07', variantId: '40i', year: 2021 });
    const cost = calcOwnershipCost(x7, PROFILE, DEFAULT_FUEL_PRICES, NOW);
    const avante = calcOwnershipCost(AVANTE, PROFILE, DEFAULT_FUEL_PRICES, NOW);
    // 2,998cc × 200원, 차령 6년(20% 경감), 교육세 30%
    expect(cost.carTax.totalWon).toBe(623_580);
    expect(cost.annualWon).toBeGreaterThan(avante.annualWon * 2);
    // 2021년식 신차가 1억 2,480만~1억 3,190만원 → 5년 뒤 시세는 그 절반~70% 사이
    expect(cost.price.estimateManwon).toBeGreaterThan(6_000);
    expect(cost.price.estimateManwon).toBeLessThan(9_500);
  });

  it('월 유지비 수준 점검 — 준중형 가솔린 연 15,000km는 월 20~45만원대', () => {
    const cost = calcOwnershipCost(AVANTE, PROFILE, DEFAULT_FUEL_PRICES, NOW);
    expect(cost.monthlyWon).toBeGreaterThan(200_000);
    expect(cost.monthlyWon).toBeLessThan(450_000);
  });
});

describe('총소유비용', () => {
  it('총액 = 취득비용 + 유지비 + 가치 하락분', () => {
    const tco = calcTco(AVANTE, PROFILE, DEFAULT_FUEL_PRICES, NOW, 5);
    expect(tco.totalWon).toBe(tco.acquisitionWon + tco.runningWon + tco.depreciationWon);
    expect(tco.depreciationWon).toBe(tco.purchaseWon - tco.resaleWon);
    expect(tco.resaleWon).toBeGreaterThan(0);
    expect(tco.resaleWon).toBeLessThan(tco.purchaseWon);
  });

  it('오래 보유할수록 총액은 늘고 잔존가치는 줄어든다', () => {
    const three = calcTco(AVANTE, PROFILE, DEFAULT_FUEL_PRICES, NOW, 3);
    const five = calcTco(AVANTE, PROFILE, DEFAULT_FUEL_PRICES, NOW, 5);
    expect(five.totalWon).toBeGreaterThan(three.totalWon);
    expect(five.resaleWon).toBeLessThan(three.resaleWon);
  });

  it('첫 해 유지비는 1년 유지비 계산과 같다', () => {
    const oneYear = calcTco(AVANTE, PROFILE, DEFAULT_FUEL_PRICES, NOW, 1);
    const cost = calcOwnershipCost(AVANTE, PROFILE, DEFAULT_FUEL_PRICES, NOW);
    expect(oneYear.runningWon).toBe(cost.annualWon);
  });

  it('보험 경력이 쌓이면 해마다 보험료가 내려가 5년 합계가 첫 해 × 5 보다 작다', () => {
    const novice: DriverProfile = { ...PROFILE, age: 24, experience: 'none' };
    const tco = calcTco(AVANTE, novice, DEFAULT_FUEL_PRICES, NOW, 5);
    const firstYear = calcOwnershipCost(AVANTE, novice, DEFAULT_FUEL_PRICES, NOW);
    expect(tco.runningWon).toBeLessThan(firstYear.annualWon * 5);
  });
});
