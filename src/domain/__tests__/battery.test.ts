import { getGenerationYears, getModel, getVariantsForYear, MAKERS, MODELS, resolveCar } from '@/data/catalog';
import { BATTERY_WARRANTY, EV_BUYING_CHECKLIST } from '@/data/batteryWarranty';

import {
  BATTERY_WARRANTY_ENDING_YEARS,
  estimateBatteryTerms,
  estimateBatteryWarranty,
  formatBatteryTerms,
  formatBatteryWarrantyLeft,
  formatYearsLeft,
  getBatteryWarranty,
} from '../battery';
import { createDefaultSelection } from '../selection';
import type { FuelType, ResolvedCar } from '../types';

/** 2027년 1월 2일 */
const NOW = new Date(2027, 0, 2);

/** 차종·세대·연식·주행거리(필요하면 구성이나 연료까지)를 지정해 고른 차 */
function pick(
  modelId: string,
  generationId: string,
  year: number,
  mileageKm: number,
  want: { variantId?: string; fuel?: FuelType } = { fuel: 'ev' },
): ResolvedCar {
  const model = getModel(modelId);
  if (!model) throw new Error(`카탈로그에 없는 차종: ${modelId}`);
  const generation = model.generations.find((g) => g.id === generationId);
  if (!generation) throw new Error(`${modelId} 에 없는 세대: ${generationId}`);
  const variant = getVariantsForYear(generation, year).find(
    (v) => (!want.variantId || v.id === want.variantId) && (!want.fuel || v.fuel === want.fuel),
  );
  if (!variant) throw new Error(`${modelId} ${generationId} ${year}년식에 없는 구성`);
  const car = resolveCar({
    ...createDefaultSelection(model, NOW),
    generationId,
    variantId: variant.id,
    year,
    mileageKm,
  });
  if (!car) throw new Error(`고를 수 없는 차: ${modelId} ${generationId} ${year}`);
  return car;
}

function estimate(car: ResolvedCar, annualKm = 12_000, now = NOW) {
  const result = estimateBatteryWarranty(car, now, annualKm);
  if (!result) throw new Error('보증 조건을 모르는 차');
  return result;
}

describe('보증 조건 표', () => {
  it('카탈로그에 전기차가 있는 제조사는 모두 표에 있다', () => {
    const makersWithEv = new Set(
      MODELS.filter((model) => model.generations.some((g) => g.variants.some((v) => v.fuel === 'ev'))).map(
        (model) => model.maker,
      ),
    );
    expect(Object.keys(BATTERY_WARRANTY).sort()).toEqual([...makersWithEv].sort());
  });

  it('조건은 말이 되는 범위이고, 예외는 카탈로그에 있는 차를 가리킨다', () => {
    const makerIds = new Set<string>(MAKERS.map((maker) => maker.id));
    for (const [makerId, maker] of Object.entries(BATTERY_WARRANTY)) {
      expect(makerIds.has(makerId)).toBe(true);
      expect(`${makerId}:${maker.source.length > 0}`).toBe(`${makerId}:true`);
      const models = MODELS.filter((model) => model.maker === makerId);
      const modelIds = new Set(models.map((model) => model.id));
      const generationIds = new Set(models.flatMap((model) => model.generations.map((g) => g.id)));
      const variantIds = new Set(
        models.flatMap((model) => model.generations.flatMap((g) => g.variants.map((v) => v.id))),
      );

      const allTerms = [maker.terms, ...(maker.when ?? []).map((override) => override.terms)];
      for (const terms of allTerms) {
        if (!terms) continue;
        expect(terms.years).toBeGreaterThanOrEqual(5);
        expect(terms.years).toBeLessThanOrEqual(15);
        if (terms.km !== null) {
          expect(terms.km).toBeGreaterThanOrEqual(100_000);
          expect(terms.km).toBeLessThanOrEqual(1_000_000);
        }
        if (terms.capacityPercent !== undefined) {
          expect(terms.capacityPercent).toBeGreaterThanOrEqual(60);
          expect(terms.capacityPercent).toBeLessThanOrEqual(80);
        }
      }

      for (const override of maker.when ?? []) {
        const hasCondition =
          override.models !== undefined ||
          override.generations !== undefined ||
          override.variants !== undefined ||
          override.fromYear !== undefined ||
          override.untilYear !== undefined;
        expect(`${makerId}:${hasCondition}`).toBe(`${makerId}:true`);
        // 예외는 조건이든 덧붙임 말이든 무언가를 바꿔야 한다
        const changesSomething = override.terms !== undefined || override.note !== undefined;
        expect(`${makerId}:${changesSomething}`).toBe(`${makerId}:true`);
        for (const id of override.models ?? []) expect(`${id}:${modelIds.has(id)}`).toBe(`${id}:true`);
        for (const id of override.generations ?? []) expect(`${id}:${generationIds.has(id)}`).toBe(`${id}:true`);
        for (const id of override.variants ?? []) expect(`${id}:${variantIds.has(id)}`).toBe(`${id}:true`);
      }
    }
  });

  it('확인할 것 목록은 항목마다 제목과 설명이 있고, 바로가기는 https 주소다', () => {
    expect(EV_BUYING_CHECKLIST.length).toBeGreaterThanOrEqual(3);
    expect(new Set(EV_BUYING_CHECKLIST.map((item) => item.id)).size).toBe(EV_BUYING_CHECKLIST.length);
    for (const item of EV_BUYING_CHECKLIST) {
      expect(item.title.length).toBeGreaterThan(0);
      expect(item.body.length).toBeGreaterThan(0);
      if (item.link) expect(item.link.url).toMatch(/^https:\/\/[a-z0-9.-]+(\/.*)?$/);
    }
  });
});

