/**
 * 전기차 고전압 배터리의 제조사 보증 조건(국내 판매 기준)과, 중고 전기차를 살 때 확인할 것.
 *
 * - 신차를 살 때 제조사가 주는 보증이다. 새 차로 팔린 날(최초 등록일·인도일)부터 세고, 기간과 거리 중 먼저 닿는 쪽에서 끝난다.
 * - 중고로 사는 사람에게 적용되는 조건을 적는다. 처음 산 사람에게만 주는 조건(더 긴 거리, 평생 보증)은 note 로만 알린다.
 * - 제조사 누리집·카탈로그·보도자료로 확인한 값만 적는다. 확인하지 못한 차는 숫자를 지어내지 말고 terms 를 null 로 둔다
 *   (화면은 "확인하지 못했어요"라고 보여 준다).
 * - 카탈로그에 전기차가 있는 제조사는 모두 여기 있어야 한다(테스트가 확인한다).
 * - 제조사가 조건을 바꾸면 여기와 BATTERY_WARRANTY_AS_OF 를 함께 고친다. 확인한 자료는 README 에 적어 둔다.
 */

import type { MakerId } from '@/domain/types';

/** 보증 조건을 확인한 시점 */
export const BATTERY_WARRANTY_AS_OF = '2027년 1월';

export interface BatteryWarrantyTerms {
  /** 보증 기간(년) */
  years: number;
  /** 보증 거리(km). 거리 제한이 없으면 null */
  km: number | null;
  /** 용량 보증 기준(%). 배터리 용량이 이 아래로 떨어지면 보증 수리. 제조사가 국내 자료에서 밝힌 경우에만 적는다 */
  capacityPercent?: number;
}

/**
 * 차종·세대·구성·연식에 따라 조건이 다른 경우. 적힌 조건이 모두 맞을 때 적용한다.
 * terms 와 note 는 적은 것만 바꾸고, 적지 않은 것은 앞에서 정해진 값을 그대로 둔다.
 */
export interface BatteryWarrantyOverride {
  models?: string[];
  generations?: string[];
  variants?: string[];
  fromYear?: number;
  untilYear?: number;
  /** 바꿀 보증 조건. 확인하지 못한 차는 null */
  terms?: BatteryWarrantyTerms | null;
  /** 바꿀 덧붙임 말. 덧붙임 말을 없애려면 null */
  note?: string | null;
}

export interface MakerBatteryWarranty {
  /** 그 제조사 전기차의 기본 조건. 확인하지 못했으면 null */
  terms: BatteryWarrantyTerms | null;
  /** 화면에 덧붙일 말(첫 주인에게만 주는 조건 등) */
  note?: string;
  /** 확인한 자료 */
  source: string;
  /** 예외. 적힌 순서대로 살펴 뒤에 적힌 것이 앞의 것을 덮어쓴다 */
  when?: BatteryWarrantyOverride[];
}

/** 현대·기아가 보증 안내에 함께 적어 둔 조건 */
const NATURAL_WEAR = '충전과 방전을 거듭하며 자연스럽게 줄어든 성능은 보증 대상이 아니에요.';

/** 현대·기아가 초기 전기차의 첫 개인 구매자에게만 준 평생 보증 */
const LIFETIME_FIRST_OWNER =
  '처음 개인 명의로 산 사람에게는 평생 보증이 적용됐지만, 중고로 사면 10년·20만km가 기준이에요.';

/** 테슬라코리아가 2025년 10월에 밝힌 배터리 안심 케어 프로그램 */
function teslaCare(target: string): string {
  return `테슬라코리아는 ${target}에, 기본 보증이 끝난 뒤에도 2년·4만km 동안 배터리 고장을 무상으로 수리해 준다고 2025년 10월에 밝혔어요. 대상인지는 테슬라에 확인하세요.`;
}
const TESLA_CARE_3Y = teslaCare('2023년 9월 이전에 인도한 모델 3·Y');
const TESLA_CARE_SX = teslaCare('2025년 6월 이전에 인도한 모델 S·X');

