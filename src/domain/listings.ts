/**
 * 고른 차의 실제 매물을 볼 수 있는 다른 회사 서비스(엔카·케이카)의 검색 화면 주소를 만든다.
 *
 * 매물이나 가격을 가져오지 않는다. 사용자를 그 서비스의 검색 화면으로 보낼 뿐이다.
 * 주소 형식은 두 서비스가 공개한 규격이 아니라 그쪽 화면이 실제로 쓰는 형식이다(2026년 12월 27일 확인).
 * 그쪽이 형식이나 차종 표기를 바꾸면 이 파일과 data/listingSites.ts 를 함께 고쳐야 한다.
 */
import {
  ENCAR_MAKERS,
  LISTING_RULES,
  type EncarQuery,
  type KcarQuery,
} from '@/data/listingSites';

import type { MakerId, ResolvedCar } from './types';

export type ListingSiteId = 'encar' | 'kcar';

/** 케이카는 휴대폰 화면과 PC 화면이 주소로 받는 조건의 형식이 달라서 기기를 구분한다 */
export type ListingDevice = 'phone' | 'desktop';

export interface ListingLink {
  site: ListingSiteId;
  /** 화면에 쓰는 서비스 이름 */
  siteName: string;
  url: string;
}

/**
 * 브라우저의 userAgent 로 기기를 가린다.
 * 케이카가 PC 주소로 들어온 휴대폰·태블릿을 휴대폰 화면으로 돌려보낼 때 쓰는 것과 같은 기준이다.
 */
export function listingDeviceForUserAgent(userAgent: string | undefined): ListingDevice {
  return userAgent && /iPhone|iPad|iPod|Android/.test(userAgent) ? 'phone' : 'desktop';
}

// ── 엔카 ──────────────────────────────────────────────────────────────────

/** 엔카 검색식 안의 이름에 든 마침표와 닫는 괄호는 앞에 밑줄을 붙여 적는다 (예: ID.4 → ID_.4) */
function encarName(name: string): string {
  return name.replace(/[.)]/g, '_$&');
}

/** 조건이 여러 개면 그중 하나에 해당하는 것 */
function encarAnyOf(terms: string[]): string {
  return terms.length === 1 ? terms[0] : `(Or.${terms.join('_.')})`;
}

function encarGroup(group: string | string[]): string {
  if (typeof group === 'string') return `ModelGroup.${encarName(group)}.`;
  const [name, ...models] = group;
  const modelTerms = models.map((model) => `Model.${encarName(model)}.`);
  return `(C.ModelGroup.${encarName(name)}._.${encarAnyOf(modelTerms)})`;
}

/** 엔카 검색식. 예: (And.Hidden.N._.(C.CarType.Y._.(C.Manufacturer.현대._.ModelGroup.그랜저.))_.Year.range(202300..202399).) */
export function buildEncarAction(query: EncarQuery, makerId: MakerId, year: number): string {
  const maker = ENCAR_MAKERS[query.maker ?? makerId];
  const groups = encarAnyOf(query.groups.map(encarGroup));
  const terms = [
    'Hidden.N.',
    `(C.CarType.${maker.carType}._.(C.Manufacturer.${encarName(maker.name)}._.${groups}))`,
  ];
  if (query.electric) terms.push('FuelType.전기.');
  terms.push(`Year.range(${year}00..${year}99).`);
  return `(And.${terms.join('_.')})`;
}

function encarUrl(action: string): string {
  const search = { type: 'car', action, toggle: {}, layer: '', sort: 'MobileModifiedDate' };
  return `https://car.encar.com/list/car?page=1&search=${encodeURIComponent(JSON.stringify(search))}`;
}

// ── 케이카 ────────────────────────────────────────────────────────────────

/**
 * 케이카 검색 조건.
 * - PC 화면은 주소의 검색어와 연식(연도)만 받아들인다. 코드를 실어도 적용하지 않는다.
 * - 휴대폰 화면은 주소의 조건을 그대로 검색에 쓴다. 그래서 연식을 연월로 적고, 코드로 차종을 정확히 고른다.
 */
export function buildKcarCondition(
  query: KcarQuery,
  year: number,
  device: ListingDevice,
): Record<string, string> {
  if (device === 'desktop') {
    return { wr_txt_idx: query.words, wr_gt_mfg_dt: String(year), wr_lt_mfg_dt: String(year) };
  }
  const condition: Record<string, string> = {
    wr_gt_mfg_dt: `${year}01`,
    wr_lt_mfg_dt: `${year}12`,
  };
  const groups = query.groups ?? [];
  const models = query.models ?? [];
  if (groups.length > 0) condition.wr_in_multi_mnuftr_modelGrp = groups.join('|');
  if (models.length > 0) condition.wr_in_multi_mnuftr_modelGrp_model = models.join('|');
  if (groups.length === 0 && models.length === 0) condition.wr_txt_idx = query.words;
  return condition;
}

function kcarUrl(condition: Record<string, string>, device: ListingDevice): string {
  const page =
    device === 'desktop' ? 'https://www.kcar.com/bc/search' : 'https://m.kcar.com/bc/search/CarList';
  return `${page}?searchCond=${encodeURIComponent(JSON.stringify(condition))}`;
}

// ── 차 → 주소 ─────────────────────────────────────────────────────────────

/** 고른 세대·연식·연료에 맞는 두 서비스의 검색 조건. 표에 없는 차종이면 null */
export function getListingQueries(car: ResolvedCar): { encar: EncarQuery; kcar: KcarQuery } | null {
  const rule = LISTING_RULES[car.model.id];
  if (!rule) return null;

  const { year } = car.selection;
  const { fuel } = car.variant;
  let { encar, kcar } = rule;
  for (const override of rule.when ?? []) {
    if (override.generations && !override.generations.includes(car.generation.id)) continue;
    if (override.fromYear !== undefined && year < override.fromYear) continue;
    if (override.untilYear !== undefined && year > override.untilYear) continue;
    if (override.fuels && !override.fuels.includes(fuel)) continue;
    if (override.encar) encar = override.encar;
    if (override.kcar) kcar = override.kcar;
    if (override.kcarWords) kcar = { ...kcar, words: override.kcarWords };
  }

  // 엔진차와 전기차가 한 차종인 경우(G80, GV70 등) 전기차를 골랐으면 전기차만 찾는다.
  // 전기차뿐인 차종에는 붙이지 않는다(붙여도 결과는 같고, 조건은 적을수록 덜 어긋난다).
  const sharesModelWithEngineCars = car.model.generations.some((generation) =>
    generation.variants.some((variant) => variant.fuel !== 'ev'),
  );
  if (fuel === 'ev' && sharesModelWithEngineCars && !encar.electric) {
    encar = { ...encar, electric: true };
  }
  return { encar, kcar };
}

/** 고른 차와 같은 차종·연식의 매물 검색 화면 주소 */
export function getListingLinks(car: ResolvedCar, device: ListingDevice): ListingLink[] {
  const queries = getListingQueries(car);
  if (!queries) return [];

  const { year } = car.selection;
  return [
    {
      site: 'encar',
      siteName: '엔카',
      url: encarUrl(buildEncarAction(queries.encar, car.maker.id, year)),
    },
    {
      site: 'kcar',
      siteName: '케이카',
      url: kcarUrl(buildKcarCondition(queries.kcar, year, device), device),
    },
  ];
}
