import { getModel, getVariantsForYear, MODELS, resolveCar } from '@/data/catalog';
import { POPULAR_MODEL_IDS } from '@/data/popular';

import { makeSelectionKey } from '../budget';
import { getDefaultMileageKm } from '../price';
import {
  changeYear,
  createDefaultSelection,
  createDefaultSelectionById,
  describeCar,
  describeCondition,
  describeVariantSpec,
  getDefaultGeneration,
  getDefaultYear,
  isSameCar,
  MILEAGE_MAX_KM,
  normalizeSelection,
} from '../selection';
import type { CarModel } from '../types';

const NOW = new Date(2026, 11, 26);

function model(id: string): CarModel {
  const found = getModel(id);
  if (!found) throw new Error(`카탈로그에 없는 차종: ${id}`);
  return found;
}

describe('기본 선택값', () => {
  it('3년 된 차를 기준으로 세대와 연식을 고른다', () => {
    const avante = model('avante');
    const generation = getDefaultGeneration(avante, NOW);
    // 2023년에 판매 중이던 세대여야 한다
    expect(generation.years[0]).toBeLessThanOrEqual(2023);
    expect(generation.years[1] === null || generation.years[1] >= 2023).toBe(true);
    expect(getDefaultYear(generation, NOW)).toBe(2023);
  });

  it('3년이 안 된 신차는 가장 오래된 연식을, 단종된 세대는 마지막 연식을 고른다', () => {
    const ev3 = model('ev3');
    const generation = getDefaultGeneration(ev3, NOW);
    expect(getDefaultYear(generation, NOW)).toBe(generation.years[0]);

    const accent = model('accent');
    const last = accent.generations[accent.generations.length - 1];
    expect(getDefaultYear(last, NOW)).toBe(last.years[1]);
  });

  it('카탈로그의 모든 차종에서 쓸 수 있는 선택값이 만들어진다', () => {
    for (const item of MODELS) {
      const selection = createDefaultSelection(item, NOW);
      const car = resolveCar(selection);
      expect(car).not.toBeNull();
      if (!car) continue;
      // 고른 구성이 그 연식에 실제로 판매된 구성이어야 한다
      expect(getVariantsForYear(car.generation, selection.year).map((v) => v.id)).toContain(selection.variantId);
      expect(selection.grade).toBe('mid');
      expect(selection.accident).toBe('none');
      expect(selection.mileageKm).toBe(getDefaultMileageKm(selection.year, NOW));
      // 다시 검증해도 그대로다
      expect(normalizeSelection(selection)).toEqual(selection);
    }
  });

  it('없는 차종 id 는 null', () => {
    expect(createDefaultSelectionById('no-such-car', NOW)).toBeNull();
    expect(createDefaultSelectionById('sorento', NOW)?.modelId).toBe('sorento');
  });

  it("'많이 찾는 차' 목록의 id 는 모두 카탈로그에 있다", () => {
    for (const id of POPULAR_MODEL_IDS) expect(getModel(id)).toBeDefined();
    expect(new Set(POPULAR_MODEL_IDS).size).toBe(POPULAR_MODEL_IDS.length);
  });
});

