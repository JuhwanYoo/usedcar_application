/**
 * 앱 상태 저장소. 고른 차·운전자 정보·유가·예산·비교함을 기기에 저장해 다음 실행 때 이어서 쓴다.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_FUEL_PRICES } from '@/data/rules';
import { makeSelectionKey, type BudgetFilters } from '@/domain/budget';
import type { CarSelection, DriverProfile, FuelPrices } from '@/domain/types';

import {
  DEFAULT_STATE,
  sanitizePersistedState,
  toggleCompareList,
  type BudgetSortKey,
  type CompareToggleResult,
  type PersistedState,
} from './defaults';

interface AppActions {
  setSelection: (selection: CarSelection | null) => void;
  /** 지금 고른 차의 일부 값(주행거리·사고 이력 등)만 바꾼다 */
  patchSelection: (patch: Partial<CarSelection>) => void;
  patchProfile: (patch: Partial<DriverProfile>) => void;
  setFuelPrice: (key: keyof FuelPrices, value: number) => void;
  resetFuelPrices: () => void;
  setBudgetManwon: (value: number) => void;
  setBudgetFilters: (filters: BudgetFilters) => void;
  setBudgetSort: (sort: BudgetSortKey) => void;
  toggleCompare: (selection: CarSelection) => CompareToggleResult;
  removeCompare: (key: string) => void;
  clearCompare: () => void;
  /** 저장된 값을 모두 지우고 처음 상태로 */
  resetAll: () => void;
}

export interface AppStore extends PersistedState, AppActions {
  /** 저장소에서 값을 다 읽어왔는지. 읽기 전에는 화면을 그리지 않는다 */
  hydrated: boolean;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...DEFAULT_STATE,
      hydrated: false,

      setSelection: (selection) => set({ selection }),
      patchSelection: (patch) => {
        const current = get().selection;
        if (!current) return;
        const next = { ...current, ...patch };
        // 같은 차가 비교함에도 들어 있으면 주행거리·사고 이력을 함께 맞춘다
        const key = makeSelectionKey(next);
        const compare = get().compare.map((item) => (makeSelectionKey(item) === key ? next : item));
        set({ selection: next, compare });
      },
      patchProfile: (patch) => set({ profile: { ...get().profile, ...patch } }),
      setFuelPrice: (key, value) => set({ fuelPrices: { ...get().fuelPrices, [key]: value } }),
      resetFuelPrices: () => set({ fuelPrices: DEFAULT_FUEL_PRICES }),
      setBudgetManwon: (budgetManwon) => set({ budgetManwon }),
      setBudgetFilters: (budgetFilters) => set({ budgetFilters }),
      setBudgetSort: (budgetSort) => set({ budgetSort }),
      toggleCompare: (selection) => {
        const { list, result } = toggleCompareList(get().compare, selection);
        if (result !== 'full') set({ compare: list });
        return result;
      },
      removeCompare: (key) =>
        set({ compare: get().compare.filter((item) => makeSelectionKey(item) !== key) }),
      clearCompare: () => set({ compare: [] }),
      resetAll: () => set({ ...DEFAULT_STATE }),
    }),
    {
      name: 'chagap/state',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state): PersistedState => ({
        selection: state.selection,
        profile: state.profile,
        fuelPrices: state.fuelPrices,
        budgetManwon: state.budgetManwon,
        budgetFilters: state.budgetFilters,
        budgetSort: state.budgetSort,
        compare: state.compare,
      }),
      // 저장된 값은 그대로 믿지 않고 항목마다 검증해서 합친다
      merge: (persisted, current) => ({ ...current, ...sanitizePersistedState(persisted) }),
      // 읽기에 실패해도(저장소 오류 등) 기본값으로 앱을 계속 쓸 수 있게 한다
      onRehydrateStorage: () => () => markHydrated(),
    },
  ),
);

function markHydrated() {
  // 저장소가 동기식으로 응답하면 스토어가 만들어지기 전에 불릴 수 있어 한 박자 늦춘다
  setTimeout(() => {
    if (!useAppStore.getState().hydrated) useAppStore.setState({ hydrated: true });
  }, 0);
}

// 저장소가 끝내 응답하지 않는 경우에도 앱이 빈 화면에 머물지 않도록 한다
setTimeout(markHydrated, 2500);