/** [차종, 세대, 연식, 구성 id(없으면 그 연식의 첫 전기 구성), 보증 조건(모르면 null), 용량 기준, 덧붙임 말에 들어 있어야 할 말] */
type Case = [string, string, number, string | null, string | null, number | null, RegExp | null];

const CASES: Case[] = [
  // 현대: 고전압배터리 10년/20만km. 초기 전기차는 첫 개인 구매자 평생 보증 → 중고로 사면 10년/20만km(SOH 65%)
  ['ioniq5', 'ne', 2022, 'lr', '10년 · 20만km', null, /자연스럽게/],
  ['ioniq6', 'ce', 2023, null, '10년 · 20만km', null, /자연스럽게/],
  ['casper-electric', 'ax1-ev', 2025, null, '10년 · 20만km', null, /자연스럽게/],
  ['ioniq', 'ae', 2019, null, '10년 · 20만km', 65, /평생 보증/],
  ['kona-electric', 'os-ev', 2019, null, '10년 · 20만km', 65, /평생 보증/],
  ['kona-electric', 'os-ev', 2021, null, '10년 · 20만km', null, /자연스럽게/],
  ['kona-electric', 'sx2-ev', 2024, null, '10년 · 20만km', null, /자연스럽게/],
  // 기아: 10년/16만km, 20만km 는 첫 개인 구매자만
  ['ev6', 'cv', 2022, 'lr', '10년 · 16만km', null, /처음 개인 명의로 산 사람에게만/],
  ['ev9', 'mv', 2024, 'lr2wd', '10년 · 16만km', null, /중고로 사면 16만km/],
  ['ev3', 'sv1', 2025, null, '10년 · 16만km', null, /중고로 사면 16만km/],
  ['ray-ev', 'tam-ev', 2024, null, '10년 · 16만km', null, /중고로 사면 16만km/],
  ['niro-ev', 'sg2-ev', 2023, null, '10년 · 16만km', null, /중고로 사면 16만km/],
  ['soul-ev', 'sk3-ev', 2020, null, '10년 · 16만km', null, /중고로 사면 16만km/],
  ['niro-ev', 'de-ev', 2020, null, '10년 · 20만km', null, /평생 보증/],
  ['ev4', 'ct', 2025, null, '10년 · 20만km', null, /^충전과 방전/],
  ['ev5', 'ov', 2026, null, '10년 · 20만km', null, /^충전과 방전/],
  ['soul-ev', 'ps-ev', 2017, null, '10년 · 16만km', null, null],
  // 제네시스: 10년/20만km, 주인이 바뀌어도 이어진다
  ['gv60', 'jw', 2022, null, '10년 · 20만km', null, /주인이 바뀌어도/],
  ['g80', 'rg3', 2022, 'ev', '10년 · 20만km', null, /주인이 바뀌어도/],
  ['gv70', 'jk1', 2023, 'ev', '10년 · 20만km', null, /주인이 바뀌어도/],
  ['gv90', 'jg', 2026, null, '10년 · 20만km', null, /주인이 바뀌어도/],
  // KG모빌리티: 10년/100만km. 코란도 이모션(2022~2023)은 확인하지 못함
  ['torres-evx', 'u100', 2024, null, '10년 · 100만km', null, null],
  ['musso-ev', 'o100', 2025, null, '10년 · 100만km', null, null],
  ['korando-ev', 'e100', 2024, null, '10년 · 100만km', null, null],
  ['korando-ev', 'e100', 2022, null, null, null, /코란도 이모션/],
  // 르노: 조에·2018년형 이후 SM3 Z.E. 8년/16만km, 그 전에는 더 짧다
  ['sm3', 'l38', 2014, 'ev', '5년 · 10만km', 75, null],
  ['sm3', 'l38', 2016, 'ev', '7년 · 14만km', 70, null],
  ['sm3', 'l38', 2019, 'ev', '8년 · 16만km', 70, null],
  ['zoe', 'b10', 2021, null, '8년 · 16만km', 70, null],
  ['scenic', 'hcb', 2025, null, '10년 · 16만km', null, null],
  // 쉐보레
  ['bolt-ev', 'bolt', 2019, 'ev', '8년 · 16만km', null, /배터리를 바꾼 차/],
  ['bolt-ev', 'bolt', 2022, 'euv', '8년 · 16만km', null, /배터리를 바꾼 차/],
  // 테슬라: RWD 16만km, 롱레인지·퍼포먼스 19.2만km, 모델 S·X 24만km (옛 S·X 는 거리 무제한)
  ['tesla-3', 'm3', 2021, 'rwd', '8년 · 16만km', 70, /2023년 9월 이전에 인도한 모델 3·Y/],
  ['tesla-3', 'm3', 2021, 'lr', '8년 · 19.2만km', 70, /2023년 9월 이전에 인도한 모델 3·Y/],
  ['tesla-3', 'm3-fl', 2024, 'rwd', '8년 · 16만km', 70, null],
  ['tesla-3', 'm3-fl', 2025, 'perf', '8년 · 19.2만km', 70, null],
  ['tesla-y', 'my', 2023, 'rwd', '8년 · 16만km', 70, /2023년 9월 이전에 인도한 모델 3·Y/],
  ['tesla-y', 'my', 2022, 'perf', '8년 · 19.2만km', 70, /2023년 9월 이전에 인도한 모델 3·Y/],
  ['tesla-y', 'my', 2025, 'lr', '8년 · 19.2만km', 70, null],
  ['tesla-y', 'my-fl', 2026, 'rwd', '8년 · 16만km', 70, null],
  ['tesla-y', 'my-fl', 2026, 'l', '8년 · 19.2만km', 70, null],
  ['tesla-s', 'ms', 2019, 'lr', '8년 · 거리 제한 없음', null, /거리 제한이 없는 옛 약관이 적용돼요.*2025년 6월 이전에 인도한 모델 S·X/],
  ['tesla-s', 'ms', 2021, 'perf', '8년 · 24만km', 70, /옛 약관이 적용될 수 있어요.*2025년 6월 이전에 인도한 모델 S·X/],
  ['tesla-s', 'ms-fl', 2024, 'plaid', '8년 · 24만km', 70, /^테슬라코리아는 2025년 6월 이전에 인도한 모델 S·X/],
  ['tesla-s', 'ms-fl', 2026, 'awd', '8년 · 24만km', 70, null],
  ['tesla-x', 'mx', 2018, 'lr', '8년 · 거리 제한 없음', null, /옛 약관이 적용돼요/],
  ['tesla-x', 'mx', 2020, 'perf', '8년 · 24만km', 70, /옛 약관이 적용될 수 있어요/],
  ['tesla-x', 'mx-fl', 2023, 'awd', '8년 · 24만km', 70, /2025년 6월 이전에 인도한 모델 S·X/],
  // BMW·미니
  ['bmw-i3', 'i01', 2019, null, '8년 · 10만km', null, null],
  ['bmw-i4', 'g26', 2023, 'e40', '8년 · 16만km', null, null],
  ['bmw-ix3', 'g08', 2022, null, '8년 · 16만km', null, null],
  ['bmw-ix3', 'na5', 2026, null, '8년 · 16만km', null, null],
  ['bmw-ix', 'i20', 2022, 'x50', '8년 · 16만km', null, null],
  ['mini-electric', 'f56-se', 2023, null, null, null, /거리 조건은 확인하지 못했어요/],
  ['mini-electric', 'j01', 2025, null, '8년 · 16만km', null, null],
  ['mini-countryman', 'u25', 2025, 'ev', '8년 · 16만km', null, null],
  ['mini-aceman', 'j05', 2025, null, '8년 · 16만km', null, null],
  // 벤츠: EQE·EQS 10년/25만km, 2026년 전기 CLA·GLB·GLC 8년/16만km, 나머지는 확인하지 못함
  ['benz-eqe', 'v295', 2023, null, '10년 · 25만km', null, null],
  ['benz-eqs', 'v297', 2022, '450', '10년 · 25만km', null, null],
  ['benz-eqa', 'h243', 2022, null, null, null, null],
  ['benz-eqb', 'x243', 2023, null, null, null, null],
  ['benz-eqc', 'n293', 2020, null, null, null, null],
  ['benz-eqe-suv', 'x294', 2024, '350', null, null, /SUV에도 그대로 적용되는지는 확인하지 못했어요/],
  ['benz-eqs-suv', 'x296', 2024, '450', null, null, /SUV에도 그대로 적용되는지는 확인하지 못했어요/],
  ['benz-cla', 'c178-ev', 2026, '200', '8년 · 16만km', null, null],
  ['benz-glb', 'x248-ev', 2026, null, '8년 · 16만km', null, null],
  ['benz-glc', 'x540-ev', 2026, null, '8년 · 16만km', null, null],
  // 그 밖의 수입차
  ['audi-q4', 'fz', 2023, null, '8년 · 16만km', null, null],
  ['audi-etron', 'ge', 2021, '55', '8년 · 16만km', null, null],
  ['vw-id4', 'e2', 2023, null, '8년 · 16만km', null, null],
  ['porsche-taycan', 'j1', 2021, '4s', '8년 · 16만km', 70, /용량 80%/],
  ['porsche-macan-ev', 'xab', 2025, 'base', '8년 · 16만km', 70, /용량 80%/],
  ['volvo-xc40-ev', 'cma-ev', 2023, null, '8년 · 16만km', null, null],
  ['volvo-ex30', 'sea', 2025, null, '8년 · 16만km', null, null],
  ['polestar-2', 'p2', 2023, null, '8년 · 16만km', null, null],
  ['polestar-4', 'p4', 2025, null, '8년 · 16만km', 70, null],
  ['byd-atto3', 'atto3', 2025, null, '8년 · 16만km', 70, /주인이 바뀌어도/],
  ['byd-seal', 'seal', 2025, 'awd', '8년 · 16만km', 70, /주인이 바뀌어도/],
  ['lexus-es', 'es8', 2026, 'ev', '10년 · 20만km', 70, null],
  ['jeep-avenger', 'jj', 2024, null, null, null, null],
  ['cadillac-lyriq', 'bev3', 2024, null, '8년 · 16만km', null, null],
  ['peugeot-208', 'p21', 2021, 'ev', '8년 · 16만km', null, null],
  ['peugeot-2008', 'p24', 2022, 'ev', '8년 · 16만km', null, null],
  ['jaguar-ipace', 'x590', 2020, null, '8년 · 16만km', null, null],
  ['nissan-leaf', 'ze1', 2019, null, '8년 · 10만km', null, /용량은 8년·16만km/],
  ['nissan-leaf', 'ze0', 2016, null, null, null, null],
];

