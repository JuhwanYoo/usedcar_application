/**
 * 차종 검색.
 *
 * 제조사·차종 이름과 다른 이름(예: 벤츠 → 메르세데스, 렉스턴 스포츠 → 칸), 세대 이름, 엔진 구성 이름에서 찾는다.
 * 띄어 쓴 단어가 모두 들어 있어야 하고, '2020' 같은 연식을 함께 쓰면 그 연식이 있는 차종만 남긴다.
 */

import type { CarModel } from '@/domain/types';

import { CATALOG_LATEST_YEAR, getMaker, MODELS } from './index';

/** 검색용으로 공백·기호를 없애고 소문자로 맞춘다 (예: 'CR-V' → 'crv', 'ID.4' → 'id4') */
export function normalizeSearchText(text: string): string {
  return text.replace(/[\s\-·.()]/g, '').toLowerCase();
}

/** 이름을 단어로 쪼갠다 (예: '렉스턴 스포츠 · 칸' → 렉스턴, 스포츠, 칸) */
function splitWords(name: string): string[] {
  return name.split(/[\s·]+/).map(normalizeSearchText).filter(Boolean);
}

interface SearchEntry {
  model: CarModel;
  /** 제조사·차종 이름과 그 단어들. 검색어와 똑같으면 결과 맨 앞에 둔다 */
  words: Set<string>;
  /** 제조사·차종 이름과 다른 이름을 이어 붙인 것 */
  primary: string;
  /** primary 에 세대·엔진 구성 이름까지 더한 것 */
  full: string;
}

/**
 * 차종마다 검색 대상 문자열을 미리 만들어 둔다.
 * 조각 사이를 '|' 로 끊어서 서로 다른 이름이 이어 붙어 엉뚱하게 걸리는 일을 막는다.
 */
const SEARCH_INDEX: SearchEntry[] = MODELS.map((model) => {
  const maker = getMaker(model.maker);
  const makerNames = [maker.name, ...(maker.keywords ?? [])];
  const modelNames = [model.name, ...(model.keywords ?? [])];
  // '현대아반떼', 'bmwx7' 처럼 붙여 쓴 검색어도 찾도록 제조사+차종 조합을 넣는다
  const combined = makerNames.flatMap((makerName) => modelNames.map((name) => `${makerName}${name}`));
  const names = [...combined, ...makerNames, ...modelNames];

  const primary = names.map(normalizeSearchText).join('|');
  const details = model.generations
    .flatMap((generation) => [generation.name, ...generation.variants.map((variant) => variant.label)])
    .map(normalizeSearchText)
    .join('|');
  const words = new Set([...names.map(normalizeSearchText), ...names.flatMap(splitWords)]);
  return { model, words, primary, full: `${primary}|${details}` };
});

interface YearToken {
  year: number;
  /** 검색어 그대로. '2008' 처럼 차 이름일 수도 있을 때 이름과 견준다 */
  word: string;
  /** '2020년식' 처럼 연식이 분명한 경우 */
  explicit: boolean;
}

/** '2020', '2020년식' 같은 연식 검색어면 풀어서 돌려주고, 아니면 null */
function parseYearToken(token: string): YearToken | null {
  const match = /^((?:19|20)\d{2})(년식|년형|년)?$/.exec(token);
  if (!match) return null;
  return { year: Number(match[1]), word: token, explicit: match[2] !== undefined };
}

function hasYear(model: CarModel, year: number): boolean {
  return model.generations.some(
    (generation) => year >= generation.years[0] && year <= (generation.years[1] ?? CATALOG_LATEST_YEAR),
  );
}

/** 검색 결과 순위. 숫자가 작을수록 앞에 둔다 */
const RANK_EXACT = 0;
const RANK_NAME = 1;
const RANK_DETAIL = 2;
const RANK_COUNT = 3;

/** 이 차종이 검색어에 맞으면 순위를, 아니면 null */
function rankEntry(entry: SearchEntry, words: string[], years: YearToken[]): number | null {
  let rank = RANK_EXACT;
  for (const word of words) {
    if (entry.words.has(word)) continue;
    if (entry.primary.includes(word)) rank = Math.max(rank, RANK_NAME);
    else if (entry.full.includes(word)) rank = Math.max(rank, RANK_DETAIL);
    else return null;
  }
  for (const token of years) {
    // 푸조 2008 처럼 숫자가 곧 차 이름인 경우
    if (!token.explicit && entry.words.has(token.word)) continue;
    if (!hasYear(entry.model, token.year)) return null;
    rank = Math.max(rank, RANK_NAME);
  }
  return rank;
}

/**
 * 검색어에 맞는 차종 목록.
 * 이름이 똑같은 차종, 이름에 검색어가 들어간 차종, 세대·엔진 이름에서만 찾은 차종 순서로 둔다(각각 카탈로그 순서).
 */
export function searchModels(query: string): CarModel[] {
  const tokens = query.split(/\s+/).map(normalizeSearchText).filter(Boolean);
  if (tokens.length === 0) return [];

  const years: YearToken[] = [];
  const words: string[] = [];
  for (const token of tokens) {
    const year = parseYearToken(token);
    if (year) years.push(year);
    else words.push(token);
  }

  const buckets: CarModel[][] = Array.from({ length: RANK_COUNT }, () => []);
  for (const entry of SEARCH_INDEX) {
    const rank = rankEntry(entry, words, years);
    if (rank !== null) buckets[rank].push(entry.model);
  }
  return buckets.flat();
}