describe('연식 바꾸기', () => {
  it('주행거리를 새 연식 평균으로 맞춘다', () => {
    const selection = { ...createDefaultSelection(model('sonata'), NOW), mileageKm: 123_000 };
    const car = resolveCar(selection);
    if (!car) throw new Error('resolve 실패');
    const other = car.generation.years[0] === selection.year ? selection.year + 1 : selection.year - 1;
    const changed = changeYear(car, other, NOW);
    expect(changed.year).toBe(other);
    expect(changed.mileageKm).toBe(getDefaultMileageKm(other, NOW));
    expect(changed.grade).toBe(selection.grade);
  });

  it('그 연식에 팔지 않던 구성이면 팔던 구성으로 바꾼다', () => {
    // 아반떼 MD 1.6 디젤은 2013~2015년식만 있다
    const avante = model('avante');
    const md = avante.generations.find((g) => g.id === 'md');
    const diesel = md?.variants.find((v) => v.id === 'd16');
    if (!md || !diesel) throw new Error('카탈로그가 바뀌었다');
    const car = resolveCar({
      modelId: 'avante',
      generationId: 'md',
      variantId: 'd16',
      year: 2014,
      grade: 'mid',
      mileageKm: 150_000,
      accident: 'none',
    });
    if (!car) throw new Error('resolve 실패');

    const changed = changeYear(car, 2011, NOW);
    expect(changed.variantId).not.toBe('d16');
    expect(resolveCar(changed)).not.toBeNull();
    expect(getVariantsForYear(md, 2011).map((v) => v.id)).toContain(changed.variantId);

    // 판매하던 연식으로 바꾸면 구성을 유지한다
    expect(changeYear(car, 2015, NOW).variantId).toBe('d16');
  });

  it('부분변경 연식을 넘겨도 보던 엔진을 따라간다', () => {
    // 부분변경으로 가격이 달라진 구성은 id 가 따로다. 연식을 넘길 때 주력 구성으로 돌아가면
    // 디젤을 보다가 가솔린으로 바뀌어 버린다
    const labelAfter = (modelId: string, generationId: string, variantId: string, from: number, to: number) => {
      const car = resolveCar({
        modelId,
        generationId,
        variantId,
        year: from,
        grade: 'mid',
        mileageKm: 50_000,
        accident: 'none',
      });
      if (!car) throw new Error(`카탈로그가 바뀌었다: ${modelId} ${variantId} ${from}`);
      const changed = resolveCar(changeYear(car, to, NOW));
      if (!changed) throw new Error('resolve 실패');
      expect(getVariantsForYear(changed.generation, to)).toContain(changed.variant);
      return changed.variant.label;
    };

    // 이름이 같은 구성으로 (X7 은 2023년식부터 부분변경 모델)
    expect(labelAfter('bmw-x7', 'g07', '40d', 2022, 2023)).toBe('xDrive40d');
    expect(labelAfter('bmw-x7', 'g07', '40d-lci', 2023, 2022)).toBe('xDrive40d');
    expect(labelAfter('bmw-x7', 'g07', '40i-lci', 2024, 2021)).toBe('xDrive40i');
    expect(labelAfter('jeep-wrangler', 'jl', 'g20t', 2023, 2024)).toBe('2.0 터보 가솔린');
    // 이름이 바뀌었으면 같은 연료에서 신차 가격이 가장 가까운 구성으로
    expect(labelAfter('bmw-x7', 'g07', 'm50i', 2022, 2023)).toBe('M60i xDrive');
    expect(labelAfter('bmw-x7', 'g07', 'm60i', 2023, 2022)).toBe('M50i');
    expect(labelAfter('bmw-x7', 'g07', '40d', 2021, 2020)).toBe('xDrive30d');
    expect(labelAfter('porsche-911', '991', 'carrera-s', 2015, 2016)).toBe('카레라 S (3.0 터보)');
    expect(labelAfter('porsche-911', '991', 'carrera-s-30', 2016, 2015)).toBe('카레라 S (3.8)');
    expect(labelAfter('porsche-911', '991', 'carrera', 2015, 2016)).toBe('카레라 (3.0 터보)');
    // 같은 연료가 없으면 그 연식의 주력 구성으로 (X7 은 2019년식에 가솔린이 없었다)
    expect(labelAfter('bmw-x7', 'g07', '40i', 2020, 2019)).toBe('xDrive30d');
  });
});

describe('저장된 선택값 고치기', () => {
  const base = createDefaultSelection(model('grandeur'), NOW);

  it('카탈로그에 없는 차는 null', () => {
    expect(normalizeSelection({ ...base, modelId: 'gone' })).toBeNull();
    expect(normalizeSelection({ ...base, generationId: 'gone' })).toBeNull();
    expect(normalizeSelection({ ...base, variantId: 'gone' })).toBeNull();
  });

  it('범위를 벗어난 연식·주행거리는 범위 안으로 옮긴다', () => {
    const car = resolveCar(base);
    if (!car) throw new Error('resolve 실패');
    const tooOld = normalizeSelection({ ...base, year: 1990 });
    expect(tooOld?.year).toBeGreaterThanOrEqual(car.generation.years[0]);
    const tooNew = normalizeSelection({ ...base, year: 2099 });
    expect(tooNew?.year).toBeLessThanOrEqual(2026);
    expect(normalizeSelection({ ...base, mileageKm: -5 })?.mileageKm).toBe(0);
    expect(normalizeSelection({ ...base, mileageKm: 9_999_999 })?.mileageKm).toBe(MILEAGE_MAX_KM);
  });
});

describe('표시용 문구', () => {
  const selection = createDefaultSelection(model('avante'), NOW);
  const car = resolveCar(selection);
  if (!car) throw new Error('resolve 실패');

  it('차량 요약', () => {
    expect(describeCar(car)).toBe(`${selection.year}년식 · ${car.variant.label} · 중간 트림`);
    expect(describeCondition(car)).toContain('무사고');
  });

  it('엔진 제원: 내연기관은 배기량, 전기차는 연료 이름', () => {
    expect(describeVariantSpec(car.variant)).toMatch(/^[\d,]+cc · 복합 [\d.]+km\/L$/);
    const ev = resolveCar(createDefaultSelection(model('ioniq5'), NOW));
    if (!ev) throw new Error('resolve 실패');
    expect(describeVariantSpec(ev.variant)).toMatch(/^전기 · 복합 [\d.]+km\/kWh$/);
  });

  it('같은 차 판별은 주행거리·사고 이력과 무관하다', () => {
    expect(isSameCar(selection, { ...selection, mileageKm: 1, accident: 'major' })).toBe(true);
    expect(isSameCar(selection, { ...selection, grade: 'high' })).toBe(false);
    expect(makeSelectionKey(selection)).toContain('avante');
  });
});