describe('차종별 보증 조건', () => {
  it.each(CASES)('%s %s %i년식 %s → %s', (modelId, generationId, year, variantId, expected, capacity, note) => {
    const car = pick(modelId, generationId, year, 30_000, variantId ? { variantId } : { fuel: 'ev' });
    const warranty = getBatteryWarranty(car);
    expect(warranty).not.toBeNull();
    const terms = warranty?.terms ?? null;
    expect(terms ? formatBatteryTerms(terms) : null).toBe(expected);
    expect(terms?.capacityPercent ?? null).toBe(capacity);
    if (note) expect(warranty?.note).toMatch(note);
    else expect(warranty?.note).toBeUndefined();
  });

  it('전기 구성과 다른 연료가 섞인 차종은 전기 구성에만 보증 정보가 나온다', () => {
    const mixed: [string, string, number][] = [
      ['g80', 'rg3', 2022],
      ['gv70', 'jk1', 2023],
      ['ioniq', 'ae', 2019],
      ['sm3', 'l38', 2016],
      ['lexus-es', 'es8', 2026],
      ['peugeot-208', 'p21', 2021],
      ['peugeot-2008', 'p24', 2022],
      ['mini-countryman', 'u25', 2025],
    ];
    for (const [modelId, generationId, year] of mixed) {
      const generation = getModel(modelId)?.generations.find((g) => g.id === generationId);
      if (!generation) throw new Error(`${modelId} 에 없는 세대: ${generationId}`);
      const variants = getVariantsForYear(generation, year);
      expect(variants.some((v) => v.fuel === 'ev')).toBe(true);
      const others = variants.filter((v) => v.fuel !== 'ev');
      expect(others.length).toBeGreaterThan(0);
      for (const variant of others) {
        const car = pick(modelId, generationId, year, 30_000, { variantId: variant.id });
        expect(getBatteryWarranty(car)).toBeNull();
        expect(estimateBatteryWarranty(car, NOW, 12_000)).toBeNull();
      }
    }
  });
});

