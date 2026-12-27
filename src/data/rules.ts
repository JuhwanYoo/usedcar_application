/**
 * 계산에 쓰는 기준값 모음.
 *
 * 세율·감면처럼 법으로 정해진 값과, 보험료·정비비처럼 이 앱이 가정한 추정 계수가 섞여 있다.
 * - "법정" 표시: 법령 값. 법이 바뀌면 여기만 고치면 된다.
 * - "추정" 표시: 공식 자료가 없어 일반적인 수준으로 잡은 값. 실제 데이터로 보정해야 한다.
 *
 * 기준 시점이 지나면 값이 틀려질 수 있으니 RULES_AS_OF 를 함께 갱신할 것.
 */

import type {
  AccidentHistory,
  BodyType,
  DriverScope,
  FuelPrices,
  FuelType,
  InsuranceExperience,
  Origin,
  RecentAccidents,
  Segment,
} from '@/domain/types';

/** 기준값 확인 시점 */
export const RULES_AS_OF = '2026년 12월';

// ─────────────────────────────────────────────────────────────
// 자동차세 (법정 · 지방세법 제127조, 비영업용 승용자동차)
// ─────────────────────────────────────────────────────────────
export const CAR_TAX = {
  /** 배기량 구간별 cc당 세액(원) */
  brackets: [
    { maxCc: 1000, wonPerCc: 80 },
    { maxCc: 1600, wonPerCc: 140 },
    { maxCc: Number.POSITIVE_INFINITY, wonPerCc: 200 },
  ],
  /** 전기·수소차 등 "그 밖의 승용자동차" 연 세액(원) */
  flatForElectric: 100_000,
  /**
   * 비영업용 화물자동차(적재정량 1,000kg 이하) 연 세액(원). 지방세법 제127조 제1항 제3호.
   * 픽업트럭이 여기에 해당한다. 지방교육세와 차령 경감은 승용차에만 적용되므로 붙지 않는다.
   */
  cargoFlatWon: 28_500,
  /** 지방교육세: 자동차세의 30% */
  educationTaxRate: 0.3,
  /** 차령 경감: 3년차부터 매년 5%, 최대 50%(12년차 이상) */
  ageReductionStartsAt: 3,
  ageReductionPerYear: 0.05,
  ageReductionMaxAge: 12,
  /**
   * 연납(1월 일시납부) 공제율. 2~12월분 세액에 적용된다.
   * 지방세법 시행령 제125조. 2027년은 추가 개정이 없으면 5%.
   */
  annualPrepayRate: 0.05,
} as const;

// ─────────────────────────────────────────────────────────────
// 취득세 (법정 · 지방세법 제12조, 지방세특례제한법 제66·67조)
// ─────────────────────────────────────────────────────────────
export const ACQUISITION_TAX = {
  /** 비영업용 승용차 세율 */
  rate: 0.07,
  /** 경차 세율 */
  lightCarRate: 0.04,
  /** 비영업용 화물차(픽업트럭 등) 세율 */
  cargoRate: 0.05,
  /** 경차 감면 한도(원). 2027-12-31 까지 */
  lightCarReliefCapWon: 750_000,
  lightCarReliefUntilYear: 2027,
  /**
   * 전기차 감면 한도(원), 취득 연도별.
   * 2027년 이후 값은 2026-12-21 국회 행안위·법사위 의결안 기준이며 공포 내용 확인이 필요하다.
   */
  evReliefCapWonByYear: {
    2026: 1_400_000,
    2027: 900_000,
    2028: 700_000,
    2029: 700_000,
  } as Record<number, number>,
  /** 취득가액이 이 금액 이하면 면세(원) */
  exemptAtOrBelowWon: 500_000,
} as const;

/**
 * 이전등록 부대비용(추정): 인지·증지, 번호판, 매매상사 매도비·성능보증보험료 등.
 * 지역·매매상사마다 달라 대략적인 값만 잡는다. 공채 매입 비용은 지역 차이가 커서 넣지 않았다.
 */
export const REGISTRATION_EXTRA_WON = 400_000;

// ─────────────────────────────────────────────────────────────
// 연료 단가 기본값
// ─────────────────────────────────────────────────────────────
/**
 * 휘발유·경유: 오피넷 전국 평균(2026년 12월 3주).
 * LPG: 2026년 12월 초 전국 평균 추정치. 전기: 공공 완속(295원)과 급속(348원) 사이의 가정값.
 */
export const DEFAULT_FUEL_PRICES: FuelPrices = {
  gasoline: 1834,
  diesel: 1824,
  lpg: 1178,
  electricity: 300,
};

export const FUEL_PRICES_AS_OF = '2026년 12월 3주';

/** 연료 종류별로 어떤 단가를 쓰는지 */
export const FUEL_PRICE_KEY: Record<FuelType, keyof FuelPrices> = {
  gasoline: 'gasoline',
  hybrid: 'gasoline',
  diesel: 'diesel',
  lpg: 'lpg',
  ev: 'electricity',
};

