/**
 * 차량 사진 찾기.
 *
 * 사진은 세대(generation)마다 둔다. 부분변경으로 겉모습이 달라진 세대는 변경 전과 후의 사진을 따로 두고,
 * 고른 연식에 팔리던 모습의 사진을 보여준다.
 *
 * 사진 키는 세대의 첫 모습이 `${modelId}/${generationId}`, 그 뒤 모습은 끝에 `@시작 연식`이 붙는다.
 *   'bmw-5/g30'       2017년식부터 (세대의 첫 모습)
 *   'bmw-5/g30@2021'  2021년식부터 (부분변경 뒤)
 */

import { formatGenerationName, getMaker, getModel, MODELS } from '@/data/catalog';
import type { CarModel, Generation, Maker } from '@/domain/types';

import { CAR_PHOTOS } from './generated';
import type { CarPhotoInfo, PhotoCredit, PhotoLook } from './types';

export type { CarPhotoInfo, PhotoCredit, PhotoLook } from './types';

type PhotoRecord = Record<string, CarPhotoInfo>;

const KEY_PATTERN = /^([^/@]+)\/([^/@]+)(?:@(\d{4}))?$/;

/** 사진 키를 만든다. fromYear 가 없으면 세대의 첫 모습을 가리킨다 */
export function getPhotoKey(modelId: string, generationId: string, fromYear: number | null = null): string {
  const base = `${modelId}/${generationId}`;
  return fromYear === null ? base : `${base}@${fromYear}`;
}

/** 사진 키를 풀어낸다. 형식이 다르면 null */
export function parsePhotoKey(
  key: string,
): { modelId: string; generationId: string; fromYear: number | null } | null {
  const match = KEY_PATTERN.exec(key);
  if (!match) return null;
  return { modelId: match[1], generationId: match[2], fromYear: match[3] ? Number(match[3]) : null };
}

/** 세대별로 묶은 사진 목록. 목록 하나를 여러 번 훑지 않도록 처음 한 번만 만든다 */
const indexCache = new WeakMap<PhotoRecord, Map<string, PhotoLook[]>>();

function getIndex(photos: PhotoRecord): Map<string, PhotoLook[]> {
  const cached = indexCache.get(photos);
  if (cached) return cached;
  const index = new Map<string, PhotoLook[]>();
  for (const [key, photo] of Object.entries(photos)) {
    const parsed = parsePhotoKey(key);
    if (!parsed) continue;
    const generationKey = getPhotoKey(parsed.modelId, parsed.generationId);
    const looks = index.get(generationKey);
    const look: PhotoLook = { key, fromYear: parsed.fromYear, photo };
    if (looks) looks.push(look);
    else index.set(generationKey, [look]);
  }
  // 오래된 모습부터. 세대의 첫 모습(fromYear 없음)이 맨 앞이다
  for (const looks of index.values()) {
    looks.sort((a, b) => (a.fromYear ?? 0) - (b.fromYear ?? 0));
  }
  indexCache.set(photos, index);
  return index;
}

const NO_LOOKS: PhotoLook[] = [];

/** 이 세대의 사진들. 오래된 모습부터 */
export function getGenerationLooks(
  modelId: string,
  generationId: string,
  photos: PhotoRecord = CAR_PHOTOS,
): PhotoLook[] {
  return getIndex(photos).get(getPhotoKey(modelId, generationId)) ?? NO_LOOKS;
}

/**
 * 이 세대의 year 연식에 보여줄 사진. 없으면 null.
 * year 를 주지 않으면 세대를 대표하는 사진(가장 최근 모습)을 돌려준다.
 */
export function getPhotoLook(
  modelId: string,
  generationId: string,
  year: number | null = null,
  photos: PhotoRecord = CAR_PHOTOS,
): PhotoLook | null {
  const looks = getGenerationLooks(modelId, generationId, photos);
  if (looks.length === 0) return null;
  if (year === null) {
    // 다른 모습을 빌려 쓴 사진보다 그 모습을 직접 찍은 사진을 먼저 고른다
    for (let index = looks.length - 1; index >= 0; index -= 1) {
      if (!looks[index].photo.note) return looks[index];
    }
    return looks[looks.length - 1];
  }
  let found = looks[0];
  for (const look of looks) {
    if (look.fromYear === null || look.fromYear <= year) found = look;
  }
  return found;
}

/** getPhotoLook 에서 사진만 꺼낸 것 */
export function getGenerationPhoto(
  modelId: string,
  generationId: string,
  year: number | null = null,
  photos: PhotoRecord = CAR_PHOTOS,
): CarPhotoInfo | null {
  return getPhotoLook(modelId, generationId, year, photos)?.photo ?? null;
}

/**
 * 이 세대에서 사진이 바뀌는 연식들 (부분변경으로 겉모습이 달라진 해).
 * 다른 모습의 사진을 빌려 쓰는 구간은 사진이 바뀌지 않으므로 넣지 않는다.
 */