describe('고른 차의 남은 보증', () => {
  it('2021년식 아이오닉 5, 9만km: 10년·20만km 가운데 4년 반쯤 남았다', () => {
    const result = estimate(pick('ioniq5', 'ne', 2021, 90_000, { variantId: 'lr' }));
    expect(result.endYear).toBe(2031);
    expect(result.kmLeft).toBe(110_000);
    expect(result.limitedBy).toBe('years');
    expect(result.status).toBe('active');
    expect(formatBatteryWarrantyLeft(result)).toBe('약 4년');
  });

  it('같은 연식·주행거리의 EV6 는 16만km 기준이라 남은 거리가 더 짧다', () => {
    const result = estimate(pick('ev6', 'cv', 2021, 90_000, { variantId: 'lr' }));
    expect(result.kmLeft).toBe(70_000);
    expect(result.status).toBe('active');
    // 한 해 4만km 를 타면 거리가 먼저 차고 2년이 안 남는다
    const heavy = estimate(pick('ev6', 'cv', 2021, 90_000, { variantId: 'lr' }), 40_000);
    expect(heavy.limitedBy).toBe('km');
    expect(heavy.status).toBe('ending');
  });

  it('2019년식 모델 3 는 8년 보증이 올해 끝난다', () => {
    const result = estimate(pick('tesla-3', 'm3', 2019, 80_000, { variantId: 'lr' }));
    expect(result.endYear).toBe(2027);
    expect(result.period).toBe('thisYear');
    expect(result.status).toBe('ending');
    expect(formatBatteryWarrantyLeft(result)).toBe('올해까지');
  });

  it('2017년식 볼트 EV 는 8년이 지나 만료로 본다', () => {
    const result = estimate(pick('bolt-ev', 'bolt', 2017, 70_000, { variantId: 'ev' }));
    expect(result.period).toBe('over');
    expect(result.status).toBe('expired');
  });

  it('i3 는 보증 거리가 10만km 라 12만km 를 달렸으면 만료로 본다', () => {
    const result = estimate(pick('bmw-i3', 'i01', 2021, 120_000));
    expect(result.period).toBe('left');
    expect(result.kmLeft).toBe(0);
    expect(result.status).toBe('expired');
  });

  it('옛 모델 S 는 거리 제한이 없어 기간만 본다', () => {
    const result = estimate(pick('tesla-s', 'ms', 2019, 250_000, { variantId: 'lr' }));
    expect(result.kmLeft).toBeNull();
    expect(result.limitedBy).toBe('years');
    expect(result.period).toBe('thisYear');
  });

  it('보증 조건을 모르는 차는 남은 보증을 계산하지 않는다', () => {
    const car = pick('benz-eqa', 'h243', 2022, 40_000);
    expect(getBatteryWarranty(car)).toEqual({ terms: null, note: undefined });
    expect(estimateBatteryWarranty(car, NOW, 12_000)).toBeNull();
  });
});