// ─────────────────────────────────────────────────────────────
// 시세 추정 모델 (추정)
// ─────────────────────────────────────────────────────────────
export const PRICE_MODEL = {
  /**
   * 차령(년)별 기본 잔존율. 인덱스가 차령이고 사이 값은 선형 보간한다.
   * 국산 가솔린 중형 세단, 평균 주행거리, 무사고 기준으로 잡은 곡선.
   */
  baseRetention: [
    0.95, 0.9, 0.845, 0.79, 0.735, 0.68, 0.62, 0.56, 0.5, 0.43, 0.37, 0.32, 0.285, 0.25, 0.215,
    0.185, 0.16, 0.138, 0.12, 0.104, 0.09,
  ],
  /**
   * 수입차용 잔존율 곡선. 독일 중형 세단 가솔린, 평균 주행거리, 무사고 기준.
   * 신차 할인이 크고 초기 감가가 빨라 첫 3년에 많이 떨어지고, 그 뒤로는 국산차보다 완만하게 내려간다.
   * (국산 곡선에 지수만 곱하던 방식은 3~6년 차 수입차를 15~20% 높게, 10년 넘은 차는 낮게 잡았다.)
   */
  importRetention: [
    0.88, 0.78, 0.69, 0.61, 0.55, 0.495, 0.445, 0.4, 0.36, 0.32, 0.28, 0.24, 0.205, 0.175, 0.15,
    0.128, 0.11, 0.095, 0.082, 0.071, 0.062,
  ],
  /**
   * 감가 속도 보정. 잔존율에 지수로 곱해진다(1보다 크면 더 빨리 떨어진다).
   *
   * 2026년 12월에 공개 시세(엔카 월간 시세, 헤이딜러 차종별 시세 안내)와 맞춰 본 값이다. 결과는 아래
   * PRICE_CALIBRATION, 기준표와 허용 오차는 src/domain/__tests__/marketReferences.ts, marketCalibration.test.ts 참고.
   * - 경차·소형·준중형은 가격표의 중간값보다 높은 트림·옵션으로 팔린 차가 많고 수요가 꾸준해 덜 떨어진다.
   * - 디젤은 수요가 줄어 더 떨어지고, 하이브리드는 신차가가 높은 만큼 비율로는 가솔린과 거의 같다.
   */
  segmentFactor: {
    light: 0.7,
    small: 0.93,
    compact: 0.85,
    midsize: 1,
    semiLarge: 1.05,
    large: 1.15,
  } as Record<Segment, number>,
  bodyFactor: {
    sedan: 1,
    hatchback: 1,
    suv: 0.9,
    mpv: 0.9,
    coupe: 1,
    pickup: 0.9,
  } as Record<BodyType, number>,
  fuelFactor: {
    gasoline: 1,
    diesel: 1.1,
    lpg: 1.08,
    hybrid: 0.97,
  } as Record<Exclude<FuelType, 'ev'>, number>,
  /**
   * 전기차의 감가 속도 보정. 다른 연료의 fuelFactor 자리에 들어간다.
   * 수입차는 곡선 자체가 초기에 많이 떨어지므로 국산 전기차보다 작게 잡는다.
   */
  evFactor: {
    domestic: 1.8,
    import: 1.3,
  } as Record<Origin, number>,
  /**
   * 전기차는 구매 보조금만큼 실구매가가 낮았던 점을 반영해 한 번 더 곱한다.
   * 수입 전기차는 보조금이 적거나 없는 차가 많아 거의 깎지 않는다.
   */
  evSubsidyPriceFactor: {
    domestic: 0.9,
    import: 0.97,
  } as Record<Origin, number>,
  /** 평균 연간 주행거리(km). 연식 대비 주행거리가 많고 적음을 판단하는 기준 */
  averageAnnualKm: 15_000,
  /** 평균보다 1만km 많을 때마다 깎는 비율 */
  mileagePenaltyPer10k: 0.015,
  /** 주행거리 보정 한도: 최대 감액 / 최대 가산 */
  mileageMaxPenalty: 0.2,
  mileageMaxBonus: 0.1,
  accidentFactor: {
    none: 1,
    minor: 0.95,
    major: 0.85,
  } as Record<AccidentHistory, number>,
  /**
   * 시세 범위 폭: 기본 ±8%에 차령 1년마다 0.5%p 추가, 최대 ±15%.
   * 공개 시세와 대조했을 때 기준표에 없는 차의 평균 오차가 10% 안팎이어서 그보다 좁게 잡지 않는다.
   */
  rangeBase: 0.08,
  rangePerYear: 0.005,
  rangeMax: 0.15,
  /** 최저 시세: 신차가의 5% 또는 100만원 중 큰 값 */
  floorRatio: 0.05,
  floorManwon: 100,
} as const;

/**
 * 시세 계수를 공개 시세와 맞춰 본 결과. 계산 기준 화면에 그대로 나온다.
 * 계수나 기준표를 고치면 marketCalibration.test.ts 가 이 값과 어긋나는지 알려 준다.
 */