export function getLookChangeYears(
  modelId: string,
  generationId: string,
  photos: PhotoRecord = CAR_PHOTOS,
): number[] {
  const looks = getGenerationLooks(modelId, generationId, photos);
  const years: number[] = [];
  for (let index = 1; index < looks.length; index += 1) {
    const { fromYear, photo } = looks[index];
    if (fromYear !== null && photo.sourceUrl !== looks[index - 1].photo.sourceUrl) years.push(fromYear);
  }
  return years;
}

/** 차종을 대표하는 사진: 사진이 있는 가장 최근 세대의 가장 최근 모습. 하나도 없으면 null */
export function getModelPhoto(model: CarModel, photos: PhotoRecord = CAR_PHOTOS): CarPhotoInfo | null {
  let borrowed: CarPhotoInfo | null = null;
  for (let index = model.generations.length - 1; index >= 0; index -= 1) {
    const photo = getGenerationPhoto(model.id, model.generations[index].id, null, photos);
    if (!photo) continue;
    // 다른 모습을 빌려 쓴 사진보다 그 세대를 직접 찍은 사진을 먼저 고른다
    if (!photo.note) return photo;
    borrowed ??= photo;
  }
  return borrowed;
}

/** 연식 범위를 한 줄로 (예: '2019~2021년식', '2022년식~') */
function formatLookPeriod(from: number, to: number | null): string {
  if (to === null) return `${from}년식~`;
  if (from >= to) return `${from}년식`;
  return `${from}~${to}년식`;
}

/** looks[index] 를 보여주는 연식. 세대에 사진이 한 장뿐이면 따로 적지 않는다 */
function getLookPeriod(generation: Generation, looks: PhotoLook[], index: number): string | null {
  if (looks.length < 2) return null;
  const from = looks[index].fromYear ?? generation.years[0];
  const next = looks[index + 1]?.fromYear ?? null;
  return formatLookPeriod(from, next === null ? generation.years[1] : next - 1);
}

function toCredit(maker: Maker, generation: Generation, looks: PhotoLook[], index: number): PhotoCredit {
  const look = looks[index];
  return {
    key: look.key,
    carName: formatGenerationName(maker, generation),
    period: getLookPeriod(generation, looks, index),
    photo: look.photo,
  };
}

/** 사진 키 하나의 출처 정보. 카탈로그에 없는 키면 null */
export function findPhotoCredit(key: string, photos: PhotoRecord = CAR_PHOTOS): PhotoCredit | null {
  const parsed = parsePhotoKey(key);
  const model = parsed ? getModel(parsed.modelId) : undefined;
  const generation = model?.generations.find((item) => item.id === parsed?.generationId);
  if (!model || !generation) return null;
  const looks = getGenerationLooks(model.id, generation.id, photos);
  const index = looks.findIndex((look) => look.key === key);
  return index < 0 ? null : toCredit(getMaker(model.maker), generation, looks, index);
}

/**
 * 사진 출처 화면에 보여줄 전체 목록 (카탈로그 순서, 한 세대 안에서는 오래된 모습부터).
 * 같은 사진을 다른 연식에 빌려 쓰는 경우는 한 번만 적는다.
 */
export function listPhotoCredits(photos: PhotoRecord = CAR_PHOTOS): PhotoCredit[] {
  const credits: PhotoCredit[] = [];
  for (const model of MODELS) {
    const maker = getMaker(model.maker);
    for (const generation of model.generations) {
      const looks = getGenerationLooks(model.id, generation.id, photos);
      const listed = new Map<string, number>();
      looks.forEach((look, index) => {
        const credit = toCredit(maker, generation, looks, index);
        const earlier = listed.get(look.photo.sourceUrl);
        if (earlier === undefined) {
          listed.set(look.photo.sourceUrl, credits.length);
          credits.push(credit);
        } else if (credits[earlier].photo.note && !look.photo.note) {
          // 빌려 쓴 쪽이 먼저 나왔으면, 그 모습을 직접 찍은 쪽으로 바꿔 적는다
          credits[earlier] = credit;
        }
      });
    }
  }
  return credits;
}

/** 사진 출처 한 줄에 쓰는 표시 (예: '사진: 홍길동 · CC BY-SA 4.0') */
export function formatPhotoCredit(photo: CarPhotoInfo): string {
  const parts = [photo.author ? `사진: ${photo.author}` : '사진', photo.license];
  if (photo.note) parts.push(photo.note);
  return parts.join(' · ');
}

/** 실린 사진에 쓰인 라이선스 종류 (이름순). 같은 사진을 여러 연식에 쓰는 경우는 한 번만 센다 */
export function listPhotoLicenses(
  photos: PhotoRecord = CAR_PHOTOS,
): { name: string; url: string; count: number }[] {
  const byName = new Map<string, { name: string; url: string; count: number }>();
  const counted = new Set<string>();
  for (const photo of Object.values(photos)) {
    if (counted.has(photo.sourceUrl)) continue;
    counted.add(photo.sourceUrl);
    const found = byName.get(photo.license);
    if (found) found.count += 1;
    else byName.set(photo.license, { name: photo.license, url: photo.licenseUrl, count: 1 });
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export const PHOTO_COUNT = Object.keys(CAR_PHOTOS).length;