describe('모든 전기차', () => {
  it('전기차는 보증 정보가 나오고(조건을 몰라도), 전기차가 아니면 나오지 않는다', () => {
    let evCount = 0;
    let knownCount = 0;
    for (const model of MODELS) {
      for (const generation of model.generations) {
        for (const year of getGenerationYears(generation)) {
          for (const variant of getVariantsForYear(generation, year)) {
            const car = resolveCar({
              ...createDefaultSelection(model, NOW),
              generationId: generation.id,
              variantId: variant.id,
              year,
            });
            if (!car) throw new Error(`${model.id}/${generation.id}/${year}/${variant.id}`);
            const label = `${model.id}/${generation.id}/${year}/${variant.id}`;
            const warranty = getBatteryWarranty(car);
            const result = estimateBatteryWarranty(car, NOW, 12_000);
            if (variant.fuel !== 'ev') {
              expect(`${label}:${warranty === null && result === null}`).toBe(`${label}:true`);
              continue;
            }
            evCount += 1;
            expect(`${label}:${warranty !== null}`).toBe(`${label}:true`);
            // 조건을 아는 차만 남은 보증이 나온다
            expect(`${label}:${(result !== null) === (warranty?.terms != null)}`).toBe(`${label}:true`);
            if (!result) continue;
            knownCount += 1;
            expect(`${label}:${result.endYear}`).toBe(`${label}:${year + result.terms.years}`);
            expect(result.yearsLeft).toBeGreaterThanOrEqual(0);
            expect(result.yearsLeft).toBeLessThanOrEqual(result.terms.years);
            expect(result.usableYears).toBeLessThanOrEqual(result.yearsLeft);
            expect(formatBatteryWarrantyLeft(result).length).toBeGreaterThan(0);
          }
        }
      }
    }
    expect(evCount).toBeGreaterThan(300);
    // 대부분의 전기차는 조건을 확인해 둔 상태여야 한다
    expect(knownCount / evCount).toBeGreaterThan(0.8);
  });
});