export const BATTERY_WARRANTY: Partial<Record<MakerId, MakerBatteryWarranty>> = {
  hyundai: {
    // 고전압배터리 10년/20만km. (전기차 전용 부품은 따로 10년/16만km)
    terms: { years: 10, km: 200_000 },
    note: NATURAL_WEAR,
    source: '현대자동차 보증기간 안내, 차종별 카탈로그',
    when: [
      // 아이오닉 일렉트릭, 2020년형 이전 코나 일렉트릭: 최초 개인 고객 평생 보증, 그 밖에는 10년/20만km(SOH 65% 보장)
      {
        generations: ['ae'],
        terms: { years: 10, km: 200_000, capacityPercent: 65 },
        note: LIFETIME_FIRST_OWNER,
      },
      {
        generations: ['os-ev'],
        untilYear: 2019,
        terms: { years: 10, km: 200_000, capacityPercent: 65 },
        note: LIFETIME_FIRST_OWNER,
      },
    ],
  },
  kia: {
    // 고전압배터리 10년/16만km, 개인 최초 고객 한정 10년/20만km (쏘울 부스터 EV 이후)
    terms: { years: 10, km: 160_000 },
    note: `20만km 보증은 처음 개인 명의로 산 사람에게만 적용돼요. 중고로 사면 16만km가 기준이에요. ${NATURAL_WEAR}`,
    source: '기아 멤버스 EV 보증수리 안내, 차종별 안내 페이지',
    when: [
      // 쏘울 EV(2014~2018): 10년/16만km, 첫 주인 조건 없음
      { generations: ['ps-ev'], note: null },
      // 니로 EV 1세대: 10년/20만km, 개인 최초 고객 한정 평생 보증
      { generations: ['de-ev'], terms: { years: 10, km: 200_000 }, note: LIFETIME_FIRST_OWNER },
      // EV4·EV5: 조건 없이 10년/20만km
      { models: ['ev4', 'ev5'], terms: { years: 10, km: 200_000 }, note: NATURAL_WEAR },
    ],
  },
  genesis: {
    // 전기차 별도보증 부품(고전압배터리 포함) 10년/20만km, 소유자가 바뀌어도 계승
    terms: { years: 10, km: 200_000 },
    note: '차 주인이 바뀌어도 보증은 그대로 이어져요. 보증서를 꼭 넘겨받으세요.',
    source: '제네시스 차종별 보증 안내',
  },
  kgm: {
    // 토레스 EVX, 코란도 EV(2024~), 무쏘 EV: 10년/100만km
    terms: { years: 10, km: 1_000_000 },
    source: 'KG모빌리티 가격표, 출시 자료',
    when: [
      {
        models: ['korando-ev'],
        untilYear: 2023,
        terms: null,
        note: '코란도 이모션(2022~2023년)은 출시 때 전기차 전용 부품을 10년·16만km 보증한다고 안내했지만, 배터리 조건은 따로 확인하지 못했어요.',
      },
    ],
  },
  renault: {
    // 조에, 2018년형 이후 SM3 Z.E.: 8년/16만km, 용량 70%
    terms: { years: 8, km: 160_000, capacityPercent: 70 },
    source: '르노코리아 차종별 보증기간 안내, 출시 자료',
    when: [
      { models: ['sm3'], untilYear: 2017, terms: { years: 7, km: 140_000, capacityPercent: 70 } },
      { models: ['sm3'], untilYear: 2014, terms: { years: 5, km: 100_000, capacityPercent: 75 } },
      { models: ['scenic'], terms: { years: 10, km: 160_000 } },
    ],
  },
  chevrolet: {
    // 볼트 EV·EUV: 배터리와 전기차 전용 부품 8년/16만km
    terms: { years: 8, km: 160_000 },
    note: '배터리 리콜로 배터리를 바꾼 차는 바꾼 날부터 8년·16만km가 새로 적용돼요. 교체 이력을 확인하세요.',
    source: '쉐보레 차종별 보증기간, EV 리콜 안내',
  },
  tesla: {
    // 롱레인지·퍼포먼스·모델 Y L: 8년/19.2만km. 보증 기간 동안 용량 70% 유지
    terms: { years: 8, km: 192_000, capacityPercent: 70 },
    source: '테슬라 차량 보증 안내(한국), 신차 제한 보증서',
    when: [
      // 모델 3 RWD(스탠다드), 모델 Y RWD
      { variants: ['rwd'], terms: { years: 8, km: 160_000, capacityPercent: 70 } },
      { models: ['tesla-s', 'tesla-x'], terms: { years: 8, km: 240_000, capacityPercent: 70 } },
      { models: ['tesla-3', 'tesla-y'], untilYear: 2023, note: TESLA_CARE_3Y },
      { models: ['tesla-s', 'tesla-x'], untilYear: 2025, note: TESLA_CARE_SX },
      // 옛 모델 S·X 는 8년/거리 무제한이었다. 2020년 무렵 약관이 바뀌었고, 산 날의 약관이 적용된다
      {
        generations: ['ms', 'mx'],
        note: `산 날짜에 따라 거리 제한이 없는 옛 약관이 적용될 수 있어요. ${TESLA_CARE_SX}`,
      },
      {
        generations: ['ms', 'mx'],
        untilYear: 2019,
        terms: { years: 8, km: null },
        note: `이 무렵의 모델 S·X는 거리 제한이 없는 옛 약관이 적용돼요. ${TESLA_CARE_SX}`,
      },
    ],
  },
  bmw: {
    // BMW 순수 전기차 8년/16만km, i3 는 8년/10만km
    terms: { years: 8, km: 160_000 },
    source: 'BMW 코리아 배터리 공지, 워런티 안내',
    when: [{ models: ['bmw-i3'], terms: { years: 8, km: 100_000 } }],
  },
  mini: {
    terms: { years: 8, km: 160_000 },
    source: 'MINI 코리아 서비스 안내, 카탈로그',
    when: [
      {
        generations: ['f56-se'],
        terms: null,
        note: '미니 일렉트릭(2022~2024년)은 배터리를 8년 보증한다고 안내했지만, 거리 조건은 확인하지 못했어요.',
      },
    ],
  },
  benz: {
    // EQA·EQB·EQC 의 국내 조건은 확인하지 못했다
    terms: null,
    source: '메르세데스-벤츠 코리아 전기차 안내',
    when: [
      { models: ['benz-eqe', 'benz-eqs'], terms: { years: 10, km: 250_000 } },
      {
        models: ['benz-eqe-suv', 'benz-eqs-suv'],
        note: '벤츠 코리아는 EQE와 EQS를 10년·25만km 보증한다고 안내하지만, SUV에도 그대로 적용되는지는 확인하지 못했어요.',
      },
      // 2026년에 나온 전기 CLA·GLB·GLC
      { models: ['benz-cla', 'benz-glb', 'benz-glc'], terms: { years: 8, km: 160_000 } },
    ],
  },
  audi: {
    terms: { years: 8, km: 160_000 },
    source: '아우디 코리아 e-tron 케어 프로그램 안내',
  },
  volkswagen: {
    terms: { years: 8, km: 160_000 },
    source: '폭스바겐코리아 ID. 서비스 안내, 출시 자료',
  },
  porsche: {
    terms: { years: 8, km: 160_000, capacityPercent: 70 },
    note: '처음 3년·6만km까지는 용량 80%를 보장해요.',
    source: '포르쉐 코리아 차량 정보 안내',
  },
  volvo: {
    terms: { years: 8, km: 160_000 },
    source: '볼보자동차코리아 보증·전기차 안내, 출시 자료',
  },
  polestar: {
    terms: { years: 8, km: 160_000 },
    source: '폴스타 코리아 보증 및 서비스 안내',
    when: [{ models: ['polestar-4'], terms: { years: 8, km: 160_000, capacityPercent: 70 } }],
  },
  byd: {
    // 구동 배터리 8년 혹은 16만km, SOH 70% 이상. 인도일부터 센다
    terms: { years: 8, km: 160_000, capacityPercent: 70 },
    note: '차 주인이 바뀌어도 남은 보증은 차에 그대로 남아요.',
    source: 'BYD 코리아 보증 안내',
  },
  lexus: {
    // 전기차 리튬이온 배터리: 고장이거나 잔여 용량 70% 이하일 때 10년 또는 20만km
    terms: { years: 10, km: 200_000, capacityPercent: 70 },
    source: '렉서스코리아 보증 프로그램 안내, 출시 자료',
  },
  jeep: {
    // 어벤저: 국내 누리집에는 플러그인 하이브리드 배터리 조건만 있었다
    terms: null,
    source: '지프 코리아 누리집(순수 전기차 조건은 찾지 못함)',
  },
  cadillac: {
    // 리릭: 구동 모터 배터리 등 전기차 전용 부품 96개월 또는 16만km
    terms: { years: 8, km: 160_000 },
    source: '캐딜락 코리아 보증 안내',
  },
  peugeot: {
    terms: { years: 8, km: 160_000 },
    source: '푸조 코리아 플렉스 케어 안내',
  },
  jaguar: {
    terms: { years: 8, km: 160_000 },
    source: '재규어 I-PACE 국내 출시 자료',
  },
  nissan: {
    // 2세대 리프(2019~2020): 리튬이온 배터리 8년/10만km, 배터리 용량 8년/16만km
    terms: { years: 8, km: 100_000 },
    note: '배터리 용량은 8년·16만km까지 따로 보증해요. 한국닛산은 2020년에 판매를 끝내면서 서비스는 2028년까지 제공한다고 밝혔어요.',
    source: '한국닛산 2세대 리프 출시 자료, 고객 가이드북',
    // 1세대 리프(2014~2018)의 국내 조건은 확인하지 못했다
    when: [{ generations: ['ze0'], terms: null, note: null }],
  },
};

