import { CATALOG_LATEST_YEAR, getModel, MODELS } from '@/data/catalog';
import {
  findPhotoCredit,
  formatPhotoCredit,
  getGenerationLooks,
  getGenerationPhoto,
  getLookChangeYears,
  getModelPhoto,
  getPhotoKey,
  getPhotoLook,
  listPhotoCredits,
  listPhotoLicenses,
  parsePhotoKey,
  type CarPhotoInfo,
} from '@/data/photos';
import { CAR_PHOTOS } from '@/data/photos/generated';

import buildRecords from '../../../scripts/car-photos/credits.json';
import picks from '../../../scripts/car-photos/picks.json';

let photoNumber = 0;

/** 시험용 사진. 따로 정하지 않으면 한 장마다 원본 주소가 다르다 */
function photo(overrides: Partial<CarPhotoInfo> = {}): CarPhotoInfo {
  photoNumber += 1;
  return {
    source: 1,
    aspectRatio: 1.5,
    author: '홍길동',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceUrl: `https://commons.wikimedia.org/wiki/File:Example_${photoNumber}.jpg`,
    ...overrides,
  };
}

describe('차량 사진 찾기', () => {
  const avante = getModel('avante')!;
  const x7 = getModel('bmw-x7')!;

  it('사진 키를 만들고 풀어낸다', () => {
    expect(getPhotoKey('bmw-x7', 'g07')).toBe('bmw-x7/g07');
    expect(getPhotoKey('bmw-5', 'g30', 2021)).toBe('bmw-5/g30@2021');
    expect(parsePhotoKey('bmw-x7/g07')).toEqual({ modelId: 'bmw-x7', generationId: 'g07', fromYear: null });
    expect(parsePhotoKey('bmw-5/g30@2021')).toEqual({ modelId: 'bmw-5', generationId: 'g30', fromYear: 2021 });
    expect(parsePhotoKey('bmw-5')).toBeNull();
    expect(parsePhotoKey('bmw-5/g30@21')).toBeNull();
    expect(parsePhotoKey('bmw-5/g30/2021')).toBeNull();
  });

  it('세대별로 사진을 찾고, 없으면 null', () => {
    const photos = { 'bmw-x7/g07': photo() };
    expect(getGenerationPhoto('bmw-x7', 'g07', null, photos)).toBe(photos['bmw-x7/g07']);
    expect(getGenerationPhoto('bmw-x7', 'g07', 2020, photos)).toBe(photos['bmw-x7/g07']);
    expect(getGenerationPhoto('bmw-5', 'g60', null, photos)).toBeNull();
    expect(getGenerationPhoto('avante', 'cn7', 2021, photos)).toBeNull();
    expect(getGenerationLooks('avante', 'cn7', photos)).toEqual([]);
  });

  it('부분변경으로 겉모습이 달라진 세대는 연식에 맞는 사진을 고른다', () => {
    const before = photo({ author: '변경 전' });
    const after = photo({ author: '변경 후' });
    const photos = { 'bmw-5/g30@2021': after, 'bmw-5/g30': before };

    expect(getGenerationLooks('bmw-5', 'g30', photos).map((look) => look.key)).toEqual([
      'bmw-5/g30',
      'bmw-5/g30@2021',
    ]);
    expect(getGenerationPhoto('bmw-5', 'g30', 2017, photos)).toBe(before);
    expect(getGenerationPhoto('bmw-5', 'g30', 2020, photos)).toBe(before);
    expect(getGenerationPhoto('bmw-5', 'g30', 2021, photos)).toBe(after);
    expect(getGenerationPhoto('bmw-5', 'g30', 2023, photos)).toBe(after);
    // 사진 출처 화면으로 넘길 키도 그 연식의 것
    expect(getPhotoLook('bmw-5', 'g30', 2019, photos)).toEqual({ key: 'bmw-5/g30', fromYear: null, photo: before });
    expect(getPhotoLook('bmw-5', 'g30', 2022, photos)?.key).toBe('bmw-5/g30@2021');
    // 연식을 모르면 가장 최근 모습
    expect(getGenerationPhoto('bmw-5', 'g30', null, photos)).toBe(after);
    expect(getLookChangeYears('bmw-5', 'g30', photos)).toEqual([2021]);
  });

  it('부분변경이 두 번이면 세 구간으로 나뉜다', () => {
    const first = photo();
    const second = photo();
    const third = photo();
    const photos = { 'korando/c200': first, 'korando/c200@2017': third, 'korando/c200@2014': second };
    expect(getGenerationPhoto('korando', 'c200', 2011, photos)).toBe(first);
    expect(getGenerationPhoto('korando', 'c200', 2013, photos)).toBe(first);
    expect(getGenerationPhoto('korando', 'c200', 2014, photos)).toBe(second);
    expect(getGenerationPhoto('korando', 'c200', 2016, photos)).toBe(second);
    expect(getGenerationPhoto('korando', 'c200', 2017, photos)).toBe(third);
    expect(getGenerationPhoto('korando', 'c200', 2019, photos)).toBe(third);
    expect(getLookChangeYears('korando', 'c200', photos)).toEqual([2014, 2017]);
  });

  it('고른 연식보다 뒤의 사진만 있으면 그것이라도 보여준다', () => {
    const after = photo();
    const photos = { 'bmw-5/g30@2021': after };
    expect(getGenerationPhoto('bmw-5', 'g30', 2018, photos)).toBe(after);
    expect(getGenerationPhoto('bmw-5', 'g30', 2022, photos)).toBe(after);
  });

  it('다른 연식의 사진을 빌려 쓰는 구간은 사진이 바뀌는 연식으로 치지 않는다', () => {
    const before = photo();
    const borrowed = { ...before, note: '부분변경 전 모습' };
    const photos = { 'k9/kh': before, 'k9/kh@2014': borrowed };
    expect(getGenerationPhoto('k9', 'kh', 2013, photos)).toBe(before);
    expect(getGenerationPhoto('k9', 'kh', 2014, photos)).toBe(borrowed);
    expect(getLookChangeYears('k9', 'kh', photos)).toEqual([]);
    // 세대를 대표하는 사진은 설명이 붙지 않은 쪽
    expect(getGenerationPhoto('k9', 'kh', null, photos)).toBe(before);
  });

  it('차종 대표 사진은 사진이 있는 가장 최근 세대의 것', () => {
    const md = photo({ author: 'MD' });
    const cn7 = photo({ author: 'CN7' });
    expect(getModelPhoto(avante, {})).toBeNull();
    expect(getModelPhoto(avante, { 'avante/md': md })).toBe(md);
    expect(getModelPhoto(avante, { 'avante/md': md, 'avante/cn7': cn7 })).toBe(cn7);
    expect(getModelPhoto(x7, { 'avante/md': md })).toBeNull();
  });

  it('차종 대표 사진은 가장 최근 세대의 가장 최근 모습', () => {
    const before = photo({ author: '변경 전' });
    const after = photo({ author: '변경 후' });
    const five = getModel('bmw-5')!;
    expect(getModelPhoto(five, { 'bmw-5/g30': before, 'bmw-5/g30@2021': after })).toBe(after);
  });

  it('대표 사진은 다른 모습을 빌려 쓴 사진보다 그 세대를 직접 찍은 사진을 먼저 고른다', () => {
    const five = getModel('bmw-5')!;
    const direct = photo({ author: 'G30' });
    const borrowed = photo({ author: 'G30', note: '이전 세대 모습' });
    expect(getModelPhoto(five, { 'bmw-5/g30': direct, 'bmw-5/g60': borrowed })).toBe(direct);
    // 빌려 쓴 사진뿐이면 그것이라도 보여준다
    expect(getModelPhoto(five, { 'bmw-5/g60': borrowed })).toBe(borrowed);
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
    // 사진이 한 장뿐인 세대는 연식을 따로 적지 않는다
    expect(credits.map((credit) => credit.period)).toEqual([null, null, null]);
  });

  it('한 세대에 사진이 여러 장이면 출처 목록에 보여주는 연식을 적는다', () => {
    const photos = {
      'bmw-x5/g05@2024': photo(),
      'bmw-x5/g05': photo(),
      'bmw-5/g30': photo(),
      'bmw-5/g30@2021': photo(),
      'korando/c200': photo(),
      'korando/c200@2014': photo(),
      'korando/c200@2017': photo(),
    };
    const credits = listPhotoCredits(photos);
    expect(credits.map((credit) => [credit.key, credit.period])).toEqual([
      ['korando/c200', '2011~2013년식'],
      ['korando/c200@2014', '2014~2016년식'],
      ['korando/c200@2017', '2017~2019년식'],
      ['bmw-5/g30', '2017~2020년식'],
      ['bmw-5/g30@2021', '2021~2023년식'],
      // 지금도 팔리는 세대는 끝을 열어 둔다
      ['bmw-x5/g05', '2019~2023년식'],
      ['bmw-x5/g05@2024', '2024년식~'],
    ]);
    expect(findPhotoCredit('bmw-5/g30@2021', photos)).toEqual(credits[4]);
    expect(findPhotoCredit('bmw-5/g30@2019', photos)).toBeNull();
    expect(findPhotoCredit('unknown/none', photos)).toBeNull();
    expect(findPhotoCredit('엉뚱한 글자', photos)).toBeNull();
  });

  it('빌려 쓰는 사진은 출처 목록에 한 번만 나온다', () => {
    const before = photo();
    const borrowed = { ...before, note: '부분변경 전 모습' };
    const photos = { 'k9/kh': before, 'k9/kh@2014': borrowed };
    const credits = listPhotoCredits(photos);
    expect(credits.map((credit) => credit.key)).toEqual(['k9/kh']);
    expect(credits[0].photo).toBe(before);
    // 보던 사진으로는 빌려 쓴 쪽도 찾을 수 있다
    expect(findPhotoCredit('k9/kh@2014', photos)).toMatchObject({ period: '2014~2018년식', photo: borrowed });

    // 변경 전 사진이 없어서 뒤의 사진을 앞 연식에 빌려 쓰는 경우
    const after = photo();
    const reversed = { 'k9/kh': { ...after, note: '부분변경 후 모습' }, 'k9/kh@2014': after };
    expect(listPhotoCredits(reversed).map((credit) => [credit.key, credit.photo])).toEqual([['k9/kh@2014', after]]);
  });

  it('라이선스별 장수를 센다', () => {
    const shared = photo();
    const licenses = listPhotoLicenses({
      a: photo(),
      b: shared,
      // 같은 사진을 다른 연식에 빌려 쓰는 것은 한 번만 센다
      'b@2020': { ...shared, note: '부분변경 전 모습' },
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
  const generations = new Map(
    MODELS.flatMap((model) =>
      model.generations.map((generation) => [getPhotoKey(model.id, generation.id), generation] as const),
    ),
  );
  /** 상업적 이용과 수정이 허용되는 라이선스만 */
  const ALLOWED_LICENSE = /^(CC0|Public domain|CC BY(-SA)? \d\.\d)/;
  /** build.mjs 가 남긴 기록. 다른 항목의 사진을 빌려 쓰는 항목은 use 만 있다 */
  const records: Record<string, { plates?: number[][]; people?: number[][]; use?: string; note?: string }> =
    buildRecords;

  it('모든 사진이 카탈로그에 있는 세대를 가리킨다', () => {
    for (const [key] of entries) {
      const parsed = parsePhotoKey(key);
      expect([key, parsed !== null]).toEqual([key, true]);
      expect([key, generations.has(getPhotoKey(parsed!.modelId, parsed!.generationId))]).toEqual([key, true]);
    }
  });

  it('연식이 붙은 사진은 그 세대가 팔린 기간 안에서 시작하고, 세대의 첫 모습 사진이 함께 있다', () => {
    for (const [key] of entries) {
      const { modelId, generationId, fromYear } = parsePhotoKey(key)!;
      if (fromYear === null) continue;
      const generation = generations.get(getPhotoKey(modelId, generationId))!;
      // 첫 해부터 다른 모습이면 연식을 붙일 까닭이 없다
      expect([key, fromYear > generation.years[0]]).toEqual([key, true]);
      expect([key, fromYear <= (generation.years[1] ?? CATALOG_LATEST_YEAR)]).toEqual([key, true]);
      expect([key, getPhotoKey(modelId, generationId) in CAR_PHOTOS]).toEqual([key, true]);
    }
  });

  it('사진이 바뀌는 연식은 부분변경 모델이 국내에 나온 때와 맞는다', () => {
    // picks.json 의 launch 는 그 모습이 국내에 나온 해와 달이다. 1~6월에 나왔으면 그해 연식부터,
    // 7~12월에 나왔으면 다음 해 연식부터 그 사진이 나온다. 국내 출시 시점을 확인하지 못한 곳에는 launch 가 없다.
    const chosen: Record<string, { file?: string; use?: string; launch?: string; launchNote?: string }> = picks;
    // picks.json 을 고친 뒤 npm run car-photos 를 돌리지 않으면 앱에 들어간 목록과 어긋난다
    expect(Object.keys(chosen).sort()).toEqual(Object.keys(CAR_PHOTOS).sort());
    for (const [key, pick] of Object.entries(chosen)) {
      if (pick.launch === undefined) {
        expect([key, pick.launchNote]).toEqual([key, undefined]);
        continue;
      }
      const fromYear = parsePhotoKey(key)!.fromYear;
      expect([key, fromYear !== null]).toEqual([key, true]);
      expect([key, pick.launch]).toEqual([key, expect.stringMatching(/^\d{4}-(0[1-9]|1[0-2])$/)]);
      const [year, month] = pick.launch.split('-').map(Number);
      // 일부러 다르게 둔 곳에는 까닭(launchNote)이 적혀 있다
      if ((month <= 6 ? year : year + 1) !== fromYear) expect([key, Boolean(pick.launchNote)]).toEqual([key, true]);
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

  it('다른 연식의 사진을 빌려 쓰는 항목에는 무엇이 다른지 설명이 붙는다', () => {
    for (const [key, info] of entries) {
      const record = records[key];
      if (!record?.use) continue;
      expect([key, Boolean(info.note)]).toEqual([key, true]);
      expect([key, info.sourceUrl]).toEqual([key, CAR_PHOTOS[record.use]?.sourceUrl]);
      // 빌려 쓰는 것을 다시 빌려 쓰지는 않는다
      expect([key, records[record.use]?.use]).toEqual([key, undefined]);
    }
  });

  it('모든 사진이 번호판 확인을 거쳤다', () => {
    // credits.json 의 plates 는 build.mjs 가 흐리게 처리한 번호판 자리다. 번호판이 없는 사진은 빈 목록으로 남는다.
    // people 은 배경에 찍힌 사람을 흐린 자리이고, 그런 사진에만 있다.
    const made = (key: string) => records[records[key]?.use ?? key];
    const unchecked = entries.map(([key]) => key).filter((key) => !Array.isArray(made(key)?.plates));
    expect(unchecked).toEqual([]);
    for (const [key] of entries) {
      for (const box of [...(made(key)?.plates ?? []), ...(made(key)?.people ?? [])]) {
        expect([key, box.length]).toEqual([key, 4]);
        for (const value of box) {
          expect(value).toBeGreaterThanOrEqual(0);
          expect(value).toBeLessThanOrEqual(1);
        }
      }
    }
  });
});