describe('남은 보증 계산', () => {
  const TERMS = { years: 10, km: 160_000 };

  it('기간과 거리가 넉넉하면 보증이 남아 있다', () => {
    const result = estimateBatteryTerms(TERMS, 2021, 90_000, NOW, 12_000);
    expect(result.endYear).toBe(2031);
    expect(result.period).toBe('left');
    // 2021년 7월 등록으로 보면 2027년 1월에는 5.5년이 지났다
    expect(result.yearsLeft).toBeCloseTo(4.5, 1);
    expect(result.kmLeft).toBe(70_000);
    // 7만km ÷ 1.2만km = 5.8년 > 4.5년 → 기간이 먼저 끝난다
    expect(result.limitedBy).toBe('years');
    expect(result.usableYears).toBe(result.yearsLeft);
    expect(result.status).toBe('active');
  });

  it('많이 타면 거리가 기간보다 먼저 찬다', () => {
    const result = estimateBatteryTerms(TERMS, 2021, 90_000, NOW, 30_000);
    expect(result.limitedBy).toBe('km');
    expect(result.usableYears).toBeCloseTo(70_000 / 30_000, 6);
    expect(result.status).toBe('active');
  });

  it(`보증받을 수 있는 기간이 ${BATTERY_WARRANTY_ENDING_YEARS}년보다 짧으면 곧 끝남이다`, () => {
    // 2만km ÷ 1.2만km = 1.7년
    const ending = estimateBatteryTerms(TERMS, 2021, 140_000, NOW, 12_000);
    expect(ending.status).toBe('ending');
    expect(ending.limitedBy).toBe('km');
    // 딱 2년이면 아직 남음
    const edge = estimateBatteryTerms(TERMS, 2021, 160_000 - 24_000, NOW, 12_000);
    expect(edge.usableYears).toBe(BATTERY_WARRANTY_ENDING_YEARS);
    expect(edge.status).toBe('active');
    // 기간이 2년 안쪽으로 남은 차 (2018년식: 10 - 8.5 = 1.5년)
    const byYears = estimateBatteryTerms(TERMS, 2018, 60_000, NOW, 12_000);
    expect(byYears.period).toBe('left');
    expect(byYears.limitedBy).toBe('years');
    expect(byYears.status).toBe('ending');
  });

  it('보증 거리를 넘기면 만료로 본다', () => {
    for (const mileageKm of [160_000, 200_000]) {
      const result = estimateBatteryTerms(TERMS, 2021, mileageKm, NOW, 12_000);
      expect(result.kmLeft).toBe(0);
      expect(result.usableYears).toBe(0);
      expect(result.status).toBe('expired');
      // 기간은 아직 남아 있다
      expect(result.period).toBe('left');
    }
  });

  it('보증이 끝나는 해가 올해면 곧 끝남이다 (등록한 달에 따라 이미 끝났을 수 있다)', () => {
    const result = estimateBatteryTerms(TERMS, 2017, 50_000, NOW, 12_000);
    expect(result.endYear).toBe(2027);
    expect(result.period).toBe('thisYear');
    expect(result.status).toBe('ending');
    // 같은 해 12월에 봐도 만료로 단정하지 않는다
    const december = estimateBatteryTerms(TERMS, 2017, 50_000, new Date(2027, 11, 30), 12_000);
    expect(december.period).toBe('thisYear');
    expect(december.yearsLeft).toBe(0);
    expect(december.status).toBe('ending');
  });

  it('보증이 끝나는 해가 지났으면 만료로 본다', () => {
    const result = estimateBatteryTerms(TERMS, 2016, 50_000, NOW, 12_000);
    expect(result.endYear).toBe(2026);
    expect(result.period).toBe('over');
    expect(result.yearsLeft).toBe(0);
    expect(result.usableYears).toBe(0);
    expect(result.status).toBe('expired');
  });

  it('거리 제한이 없으면 기간만 본다', () => {
    const result = estimateBatteryTerms({ years: 8, km: null }, 2022, 300_000, NOW, 40_000);
    expect(result.kmLeft).toBeNull();
    expect(result.limitedBy).toBe('years');
    expect(result.yearsLeft).toBeCloseTo(3.5, 1);
    expect(result.status).toBe('active');
  });

  it('연간 주행거리가 0이면 기간만 본다', () => {
    const result = estimateBatteryTerms(TERMS, 2021, 159_000, NOW, 0);
    expect(result.limitedBy).toBe('years');
    expect(result.usableYears).toBe(result.yearsLeft);
    expect(result.status).toBe('active');
  });

  it('아직 나오지 않은 연식은 보증 기간이 그대로 남은 것으로 본다', () => {
    const result = estimateBatteryTerms(TERMS, 2027, 0, NOW, 12_000);
    expect(result.yearsLeft).toBe(10);
    expect(result.kmLeft).toBe(160_000);
    expect(result.status).toBe('active');
  });
});

