/**
 * 앱 전체에서 쓰는 도메인 타입.
 * 금액 단위: 차량 가격은 "만원", 세금·보험료·유지비는 "원"을 쓴다.
 * 변수명 끝의 Manwon / Won 으로 단위를 구분한다.
 */

export type FuelType = 'gasoline' | 'diesel' | 'lpg' | 'hybrid' | 'ev';

/** 차급(크기) */
export type Segment = 'light' | 'small' | 'compact' | 'midsize' | 'semiLarge' | 'large';

/** 차체 형태 */
export type BodyType = 'sedan' | 'hatchback' | 'suv' | 'mpv' | 'coupe' | 'pickup';

/**
 * 세금 분류. 대부분은 승용차이고, 픽업트럭은 화물차로 등록되어 자동차세·취득세가 다르다.
 * 값이 없으면 승용차로 본다.
 */
export type TaxClass = 'passenger' | 'cargo';

export type Origin = 'domestic' | 'import';

export type MakerId =
  | 'hyundai'
  | 'kia'
  | 'genesis'
  | 'kgm'
  | 'renault'
  | 'chevrolet'
  | 'bmw'
  | 'benz'
  | 'audi'
  | 'volkswagen'
  | 'tesla'
  | 'lexus'
  | 'toyota'
  | 'honda'
  | 'mini'
  | 'volvo'
  | 'porsche'
  | 'landrover'
  | 'jeep'
  | 'ford'
  | 'lincoln'
  | 'cadillac'
  | 'peugeot'
  | 'nissan'
  | 'infiniti'
  | 'jaguar'
  | 'maserati'
  | 'polestar'
  | 'byd';

export interface Maker {
  id: MakerId;
  name: string;
  origin: Origin;
  /** 검색할 때 함께 찾는 다른 이름 (예: 벤츠 → 메르세데스, mercedes) */
  keywords?: string[];
}

/** 엔진·연료 구성 (예: 1.6 가솔린) */
export interface Variant {
  id: string;
  label: string;
  fuel: FuelType;
  /** 배기량(cc). 전기차는 0 */
  cc: number;
  /** 복합연비. 내연기관·하이브리드는 km/L, 전기차는 km/kWh */
  efficiency: number;
  /** 신차 가격 범위(만원): [기본 트림, 최상위 트림] */
  priceManwon: [number, number];
  /** 이 구성이 판매된 연식 범위. 없으면 세대 전체 */
  years?: [number, number | null];
  /** 이 구성만 잔존가치 보정이 다를 때(예: 내연기관 차의 전기차 버전). 없으면 세대·모델 값 사용 */
  resale?: number;
}

/** 세대 (예: 아반떼 CN7) */
export interface Generation {
  id: string;
  name: string;
  /** 연식 범위. 끝이 null이면 현재 판매 중 */
  years: [number, number | null];
  /** 잔존가치 보정(1 미만이면 시세 방어가 좋음). 없으면 모델 값 사용 */
  resale?: number;
  variants: Variant[];
}

export interface CarModel {
  id: string;
  maker: MakerId;
  name: string;
  segment: Segment;
  body: BodyType;
  /** 세금 분류. 픽업트럭처럼 화물차로 등록되는 차만 'cargo' 로 적는다 */
  taxClass?: TaxClass;
  /** 잔존가치 보정(1 미만이면 시세 방어가 좋음). 기본 1 */
  resale?: number;
  /** 검색할 때 함께 찾는 다른 이름 (예: 렉스턴 스포츠 → 칸, 무쏘 스포츠) */
  keywords?: string[];
  generations: Generation[];
}

/** 트림 등급: 기본 / 중간 / 고급 */
export type TrimGrade = 'low' | 'mid' | 'high';

/** 사고 이력 */
export type AccidentHistory = 'none' | 'minor' | 'major';

/** 사용자가 고른 한 대의 차 */
export interface CarSelection {
  modelId: string;
  generationId: string;
  variantId: string;
  /** 연식 */
  year: number;
  grade: TrimGrade;
  /** 주행거리(km) */
  mileageKm: number;
  accident: AccidentHistory;
}

/** 카탈로그에서 풀어낸 차량 정보 */
export interface ResolvedCar {
  maker: Maker;
  model: CarModel;
  generation: Generation;
  variant: Variant;
  selection: CarSelection;
}

/** 보험 가입경력 */
export type InsuranceExperience = 'none' | 'y1' | 'y2' | 'y3plus';

/** 운전자 범위 */
export type DriverScope = 'self' | 'couple' | 'family' | 'anyone';

/** 최근 3년 사고 건수 */
export type RecentAccidents = 'zero' | 'one' | 'twoPlus';

export interface DriverProfile {
  /** 만 나이 (운전자 중 가장 어린 사람 기준) */
  age: number;
  experience: InsuranceExperience;
  scope: DriverScope;
  recentAccidents: RecentAccidents;
  /** 자기차량손해(자차) 담보 포함 여부 */
  ownDamage: boolean;
  /** 연간 주행거리(km) */
  annualKm: number;
}

/** 연료 단가: 휘발유·경유·LPG는 원/L, 전기는 원/kWh */
export interface FuelPrices {
  gasoline: number;
  diesel: number;
  lpg: number;
  electricity: number;
}
