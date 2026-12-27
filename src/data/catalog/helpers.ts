import type { FuelType, Generation, Variant } from '@/domain/types';

/**
 * 엔진·연료 구성 한 줄 정의.
 * @param id 세대 안에서 고유한 id
 * @param label 화면 표시 이름 (예: '1.6 가솔린')
 * @param fuel 연료
 * @param cc 배기량(전기차는 0)
 * @param efficiency 복합연비 (km/L, 전기차는 km/kWh)
 * @param min 기본 트림 신차가(만원)
 * @param max 최상위 트림 신차가(만원)
 * @param years 이 구성의 판매 연식 범위(세대 범위와 다를 때만)
 * @param resale 이 구성만 감가 속도가 다를 때(예: 내연기관 차의 전기차 버전). 세대·차종 값 대신 쓴다
 */
export function v(
  id: string,
  label: string,
  fuel: FuelType,
  cc: number,
  efficiency: number,
  min: number,
  max: number,
  years?: [number, number | null],
  resale?: number,
): Variant {
  return {
    id,
    label,
    fuel,
    cc,
    efficiency,
    priceManwon: [min, max],
    ...(years ? { years } : {}),
    ...(resale !== undefined ? { resale } : {}),
  };
}

/** 세대 한 줄 정의. to 가 null 이면 현재 판매 중 */
export function gen(
  id: string,
  name: string,
  from: number,
  to: number | null,
  variants: Variant[],
  resale?: number,
): Generation {
  return { id, name, years: [from, to], variants, ...(resale !== undefined ? { resale } : {}) };
}