describe('표시 글귀', () => {
  it('보증 조건', () => {
    expect(formatBatteryTerms({ years: 10, km: 160_000 })).toBe('10년 · 16만km');
    expect(formatBatteryTerms({ years: 8, km: 192_000 })).toBe('8년 · 19.2만km');
    expect(formatBatteryTerms({ years: 10, km: 1_000_000 })).toBe('10년 · 100만km');
    expect(formatBatteryTerms({ years: 8, km: null })).toBe('8년 · 거리 제한 없음');
  });

  it('남은 햇수', () => {
    expect(formatYearsLeft(0.4)).toBe('1년 미만');
    expect(formatYearsLeft(0.99)).toBe('1년 미만');
    expect(formatYearsLeft(1.2)).toBe('약 1년');
    expect(formatYearsLeft(4.4)).toBe('약 4년');
    expect(formatYearsLeft(4.6)).toBe('약 5년');
  });

  it('남은 보증 한마디', () => {
    const terms = { years: 10, km: 160_000 };
    expect(formatBatteryWarrantyLeft(estimateBatteryTerms(terms, 2021, 90_000, NOW, 12_000))).toBe('약 4년');
    expect(formatBatteryWarrantyLeft(estimateBatteryTerms(terms, 2021, 140_000, NOW, 30_000))).toBe('1년 미만');
    expect(formatBatteryWarrantyLeft(estimateBatteryTerms(terms, 2017, 50_000, NOW, 12_000))).toBe('올해까지');
    expect(formatBatteryWarrantyLeft(estimateBatteryTerms(terms, 2016, 50_000, NOW, 12_000))).toBe('만료 추정');
    expect(formatBatteryWarrantyLeft(estimateBatteryTerms(terms, 2021, 170_000, NOW, 12_000))).toBe('만료 추정');
  });
});
