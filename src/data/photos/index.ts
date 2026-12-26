/**
 * 차량 사진 찾기.
 *
 * 사진은 세대(generation)마다 한 장씩 둔다. 연식을 고르면 그 연식이 속한 세대의 사진이 나온다.
 */

import { formatGenerationName, getMaker, MODELS } from '@/data/catalog';
import type { CarModel } from '@/domain/types';

import { CAR_PHOTOS } from './generated';
import type { CarPhotoInfo, PhotoCredit } from './types';

export type { CarPhotoInfo, PhotoCredit } from './types';

export function getPhotoKey(modelId: string, generationId: string): string {
  return `${modelId}/${generationId}`;
}

/** 이 세대의 사진. 없으면 null */
export function getGenerationPhoto(
  modelId: string,
  generationId: string,
  photos: Record<string, CarPhotoInfo> = CAR_PHOTOS,
): CarPhotoInfo | null {
  return photos[getPhotoKey(modelId, generationId)] ?? null;
}

/** 차종을 대표하는 사진: 사진이 있는 가장 최근 세대의 것. 하나도 없으면 null */
export function getModelPhoto(
  model: CarModel,
  photos: Record<string, CarPhotoInfo> = CAR_PHOTOS,
): CarPhotoInfo | null {
  for (let index = model.generations.length - 1; index >= 0; index -= 1) {
    const photo = getGenerationPhoto(model.id, model.generations[index].id, photos);
    // 다른 모습을 빌려 쓴 사진보다 그 세대를 직접 찍은 사진을 먼저 고른다
    if (photo && !photo.note) return photo;
  }
  for (let index = model.generations.length - 1; index >= 0; index -= 1) {
    const photo = getGenerationPhoto(model.id, model.generations[index].id, photos);
    if (photo) return photo;
  }
  return null;
}

/** 사진 출처 화면에 보여줄 전체 목록 (카탈로그 순서) */
export function listPhotoCredits(photos: Record<string, CarPhotoInfo> = CAR_PHOTOS): PhotoCredit[] {
  const credits: PhotoCredit[] = [];
  for (const model of MODELS) {
    const maker = getMaker(model.maker);
    for (const generation of model.generations) {
      const key = getPhotoKey(model.id, generation.id);
      const photo = photos[key];
      if (photo) credits.push({ key, carName: formatGenerationName(maker, generation), photo });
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

/** 실린 사진에 쓰인 라이선스 종류 (이름순, 주소가 있는 것만) */
export function listPhotoLicenses(
  photos: Record<string, CarPhotoInfo> = CAR_PHOTOS,
): { name: string; url: string; count: number }[] {
  const byName = new Map<string, { name: string; url: string; count: number }>();
  for (const photo of Object.values(photos)) {
    const found = byName.get(photo.license);
    if (found) found.count += 1;
    else byName.set(photo.license, { name: photo.license, url: photo.licenseUrl, count: 1 });
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export const PHOTO_COUNT = Object.keys(CAR_PHOTOS).length;
