import { getModel } from '@/data/catalog';
import { DEFAULT_FUEL_PRICES } from '@/data/rules';
import { EMPTY_BUDGET_FILTERS } from '@/domain/budget';
import { createDefaultSelection } from '@/domain/selection';
import type { CarSelection } from '@/domain/types';

import {
  AGE_MAX,
  AGE_MIN,
  BUDGET_MAX_MANWON,
  COMPARE_MAX,
  DEFAULT_PROFILE,
  DEFAULT_STATE,
  sanitizePersistedState,
  sanitizeSelection,
  toggleCompareList,
} from '../defaults';

const NOW = new Date(2026, 11, 26);

function selectionOf(modelId: string): CarSelection {
  const model = getModel(modelId);
  if (!model) throw new Error(`카탈로그에 없는 차종: ${modelId}`);
  return createDefaultSelection(model, NOW);
}

describe('저장된 상태 검증', () => {
  it('값이 없거나 모양이 다르면 기본값을 돌려준다', () => {
    expect(sanitizePersistedState(undefined)).toEqual(DEFAULT_STATE);
    expect(sanitizePersistedState(null)).toEqual(DEFAULT_STATE);
    expect(sanitizePersistedState('깨진 값')).toEqual(DEFAULT_STATE);
    expect(sanitizePersistedState([])).toEqual(DEFAULT_STATE);
    expect(sanitizePersistedState({})).toEqual(DEFAULT_STATE);
  });

  it('정상 값은 그대로 살린다', () => {
    const state = {
      selection: selectionOf('sorento'),
      profile: { age: 27, experience: 'y1', scope: 'couple', recentAccidents: 'one', ownDamage: false, annualKm: 20_000 },
      fuelPrices: { gasoline: 1700, diesel: 1600, lpg: 1000, electricity: 250 },
      budgetManwon: 3500,
      budgetFilters: { segments: ['midsize'], bodies: ['suv'], fuels: ['hybrid'], origin: 'domestic' },
      budgetSort: 'costLow',
      compare: [selectionOf('avante'), selectionOf('k5')],
    };
    expect(sanitizePersistedState(state)).toEqual(state);
  });

  it('항목별로 잘못된 값만 기본값으로 바꾼다', () => {
    const result = sanitizePersistedState({
      selection: { modelId: 'no-such-car', generationId: 'x', variantId: 'y', year: 2020 },
      profile: { age: 'thirty', experience: 'expert', scope: 'self', annualKm: Number.NaN },
      fuelPrices: { gasoline: -1, diesel: '1800', lpg: 999_999 },
      budgetManwon: 'many',
      budgetFilters: { segments: ['midsize', 'spaceship'], bodies: 'suv', fuels: ['ev'], origin: 'mars' },
      budgetSort: 'random',
      compare: 'none',
    });

    expect(result.selection).toBeNull();
    expect(result.profile).toEqual({ ...DEFAULT_PROFILE, scope: 'self' });
    // 범위를 벗어난 숫자는 범위 끝으로, 숫자가 아니면 기본값으로
    expect(result.fuelPrices.gasoline).toBe(50);
    expect(result.fuelPrices.diesel).toBe(DEFAULT_FUEL_PRICES.diesel);
    expect(result.fuelPrices.lpg).toBe(5000);
    expect(result.fuelPrices.electricity).toBe(DEFAULT_FUEL_PRICES.electricity);
    expect(result.budgetManwon).toBe(DEFAULT_STATE.budgetManwon);
    expect(result.budgetFilters).toEqual({ ...EMPTY_BUDGET_FILTERS, segments: ['midsize'], fuels: ['ev'] });
    expect(result.budgetSort).toBe('newest');
    expect(result.compare).toEqual([]);
  });

  it('숫자는 허용 범위 안으로 맞춘다', () => {
    const result = sanitizePersistedState({
      profile: { ...DEFAULT_PROFILE, age: 5, annualKm: 1_000_000 },
      budgetManwon: 99_999_999,
    });
    expect(result.profile.age).toBe(AGE_MIN);
    expect(result.profile.annualKm).toBe(40_000);
    expect(result.budgetManwon).toBe(BUDGET_MAX_MANWON);
    expect(sanitizePersistedState({ profile: { ...DEFAULT_PROFILE, age: 200 } }).profile.age).toBe(AGE_MAX);
  });

  it('비교함은 중복과 없는 차를 빼고 최대 대수까지만 남긴다', () => {
    const avante = selectionOf('avante');
    const result = sanitizePersistedState({
      compare: [
        avante,
        { ...avante, mileageKm: 1 },
        { ...avante, modelId: 'gone' },
        selectionOf('k5'),
        selectionOf('sonata'),
        selectionOf('grandeur'),
      ],
    });
    expect(result.compare).toHaveLength(COMPARE_MAX);
    expect(result.compare.map((item) => item.modelId)).toEqual(['avante', 'k5', 'sonata']);
  });

  it('차량 선택값: 빠진 값은 기본값으로 채우고 연식은 범위 안으로 옮긴다', () => {
    const base = selectionOf('grandeur');
    const fixed = sanitizeSelection({
      modelId: base.modelId,
      generationId: base.generationId,
      variantId: base.variantId,
      year: 1900,
      grade: 'ultra',
    });
    expect(fixed).not.toBeNull();
    expect(fixed?.grade).toBe('mid');
    expect(fixed?.accident).toBe('none');
    expect(fixed?.mileageKm).toBe(0);
    expect(fixed?.year).toBeGreaterThan(2000);
    expect(sanitizeSelection({ ...base, year: '2020' })).toBeNull();
    expect(sanitizeSelection(null)).toBeNull();
  });
});

describe('비교함 담기', () => {
  const a = selectionOf('avante');
  const b = selectionOf('k5');
  const c = selectionOf('sonata');
  const d = selectionOf('grandeur');

  it('없으면 담고, 있으면 뺀다', () => {
    const added = toggleCompareList([], a);
    expect(added.result).toBe('added');
    expect(added.list).toEqual([a]);

    const removed = toggleCompareList(added.list, { ...a, mileageKm: 1 });
    expect(removed.result).toBe('removed');
    expect(removed.list).toEqual([]);
  });

  it('가득 차면 더 담지 않는다', () => {
    const full = [a, b, c];
    const result = toggleCompareList(full, d);
    expect(result.result).toBe('full');
    expect(result.list).toBe(full);
    // 가득 차 있어도 빼는 것은 된다
    expect(toggleCompareList(full, b).list).toEqual([a, c]);
  });

  it('원본 배열을 바꾸지 않는다', () => {
    const list = [a];
    toggleCompareList(list, b);
    toggleCompareList(list, a);
    expect(list).toEqual([a]);
  });
});