export interface EvChecklistItem {
  id: string;
  title: string;
  body: string;
  /** 직접 확인할 수 있는 공공 서비스 */
  link?: { label: string; site: string; url: string };
}

/** 중고 전기차를 사기 전에 확인할 것 */
export const EV_BUYING_CHECKLIST: EvChecklistItem[] = [
  {
    id: 'soh',
    title: '배터리 상태',
    body: '배터리 용량이 새것의 몇 %만큼 남았는지(SOH)가 중고 전기차의 값을 좌우해요. 제조사 서비스센터나 판매처에서 받은 배터리 진단 결과를 보여 달라고 하세요.',
  },
  {
    id: 'warranty',
    title: '보증서',
    body: '보증은 새 차로 처음 팔린 날부터 세요. 보증서에서 시작일을 확인하고, 처음 산 사람에게만 주는 조건은 아닌지도 살펴보세요.',
  },
  {
    id: 'recall',
    title: '리콜 조치',
    body: '배터리나 충전 장치가 리콜 대상이었다면 조치를 받았는지 확인하세요. 자동차리콜센터에서 차량번호나 차대번호로 조회할 수 있어요.',
    link: { label: '리콜 조회하기', site: '자동차리콜센터', url: 'https://www.car.go.kr' },
  },
  {
    id: 'damage',
    title: '침수·하부 손상',
    body: '배터리가 차 바닥에 있어 침수와 하부 충격에 약해요. 카히스토리에서 침수 이력을 무료로 조회하고(보험으로 처리한 사고만 나와요), 차 밑 배터리 덮개에 찍히거나 긁힌 곳이 없는지 살펴보세요.',
    link: { label: '침수 이력 조회하기', site: '카히스토리', url: 'https://www.carhistory.or.kr' },
  },
  {
    id: 'inspection',
    title: '성능·상태점검기록부',
    body: '매매업자에게서 살 때 받는 기록부에 고전원 전기장치 점검 칸이 있어요. 충전구 절연, 구동축전지 격리, 고전원 전기배선이 모두 양호인지 확인하세요.',
  },
  {
    id: 'charging',
    title: '충전 환경',
    body: '집이나 회사에서 완속 충전을 할 수 있는지 먼저 따져 보세요. 급속 충전에만 기대면 충전비가 더 들고 번거로워요.',
  },
];
