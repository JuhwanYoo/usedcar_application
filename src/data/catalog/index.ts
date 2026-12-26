/**
 * 차량 카탈로그.
 *
 * 주의: 신차 가격·연비는 출시 당시 공개 가격표를 바탕으로 한 근사값이다(트림·옵션·연식변경에 따라 다르다).
 * 출시 전에는 제조사 가격표나 제휴 데이터로 검증·교체해야 한다.
 * 배기량은 자동차세 계산에 그대로 쓰이므로 엔진 형식 기준의 실제 값을 넣는다.
 */

import type {
  BodyType,
  CarModel,
  CarSelection,
  FuelType,
  Generation,
  Maker,
  MakerId,
  ResolvedCar,
  Segment,
  Variant,
} from '@/domain/types';

import { CHEVROLET, GENESIS, KGM, RENAULT } from './domestic-others';
import { HYUNDAI } from './hyundai';
import { AUDI, BENZ, BMW, JAPAN_AND_OTHERS, TESLA, VOLKSWAGEN } from './imports';
import { KIA } from './kia';

/** 카탈로그가 반영한 가장 최신 연식 */
export const CATALOG_LATEST_YEAR = 2026;

/** 카탈로그 확인 시점 */
export const CATALOG_AS_OF = '2026년 12월';

export const MAKERS: Maker[] = [
  { id: 'hyundai', name: '현대', origin: 'domestic' },
  { id: 'kia', name: '기아', origin: 'domestic' },
  { id: 'genesis', name: '제네시스', origin: 'domestic' },
  { id: 'kgm', name: 'KG모빌리티', origin: 'domestic' },
  { id: 'renault', name: '르노코리아', origin: 'domestic' },
  { id: 'chevrolet', name: '쉐보레', origin: 'domestic' },
  { id: 'bmw', name: 'BMW', origin: 'import' },
  { id: 'benz', name: '벤츠', origin: 'import' },
  { id: 'audi', name: '아우디', origin: 'import' },
  { id: 'volkswagen', name: '폭스바겐', origin: 'import' },
  { id: 'tesla', name: '테슬라', origin: 'import' },
  { id: 'lexus', name: '렉서스', origin: 'import' },
  { id: 'toyota', name: '토요타', origin: 'import' },
  { id: 'honda', name: '혼다', origin: 'import' },
  { id: 'mini', name: '미니', origin: 'import' },
  { id: 'volvo', name: '볼보', origin: 'import' },
];

export const MODELS: CarModel[] = [
  ...HYUNDAI,
  ...KIA,
  ...GENESIS,
  ...KGM,
  ...RENAULT,
  ...CHEVROLET,
  ...BMW,
  ...BENZ,
  ...AUDI,
  ...VOLKSWAGEN,
  ...TESLA,
  ...JAPAN_AND_OTHERS,
];

const MAKER_BY_ID = new Map<MakerId, Maker>(MAKERS.map((m) => [m.id, m]));
const MODEL_BY_ID = new Map<string, CarModel>(MODELS.map((m) => [m.id, m]));

export const SEGMENT_LABEL: Record<Segment, string> = {
  light: '경차',
  small: '소형',
  compact: '준중형',
  midsize: '중형',
  semiLarge: '준대형',
  large: '대형',
};

/** 차급 순서(작은 차 → 큰 차). 정렬에 쓴다 */
export const SEGMENT_ORDER: Segment[] = [
  'light',
  'small',
  'compact',
  'midsize',
  'semiLarge',
  'large',
];

export const BODY_LABEL: Record<BodyType, string> = {
  sedan: '세단',
  hatchback: '해치백',
  suv: 'SUV',
  mpv: 'RV',
};

export const FUEL_LABEL: Record<FuelType, string> = {
  gasoline: '가솔린',
  diesel: '디젤',
  lpg: 'LPG',
  hybrid: '하이브리드',
  ev: '전기',
};

export function getMaker(id: MakerId): Maker {
  const maker = MAKER_BY_ID.get(id);
  if (!maker) throw new Error(`알 수 없는 제조사: ${id}`);
  return maker;
}

export function getModel(id: string): CarModel | undefined {
  return MODEL_BY_ID.get(id);
}

export function getModelsByMaker(makerId: MakerId): CarModel[] {
  return MODELS.filter((m) => m.maker === makerId);
}

/** 범위의 끝 연식. 현재 판매 중(null)이면 카탈로그 최신 연식 */
function endYear(years: [number, number | null]): number {
  return years[1] ?? CATALOG_LATEST_YEAR;
}

/** 이 구성이 판매된 연식 범위 [시작, 끝] */
export function getVariantYearRange(generation: Generation, variant: Variant): [number, number] {
  const [genFrom] = generation.years;
  const genTo = endYear(generation.years);
  if (!variant.years) return [genFrom, genTo];
  return [Math.max(genFrom, variant.years[0]), Math.min(genTo, endYear(variant.years))];
}

/** 세대에서 고를 수 있는 연식 목록(최신순) */
export function getGenerationYears(generation: Generation): number[] {
  const from = generation.years[0];
  const to = endYear(generation.years);
  const years: number[] = [];
  for (let y = to; y >= from; y -= 1) years.push(y);
  return years;
}

/** 해당 연식에 판매된 구성만 */
export function getVariantsForYear(generation: Generation, year: number): Variant[] {
  return generation.variants.filter((variant) => {
    const [from, to] = getVariantYearRange(generation, variant);
    return year >= from && year <= to;
  });
}

/** 세대 표시용 연식 범위 (예: '2020~2023년', '2023년~현재') */
export function formatGenerationYears(generation: Generation): string {
  const [from, to] = generation.years;
  if (to === null) return `${from}년~현재`;
  if (from === to) return `${from}년`;
  return `${from}~${to}년`;
}

/** 선택값을 카탈로그 정보로 풀어낸다. 카탈로그에 없으면 null */
export function resolveCar(selection: CarSelection): ResolvedCar | null {
  const model = getModel(selection.modelId);
  if (!model) return null;
  const generation = model.generations.find((g) => g.id === selection.generationId);
  if (!generation) return null;
  const variant = generation.variants.find((x) => x.id === selection.variantId);
  if (!variant) return null;
  return { maker: getMaker(model.maker), model, generation, variant, selection };
}

/** 차량 전체 이름 (예: '현대 아반떼 CN7') */
export function formatCarName(car: ResolvedCar): string {
  // 세대 이름이 이미 제조사 이름으로 시작하면(예: 제네시스 DH) 한 번만 쓴다
  if (car.generation.name.startsWith(car.maker.name)) return car.generation.name;
  return `${car.maker.name} ${car.generation.name}`;
}