export const PRICE_CALIBRATION = {
  asOf: '2026년 12월',
  /** 비교한 공개 시세 건수 (52개 차종) */
  referenceCount: 119,
  /** 맞춰 본 차종에서 남은 평균 오차 */
  fittedError: 0.05,
  /** 맞추는 데 쓰지 않은 차종 14건으로 따로 잰 평균 오차 */
  unseenError: 0.1,
} as const;

// ─────────────────────────────────────────────────────────────
// 보험료 추정 모델 (추정)
// ─────────────────────────────────────────────────────────────
export const INSURANCE_MODEL = {
  /**
   * 차급별 기본 보험료(원/년): 대인·대물·자기신체·무보험차 담보 합계.
   * 만 35~42세, 가입경력 3년 이상, 무사고, 1인 한정 기준.
   */
  liabilityBaseWon: {
    light: 300_000,
    small: 340_000,
    compact: 370_000,
    midsize: 400_000,
    semiLarge: 430_000,
    large: 470_000,
  } as Record<Segment, number>,
  /** 자차 보험료: 차량가액 구간별 요율(누진 구조) */
  ownDamageTiers: [
    { upToManwon: 1000, rate: 0.018 },
    { upToManwon: 3000, rate: 0.013 },
    { upToManwon: Number.POSITIVE_INFINITY, rate: 0.01 },
  ],
  ownDamageMinWon: 80_000,
  /** 수리비가 비싼 차의 자차 할증 */
  ownDamageOriginFactor: {
    domestic: 1,
    import: 1.6,
  } as Record<Origin, number>,
  ownDamageEvFactor: 1.15,
  /** 연령대별 계수. minAge 이상에 적용 */
  ageBands: [
    { minAge: 75, factor: 1.4 },
    { minAge: 70, factor: 1.25 },
    { minAge: 65, factor: 1.13 },
    { minAge: 60, factor: 1.04 },
    { minAge: 50, factor: 0.98 },
    { minAge: 43, factor: 0.97 },
    { minAge: 35, factor: 1 },
    { minAge: 30, factor: 1.1 },
    { minAge: 28, factor: 1.25 },
    { minAge: 26, factor: 1.38 },
    { minAge: 24, factor: 1.65 },
    { minAge: 21, factor: 2.2 },
    { minAge: 0, factor: 2.8 },
  ],
  experienceFactor: {
    none: 1.4,
    y1: 1.22,
    y2: 1.1,
    y3plus: 1,
  } as Record<InsuranceExperience, number>,
  scopeFactor: {
    self: 1,
    couple: 1.07,
    family: 1.25,
    anyone: 1.45,
  } as Record<DriverScope, number>,
  recentAccidentFactor: {
    zero: 1,
    one: 1.25,
    twoPlus: 1.6,
  } as Record<RecentAccidents, number>,
  /** 마일리지(주행거리) 특약 할인. 연간 주행거리가 maxKm 이하일 때 */
  mileageDiscounts: [
    { maxKm: 3000, discount: 0.3 },
    { maxKm: 5000, discount: 0.24 },
    { maxKm: 7000, discount: 0.2 },
    { maxKm: 10000, discount: 0.15 },
    { maxKm: 12000, discount: 0.08 },
    { maxKm: 15000, discount: 0.03 },
  ],
  /** 표시 범위 폭(±) */
  range: 0.15,
} as const;

// ─────────────────────────────────────────────────────────────
// 정비·소모품비 추정 모델 (추정)
// ─────────────────────────────────────────────────────────────
export const MAINTENANCE_MODEL = {
  /**
   * 차급별 연간 정비·소모품비(원): 엔진오일, 타이어, 브레이크, 배터리, 정기검사, 잔고장 수리 등.
   * 국산 가솔린, 차령 4~6년, 연 15,000km 기준.
   */
  baseWon: {
    light: 300_000,
    small: 350_000,
    compact: 400_000,
    midsize: 500_000,
    semiLarge: 600_000,
    large: 800_000,
  } as Record<Segment, number>,
  originFactor: {
    domestic: 1,
    import: 2,
  } as Record<Origin, number>,
  fuelFactor: {
    gasoline: 1,
    diesel: 1.15,
    lpg: 1,
    hybrid: 1,
    ev: 0.6,
  } as Record<FuelType, number>,
  /** 차령별 계수. minAge 이상에 적용 */
  ageBands: [
    { minAge: 13, factor: 2 },
    { minAge: 10, factor: 1.7 },
    { minAge: 7, factor: 1.35 },
    { minAge: 4, factor: 1 },
    { minAge: 0, factor: 0.6 },
  ],
  /** 주행거리와 무관한 고정 비중 */
  fixedShare: 0.4,
  referenceAnnualKm: 15_000,
} as const;

/** 운전자 정보 기본값 */
export const DEFAULT_ANNUAL_KM = 12_000;
