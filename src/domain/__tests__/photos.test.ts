import { getModel, MODELS } from '@/data/catalog';
import {
  formatPhotoCredit,
  getGenerationPhoto,
  getModelPhoto,
  getPhotoKey,
  listPhotoCredits,
  listPhotoLicenses,
  type CarPhotoInfo,
} from '@/data/photos';
import { CAR_PHOTOS } from '@/data/photos/generated';

import buildRecords from '../../../scripts/car-photos/credits.json';

function photo(overrides: Partial<CarPhotoInfo> = {}): CarPhotoInfo {
  return {
    source: 1,
    aspectRatio: 1.5,
    author: '홍길동',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Example.jpg',
    ...overrides,
  };
}

describe('차량 사진 찾기', () => {
  const avante = getModel('avante')!;
  const x7 = getModel('bmw-x7')!;

  it('세대별로 사진을 찾고, 없으면 null', () => {
    const photos = { 'bmw-x7/g07': photo() };
    expect(getPhotoKey('bmw-x7', 'g07')).toBe('bmw-x7/g07');
    expect(getGenerationPhoto('bmw-x7', 'g07', photos)).toBe(photos['bmw-x7/g07']);
    expect(getGenerationPhoto('bmw-x7', 'g07-lci', photos)).toBeNull();
    expect(getGenerationPhoto('avante', 'cn7', photos)).toBeNull();
  });

  it('차종 대표 사진은 사진이 있는 가장 최근 세대의 것', () => {
    const md = photo({ author: 'MD' });
    const cn7 = photo({ author: 'CN7' });
    expect(getModelPhoto(avante, {})).toBeNull();
    expect(getModelPhoto(avante, { 'avante/md': md })).toBe(md);
    expect(getModelPhoto(avante, { 'avante/md': md, 'avante/cn7': cn7 })).toBe(cn7);
    expect(getModelPhoto(x7, { 'avante/md': md })).toBeNull();
  });

  it('대표 사진은 다른 모습을 빌려 쓴 사진보다 그 세대를 직접 찍은 사진을 먼저 고른다', () => {
    const direct = photo({ author: 'G07' });
    const borrowed = photo({ author: 'G07', note: '부분변경 전 모습' });
    expect(getModelPhoto(x7, { 'bmw-x7/g07': direct, 'bmw-x7/g07-lci': borrowed })).toBe(direct);
    // 빌려 쓴 사진뿐이면 그것이라도 보여준다
    expect(getModelPhoto(x7, { 'bmw-x7/g07-lci': borrowed })).toBe(borrowed);
  });

  it('출처 표시 문구', () => {
    expect(formatPhotoCredit(photo())).toBe('사진: 홍길동 · CC BY-SA 4.0');
    expect(formatPhotoCredit(photo({ author: '', license: 'Public domain', licenseUrl: '' }))).toBe(
      '사진 · Public domain',
    );
    expect(formatPhotoCredit(photo({ note: '부분변경 전 모습' }))).toBe(
      '사진: 홍길동 · CC BY-SA 4.0 · 부분변경 전 모습',
    );
  });

  it('출처 목록은 카탈로그 순서이고 제조사 이름이 붙는다', () => {
    const credits = listPhotoCredits({
      'bmw-x7/g07': photo(),
      'avante/cn7': photo(),
      'g80/dh': photo(),
      'unknown/none': photo(),
    });
    expect(credits.map((credit) => credit.key)).toEqual(['avante/cn7', 'g80/dh', 'bmw-x7/g07']);
    expect(credits[0].carName).toMatch(/^현대 /);
    expect(credits[2].carName).toBe('BMW X7 (G07)');
    // 세대 이름이 제조사 이름으로 시작하면 한 번만 쓴다
    expect(credits[1].carName).not.toMatch(/제네시스 제네시스/);
  });

  it('라이선스별 장수를 센다', () => {
    const licenses = listPhotoLicenses({
      a: photo(),
      b: photo(),
      c: photo({ license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' }),
    });
    expect(licenses).toEqual([
      { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0', count: 2 },
      { name: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/', count: 1 },
    ]);
  });
});

describe('실린 사진 데이터', () => {
  const entries = Object.entries(CAR_PHOTOS);
  const generationKeys = new Set(
    MODELS.flatMap((model) => model.generations.map((generation) => getPhotoKey(model.id, generation.id))),
  );
  /** 상업적 이용과 수정이 허용되는 라이선스만 */
  const ALLOWED_LICENSE = /^(CC0|Public domain|CC BY(-SA)? \d\.\d)/;

  it('모든 사진이 카탈로그에 있는 세대를 가리킨다', () => {
    for (const [key] of entries) {
      expect(generationKeys.has(key)).toBe(true);
    }
  });

  it('허용된 라이선스만 쓰고, 출처와 저작자가 있다', () => {
    for (const [key, info] of entries) {
      expect([key, info.license]).toEqual([key, expect.stringMatching(ALLOWED_LICENSE)]);
      expect(info.license).not.toMatch(/NC|ND/);
      expect(info.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      const needsAttribution = /^CC BY/.test(info.license);
      if (needsAttribution) {
        expect([key, info.author.length > 0]).toEqual([key, true]);
        expect(info.licenseUrl).toMatch(/^https:\/\/creativecommons\.org\/licenses\//);
      }
      expect(info.author.length).toBeLessThanOrEqual(80);
      expect(info.aspectRatio).toBeGreaterThan(1);
      expect(info.aspectRatio).toBeLessThan(2.6);
      expect(info.source).toBeTruthy();
    }
  });

  it('모든 사진이 번호판 확인을 거쳤다', () => {
    // credits.json 의 plates 는 build.mjs 가 흐리게 처리한 번호판 자리다. 번호판이 없는 사진은 빈 목록으로 남는다.
    // people 은 배경에 찍힌 사람을 흐린 자리이고, 그런 사진에만 있다.
    const records: Record<string, { plates?: number[][]; people?: number[][] }> = buildRecords;
    const unchecked = entries.map(([key]) => key).filter((key) => !Array.isArray(records[key]?.plates));
    expect(unchecked).toEqual([]);
    for (const [key] of entries) {
      for (const box of [...(records[key]?.plates ?? []), ...(records[key]?.people ?? [])]) {
        expect([key, box.length]).toEqual([key, 4]);
        for (const value of box) {
          expect(value).toBeGreaterThanOrEqual(0);
          expect(value).toBeLessThanOrEqual(1);
        }
      }
    }
  });
});
