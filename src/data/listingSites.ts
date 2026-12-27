/**
 * '실제 매물 보기' 바로가기에 쓰는 표: 우리 차종 → 엔카·케이카 검색 화면의 조건.
 *
 * 두 서비스의 매물이나 가격은 담지 않는다. 검색 조건을 주소에 실으려면 그쪽 필터에 나오는 표기를
 * 그대로 써야 해서, 우리 차종에 해당하는 표기(엔카는 이름, 케이카는 검색어와 코드)만 적어 둔다.
 * 2026년 12월 27일에 두 서비스의 검색 필터와 대조했다. 그쪽 표기가 바뀌면 해당 줄을 고쳐야 한다
 * (확인 방법은 README 의 '실제 매물 보기' 참고).
 *
 * 카탈로그의 모든 차종이 이 표에 있어야 한다 — 테스트로 확인한다.
 */
import type { FuelType, MakerId } from '@/domain/types';

/** 엔카 검색 조건 */
export interface EncarQuery {
  /** 엔카에서 다른 브랜드 아래에 있을 때 그 브랜드 (예: 제네시스 BH·DH 는 '현대' 아래에 있다) */
  maker?: MakerId;
  /**
   * 모델 묶음들. 여러 개면 그중 하나에 해당하는 차를 모두 찾는다.
   * 문자열이면 묶음 전체, 배열이면 [묶음, 세부 모델…] 로 그 세부 모델만 찾는다.
   * 이름은 엔카 필터의 표기 그대로다(끝에 공백이 붙은 것도 있다).
   */
  groups: (string | string[])[];
  /**
   * 전기차만 찾는다. 우리 차종은 전기차뿐인데 엔카 묶음에 엔진차가 섞여 있을 때 적는다(예: 코나 일렉트릭).
   * 한 차종에 엔진차와 전기차가 함께 있는 경우(G80 등)는 적지 않아도 전기차를 고르면 자동으로 붙는다.
   */
  electric?: boolean;
}

/** 케이카 검색 조건. PC 화면은 검색어만, 휴대폰 화면은 코드를 주소로 받는다 */
export interface KcarQuery {
  /** PC 화면의 검색어 (케이카가 쓰는 제조사 이름 + 차종 이름) */
  words: string;
  /** 휴대폰 화면: 통째로 찾을 모델 묶음. '제조사코드,묶음코드' */
  groups?: string[];
  /** 휴대폰 화면: 묶음의 일부만 찾을 때의 세부 모델. '제조사코드,묶음코드,모델코드' */
  models?: string[];
}

/** 세대·연식·연료에 따라 조건이 달라지는 경우. 적힌 조건이 모두 맞을 때 적용한다 */
export interface ListingRuleOverride {
  generations?: string[];
  fromYear?: number;
  untilYear?: number;
  /** 고른 엔진·연료 구성의 연료 (예: 엔진차와 한 차종인 전기차) */
  fuels?: FuelType[];
  encar?: EncarQuery;
  kcar?: KcarQuery;
  /** 케이카 PC 화면의 검색어만 바꾼다 (이름이 바뀐 차) */
  kcarWords?: string;
}

export interface ListingRule {
  encar: EncarQuery;
  kcar: KcarQuery;
  /** 위에서부터 차례로 본다. 맞는 것이 여럿이면 뒤의 것이 앞의 것을 덮어쓴다 */
  when?: ListingRuleOverride[];
}

/** 엔카가 쓰는 제조사 이름과 국산(Y)·수입(N) 구분 */
export const ENCAR_MAKERS: Record<MakerId, { name: string; carType: 'Y' | 'N' }> = {
  hyundai: { name: '현대', carType: 'Y' },
  kia: { name: '기아', carType: 'Y' },
  genesis: { name: '제네시스', carType: 'Y' },
  kgm: { name: 'KG모빌리티(쌍용)', carType: 'Y' },
  renault: { name: '르노코리아(삼성)', carType: 'Y' },
  chevrolet: { name: '쉐보레(GM대우)', carType: 'Y' },
  bmw: { name: 'BMW', carType: 'N' },
  benz: { name: '벤츠', carType: 'N' },
  audi: { name: '아우디', carType: 'N' },
  volkswagen: { name: '폭스바겐', carType: 'N' },
  tesla: { name: '테슬라', carType: 'N' },
  volvo: { name: '볼보', carType: 'N' },
  mini: { name: '미니', carType: 'N' },
  porsche: { name: '포르쉐', carType: 'N' },
  lexus: { name: '렉서스', carType: 'N' },
  toyota: { name: '도요타', carType: 'N' },
  honda: { name: '혼다', carType: 'N' },
  landrover: { name: '랜드로버', carType: 'N' },
  jeep: { name: '지프', carType: 'N' },
  ford: { name: '포드', carType: 'N' },
  lincoln: { name: '링컨', carType: 'N' },
  cadillac: { name: '캐딜락', carType: 'N' },
  peugeot: { name: '푸조', carType: 'N' },
  byd: { name: 'BYD', carType: 'N' },
  polestar: { name: '폴스타', carType: 'N' },
  jaguar: { name: '재규어', carType: 'N' },
  maserati: { name: '마세라티', carType: 'N' },
  nissan: { name: '닛산', carType: 'N' },
  infiniti: { name: '인피니티', carType: 'N' },
};

/** 차종 id → 검색 조건 */
export const LISTING_RULES: Record<string, ListingRule> = {
  // ── 현대 ──
  casper: { encar: { groups: ['캐스퍼'] }, kcar: { words: '현대 캐스퍼', groups: ['001,067'] } },
  'casper-electric': { encar: { groups: ['캐스퍼'], electric: true }, kcar: { words: '현대 캐스퍼 일렉트릭', models: ['001,067,219'] } },
  accent: { encar: { groups: ['엑센트'] }, kcar: { words: '현대 엑센트', groups: ['001,022'] } },
  avante: { encar: { groups: ['아반떼'] }, kcar: { words: '현대 아반떼', groups: ['001,019'] } },
  i30: { encar: { groups: ['i30'] }, kcar: { words: '현대 i30', groups: ['001,001'] } },
  veloster: { encar: { groups: ['벨로스터'] }, kcar: { words: '현대 벨로스터', groups: ['001,048'] } },
  ioniq: {
    encar: { groups: ['아이오닉'] },
    kcar: { words: '현대 아이오닉', models: ['001,053,138', '001,053,164', '001,053,139', '001,053,161', '001,053,165', '001,053,172'] },
    when: [
      { fuels: ['hybrid'], kcar: { words: '현대 아이오닉 하이브리드', models: ['001,053,138', '001,053,164', '001,053,161', '001,053,165'] } },
      { fuels: ['ev'], kcar: { words: '현대 아이오닉 일렉트릭', models: ['001,053,139', '001,053,172'] } },
    ],
  },
  sonata: { encar: { groups: ['쏘나타'] }, kcar: { words: '현대 쏘나타', groups: ['001,018'] } },
  i40: { encar: { groups: ['i40'] }, kcar: { words: '현대 i40', groups: ['001,049'] } },
  grandeur: { encar: { groups: ['그랜저'] }, kcar: { words: '현대 그랜저', groups: ['001,004'] } },
  aslan: { encar: { groups: ['아슬란'] }, kcar: { words: '현대 아슬란', groups: ['001,051'] } },
  equus: { encar: { groups: ['에쿠스'] }, kcar: { words: '현대 에쿠스', groups: ['001,021'] } },
  'genesis-coupe': { encar: { groups: [['제네시스', '제네시스 쿠페', '더 뉴 제네시스 쿠페']] }, kcar: { words: '현대 제네시스 쿠페', models: ['001,025,093', '001,025,112'] } },
  venue: { encar: { groups: ['베뉴'] }, kcar: { words: '현대 베뉴', groups: ['001,059'] } },
  kona: { encar: { groups: ['코나'] }, kcar: { words: '현대 코나', groups: ['001,055'] } },
  'kona-electric': { encar: { groups: ['코나'], electric: true }, kcar: { words: '현대 코나 일렉트릭', models: ['001,055,152', '001,055,205'] } },
  tucson: { encar: { groups: ['투싼'] }, kcar: { words: '현대 투싼', groups: ['001,032'] } },
  santafe: { encar: { groups: ['싼타페'] }, kcar: { words: '현대 싼타페', groups: ['001,017'] } },
  maxcruz: { encar: { groups: ['맥스크루즈'] }, kcar: { words: '현대 맥스크루즈', groups: ['001,050'] } },
  veracruz: { encar: { groups: ['베라크루즈'] }, kcar: { words: '현대 베라크루즈', groups: ['001,011'] } },
  palisade: { encar: { groups: ['팰리세이드'] }, kcar: { words: '현대 팰리세이드', groups: ['001,058'] } },
  staria: { encar: { groups: ['스타리아'] }, kcar: { words: '현대 스타리아', groups: ['001,063'] } },
  ioniq5: { encar: { groups: ['아이오닉5'] }, kcar: { words: '현대 아이오닉 5', models: ['001,053,186', '001,053,216', '001,053,210'] } },
  ioniq6: { encar: { groups: ['아이오닉6'] }, kcar: { words: '현대 아이오닉 6', models: ['001,053,198', '001,053,225', '001,053,226'] } },
  ioniq9: { encar: { groups: ['아이오닉9'] }, kcar: { words: '현대 아이오닉 9', models: ['001,053,223'] } },
  // ── 기아 ──
  morning: { encar: { groups: ['모닝'] }, kcar: { words: '기아 모닝', groups: ['002,013'] } },
  ray: { encar: { groups: ['레이'] }, kcar: { words: '기아 레이', groups: ['002,058'] } },
  'ray-ev': { encar: { groups: ['레이'], electric: true }, kcar: { words: '기아 레이 EV', models: ['002,058,153', '002,058,187'] } },
  pride: { encar: { groups: ['프라이드'] }, kcar: { words: '기아 프라이드', groups: ['002,053'] } },
  forte: { encar: { groups: ['포르테'] }, kcar: { words: '기아 포르테', groups: ['002,051'] } },
  k3: { encar: { groups: ['K3'] }, kcar: { words: '기아 K3', groups: ['002,060'] } },
  soul: { encar: { groups: ['쏘울'] }, kcar: { words: '기아 쏘울', groups: ['002,028'] } },
  'soul-ev': { encar: { groups: ['쏘울'], electric: true }, kcar: { words: '기아 쏘울 EV', models: ['002,028,112', '002,028,148'] } },
  k5: { encar: { groups: ['K5'] }, kcar: { words: '기아 K5', groups: ['002,001'] } },
  stinger: { encar: { groups: ['스팅어'] }, kcar: { words: '기아 스팅어', groups: ['002,062'] } },
  k7: { encar: { groups: ['K7'] }, kcar: { words: '기아 K7', groups: ['002,002'] } },
  k8: { encar: { groups: ['K8'] }, kcar: { words: '기아 K8', groups: ['002,066'] } },
  k9: { encar: { groups: ['K9'] }, kcar: { words: '기아 K9', groups: ['002,059'] } },
  stonic: { encar: { groups: ['스토닉'] }, kcar: { words: '기아 스토닉', groups: ['002,063'] } },
  niro: { encar: { groups: ['니로'] }, kcar: { words: '기아 니로', groups: ['002,061'] } },
  'niro-ev': { encar: { groups: ['니로'], electric: true }, kcar: { words: '기아 니로 EV', models: ['002,061,140', '002,061,179'] } },
  seltos: { encar: { groups: ['셀토스'] }, kcar: { words: '기아 셀토스', groups: ['002,065'] } },
  sportage: { encar: { groups: ['스포티지'] }, kcar: { words: '기아 스포티지', groups: ['002,025'] } },
  sorento: { encar: { groups: ['쏘렌토'] }, kcar: { words: '기아 쏘렌토', groups: ['002,027'] } },
  mohave: { encar: { groups: ['모하비'] }, kcar: { words: '기아 모하비', groups: ['002,015'] } },
  carens: { encar: { groups: ['카렌스'] }, kcar: { words: '기아 카렌스', groups: ['002,037'] } },
  carnival: { encar: { groups: ['카니발'] }, kcar: { words: '기아 카니발', groups: ['002,036'] } },
  ev3: { encar: { groups: ['EV3'] }, kcar: { words: '기아 EV3', groups: ['002,069'] } },
  ev4: { encar: { groups: ['EV4'] }, kcar: { words: '기아 EV4', groups: ['002,071'] } },
  ev5: { encar: { groups: ['EV5'] }, kcar: { words: '기아 EV5', groups: ['002,073'] } },
  ev6: { encar: { groups: ['EV6'] }, kcar: { words: '기아 EV6', groups: ['002,067'] } },
  ev9: { encar: { groups: ['EV9'] }, kcar: { words: '기아 EV9', groups: ['002,068'] } },
  tasman: { encar: { groups: ['타스만'] }, kcar: { words: '기아 타스만', groups: ['002,070'] } },
  // ── 제네시스 ──
  g70: { encar: { groups: ['G70'] }, kcar: { words: '제네시스 G70', groups: ['007,003'] } },
  g80: {
    encar: { groups: ['G80'] },
    kcar: { words: '제네시스 G80', groups: ['007,002'] },
    when: [
      { generations: ['bh'], encar: { maker: 'hyundai', groups: [['제네시스', '제네시스']] }, kcar: { words: '현대 제네시스', models: ['001,025,088'] } },
      { generations: ['dh'], encar: { maker: 'hyundai', groups: [['제네시스', '제네시스 DH']] }, kcar: { words: '현대 제네시스 DH', models: ['001,025,124'] } },
      { generations: ['rg3'], fuels: ['ev'], kcar: { words: '제네시스 G80 일렉트리파이드', models: ['007,002,010'] } },
    ],
  },
  g90: {
    encar: { groups: ['G90'] },
    kcar: { words: '제네시스 G90', groups: ['007,004'] },
    when: [
      { generations: ['hi'], encar: { groups: ['EQ900'] }, kcar: { words: '제네시스 EQ900', groups: ['007,001'] } },
    ],
  },
  gv60: { encar: { groups: ['GV60'] }, kcar: { words: '제네시스 GV60', groups: ['007,007'] } },
  gv70: {
    encar: { groups: ['GV70'] },
    kcar: { words: '제네시스 GV70', groups: ['007,006'] },
    when: [
      { fuels: ['ev'], kcar: { words: '제네시스 eGV70', models: ['007,006,013'] } },
    ],
  },
  gv80: { encar: { groups: ['GV80'] }, kcar: { words: '제네시스 GV80', groups: ['007,005'] } },
  gv90: { encar: { groups: ['GV90'] }, kcar: { words: '제네시스 GV90', groups: ['007,008'] } },
  // ── KG모빌리티 ──
  tivoli: { encar: { groups: ['티볼리'] }, kcar: { words: 'KGM 티볼리', groups: ['004,012'] } },
  korando: {
    encar: { groups: [['코란도', '코란도 C', '뉴코란도 C', '뉴 스타일 코란도 C', '뷰티풀 코란도']] },
    kcar: { words: 'KGM 코란도', models: ['004,011,099', '004,011,106', '004,011,110', '004,011,115'] },
    when: [
      { generations: ['c200'], kcarWords: 'KGM 코란도 C' },
    ],
  },
  'korando-ev': {
    encar: { groups: ['코란도'], electric: true },
    kcar: { words: 'KGM 코란도 EV', models: ['004,011,120', '004,011,129'] },
    when: [
      { untilYear: 2023, kcarWords: 'KGM 코란도 이모션' },
    ],
  },
  torres: { encar: { groups: ['토레스'] }, kcar: { words: 'KGM 토레스', groups: ['004,013'] } },
  'torres-evx': { encar: { groups: ['토레스'], electric: true }, kcar: { words: 'KGM 토레스 EVX', models: ['004,013,123'] } },
  actyon: { encar: { groups: [['액티언', '액티언', '액티언 2세대']] }, kcar: { words: 'KGM 액티언', models: ['004,006,017', '004,006,130', '004,006,135'] } },
  rexton: {
    encar: { groups: [['렉스턴', '렉스턴 W', 'G4 렉스턴', '올 뉴 렉스턴', '렉스턴 뉴 아레나']] },
    kcar: { words: 'KGM 렉스턴', models: ['004,003,103', '004,003,111', '004,003,117', '004,003,122'] },
    when: [
      { generations: ['y290'], kcarWords: 'KGM 렉스턴 W' },
      { generations: ['y400'], kcarWords: 'KGM G4 렉스턴' },
      { generations: ['y450'], kcarWords: 'KGM 올 뉴 렉스턴' },
      { generations: ['y450'], fromYear: 2023, kcarWords: 'KGM 렉스턴 뉴 아레나' },
    ],
  },
  'korando-turismo': { encar: { groups: [['코란도', '코란도 투리스모']] }, kcar: { words: 'KGM 코란도 투리스모', models: ['004,011,105'] } },
  'chairman-w': { encar: { groups: [['체어맨', '체어맨 W', '뉴체어맨 W']] }, kcar: { words: 'KGM 체어맨 W', models: ['004,008,022', '004,008,100'] } },
  'korando-sports': {
    encar: { groups: [['코란도', '코란도 스포츠', '더 뉴 코란도 스포츠']] },
    kcar: { words: 'KGM 코란도 스포츠', models: ['004,011,102', '004,011,109'] },
    when: [
      { generations: ['q100'], encar: { groups: [['액티언', '액티언 스포츠']] }, kcar: { words: 'KGM 액티언 스포츠', models: ['004,006,019'] } },
    ],
  },
  'rexton-sports': {
    encar: { groups: [['렉스턴', '렉스턴 스포츠', '렉스턴 스포츠 칸', '더 뉴 렉스턴 스포츠', '더 뉴 렉스턴 스포츠 칸'], ['무쏘', '무쏘 스포츠 (Q260)', '무쏘 스포츠 칸 (Q261)']] },
    kcar: { words: 'KGM 렉스턴 스포츠', models: ['004,003,113', '004,003,114', '004,003,118', '004,003,119', '004,003,126', '004,003,127', '004,005,133', '004,005,132'] },
    when: [
      { fromYear: 2025, kcarWords: 'KGM 무쏘 Q250' },
    ],
  },
  musso: { encar: { groups: [['무쏘', '무쏘 (Q300)']] }, kcar: { words: 'KGM 무쏘 Q300', models: ['004,005,136'] } },
  'musso-ev': { encar: { groups: ['무쏘'], electric: true }, kcar: { words: 'KGM 무쏘 EV', models: ['004,005,131'] } },
  // ── 르노코리아 ──
  sm3: { encar: { groups: ['SM3'] }, kcar: { words: '르노코리아 SM3', groups: ['005,001'] } },
  sm5: { encar: { groups: ['SM5'] }, kcar: { words: '르노코리아 SM5', groups: ['005,002'] } },
  sm6: { encar: { groups: ['SM6'] }, kcar: { words: '르노코리아 SM6', groups: ['005,010'] } },
  sm7: { encar: { groups: ['SM7'] }, kcar: { words: '르노코리아 SM7', groups: ['005,003'] } },
  clio: { encar: { groups: ['클리오'] }, kcar: { words: '르노코리아 클리오', groups: ['005,013'] } },
  zoe: { encar: { groups: ['조에'] }, kcar: { words: '르노코리아 조에', groups: ['005,017'] } },
  qm3: { encar: { groups: ['QM3'] }, kcar: { words: '르노코리아 QM3', groups: ['005,009'] } },
  captur: { encar: { groups: ['캡처'] }, kcar: { words: '르노코리아 캡처', groups: ['005,016'] } },
  xm3: {
    encar: { groups: ['XM3', '아르카나'] },
    kcar: { words: '르노코리아 XM3', groups: ['005,015', '005,018'] },
    when: [
      { fromYear: 2024, kcarWords: '르노코리아 아르카나' },
    ],
  },
  qm5: { encar: { groups: ['QM5'] }, kcar: { words: '르노코리아 QM5', groups: ['005,004'] } },
  qm6: { encar: { groups: ['QM6'] }, kcar: { words: '르노코리아 QM6', groups: ['005,011'] } },
  'grand-koleos': { encar: { groups: ['그랑 콜레오스'] }, kcar: { words: '르노코리아 그랑 콜레오스', groups: ['005,019'] } },
  filante: { encar: { groups: ['필랑트'] }, kcar: { words: '르노코리아 필랑트', groups: ['005,021'] } },
  scenic: { encar: { groups: ['세닉'] }, kcar: { words: '르노코리아 세닉', groups: ['005,020'] } },
  // ── 쉐보레 ──
  spark: { encar: { groups: ['스파크'] }, kcar: { words: '쉐보레 스파크', groups: ['003,043'] } },
  aveo: { encar: { groups: ['아베오'] }, kcar: { words: '쉐보레 아베오', groups: ['003,042'] } },
  cruze: {
    encar: { groups: ['크루즈'] },
    kcar: { words: '쉐보레 크루즈', groups: ['003,041'] },
    when: [
      { generations: ['j300-lp'], encar: { groups: [['라세티', '라세티 프리미어']] }, kcar: { words: '쉐보레 라세티 프리미어', models: ['003,008,065'] } },
    ],
  },
  malibu: { encar: { groups: ['말리부'] }, kcar: { words: '쉐보레 말리부', groups: ['003,046'] } },
  impala: { encar: { groups: ['임팔라'] }, kcar: { words: '쉐보레 임팔라', groups: ['003,049'] } },
  camaro: { encar: { groups: ['카마로'] }, kcar: { words: '쉐보레 카마로', groups: ['003,044'] } },
  'bolt-ev': { encar: { groups: ['볼트 EV', '볼트 EUV'] }, kcar: { words: '쉐보레 볼트', groups: ['003,051', '003,056'] } },
  trax: { encar: { groups: [['트랙스', '트랙스', '더 뉴 트랙스']] }, kcar: { words: '쉐보레 트랙스', models: ['003,048,082', '003,048,092'] } },
  trailblazer: { encar: { groups: ['트레일블레이저'] }, kcar: { words: '쉐보레 트레일블레이저', groups: ['003,055'] } },
  'trax-crossover': { encar: { groups: [['트랙스', '트랙스 크로스오버']] }, kcar: { words: '쉐보레 트랙스 크로스오버', models: ['003,048,108'] } },
  orlando: { encar: { groups: ['올란도'] }, kcar: { words: '쉐보레 올란도', groups: ['003,040'] } },
  captiva: { encar: { groups: ['캡티바'] }, kcar: { words: '쉐보레 캡티바', groups: ['003,045'] } },
  equinox: { encar: { groups: ['이쿼녹스'] }, kcar: { words: '쉐보레 이쿼녹스', groups: ['003,052'] } },
  traverse: { encar: { groups: ['트래버스'] }, kcar: { words: '쉐보레 트래버스', groups: ['003,054'] } },
  tahoe: { encar: { groups: ['타호'] }, kcar: { words: '쉐보레 타호', groups: ['003,057'] } },
  colorado: { encar: { groups: ['콜로라도'] }, kcar: { words: '쉐보레 콜로라도', groups: ['003,053'] } },
  // ── BMW ──
  'bmw-1': { encar: { groups: ['1시리즈'] }, kcar: { words: 'BMW 1시리즈', groups: ['012,001'] } },
  'bmw-2gc': { encar: { groups: [['2시리즈', '2시리즈 그란쿠페 (F44)', '2시리즈 그란쿠페 (F74)']] }, kcar: { words: 'BMW 2시리즈 그란쿠페', models: ['012,018,072', '012,018,104'] } },
  'bmw-2at': { encar: { groups: [['2시리즈', '2시리즈 액티브 투어러 (F45)', '2시리즈 액티브 투어러 (U06)']] }, kcar: { words: 'BMW 2시리즈 액티브 투어러', models: ['012,018,034', '012,018,090'] } },
  'bmw-3': { encar: { groups: ['3시리즈'] }, kcar: { words: 'BMW 3시리즈', groups: ['012,002'] } },
  'bmw-3gt': { encar: { groups: [['그란투리스모 (GT)', '3시리즈 GT (F34)']] }, kcar: { words: 'BMW 3시리즈 GT', models: ['012,015,029'] } },
  'bmw-4': { encar: { groups: ['4시리즈'] }, kcar: { words: 'BMW 4시리즈', groups: ['012,017'] } },
  'bmw-5': { encar: { groups: ['5시리즈'] }, kcar: { words: 'BMW 5시리즈', groups: ['012,003'] } },
  'bmw-5gt': { encar: { groups: [['그란투리스모 (GT)', '5시리즈 GT (F07)']] }, kcar: { words: 'BMW 5시리즈 GT', models: ['012,015,026'] } },
  'bmw-6gt': { encar: { groups: [['그란투리스모 (GT)', '6시리즈 GT (G32)']] }, kcar: { words: 'BMW 6시리즈 GT', models: ['012,015,061'] } },
  'bmw-7': { encar: { groups: ['7시리즈'] }, kcar: { words: 'BMW 7시리즈', groups: ['012,005'] } },
  'bmw-z4': { encar: { groups: ['Z4'] }, kcar: { words: 'BMW Z4', groups: ['012,009'] } },
  'bmw-x1': { encar: { groups: ['X1'] }, kcar: { words: 'BMW X1', groups: ['012,014'] } },
  'bmw-x2': { encar: { groups: ['X2'] }, kcar: { words: 'BMW X2', groups: ['012,031'] } },
  'bmw-x3': { encar: { groups: ['X3'] }, kcar: { words: 'BMW X3', groups: ['012,007'] } },
  'bmw-x4': { encar: { groups: ['X4'] }, kcar: { words: 'BMW X4', groups: ['012,020'] } },
  'bmw-x5': { encar: { groups: ['X5'] }, kcar: { words: 'BMW X5', groups: ['012,008'] } },
  'bmw-x6': { encar: { groups: ['X6'] }, kcar: { words: 'BMW X6', groups: ['012,011'] } },
  'bmw-x7': { encar: { groups: ['X7'] }, kcar: { words: 'BMW X7', groups: ['012,032'] } },
  'bmw-i3': { encar: { groups: ['i3'] }, kcar: { words: 'BMW i3', groups: ['012,019'] } },
  'bmw-i4': { encar: { groups: ['i4'] }, kcar: { words: 'BMW i4', groups: ['012,038'] } },
  'bmw-i5': { encar: { groups: ['i5'] }, kcar: { words: 'BMW i5', groups: ['012,042'] } },
  'bmw-i7': { encar: { groups: ['i7'] }, kcar: { words: 'BMW i7', groups: ['012,039'] } },
  'bmw-ix1': { encar: { groups: ['iX1'] }, kcar: { words: 'BMW iX1', groups: ['012,040'] } },
  'bmw-ix3': { encar: { groups: ['iX3'] }, kcar: { words: 'BMW iX3', groups: ['012,036'] } },
  'bmw-ix': { encar: { groups: ['iX'] }, kcar: { words: 'BMW iX', groups: ['012,037'] } },
  // ── 벤츠 ──
  'benz-a': { encar: { groups: ['A-클래스'] }, kcar: { words: '벤츠 A-클래스', groups: ['013,029'] } },
  'benz-cla': { encar: { groups: ['CLA-클래스'] }, kcar: { words: '벤츠 CLA', groups: ['013,031'] } },
  'benz-c': { encar: { groups: ['C-클래스'] }, kcar: { words: '벤츠 C-클래스', groups: ['013,001'] } },
  'benz-e': { encar: { groups: ['E-클래스'] }, kcar: { words: '벤츠 E-클래스', groups: ['013,004'] } },
  'benz-cls': { encar: { groups: ['CLS-클래스'] }, kcar: { words: '벤츠 CLS', groups: ['013,003'] } },
  'benz-s': { encar: { groups: ['S-클래스'] }, kcar: { words: '벤츠 S-클래스', groups: ['013,005'] } },
  'benz-gla': { encar: { groups: ['GLA-클래스'] }, kcar: { words: '벤츠 GLA', groups: ['013,032'] } },
  'benz-glb': { encar: { groups: ['GLB-클래스'] }, kcar: { words: '벤츠 GLB', groups: ['013,038'] } },
  'benz-glk': { encar: { groups: ['GLK-클래스'] }, kcar: { words: '벤츠 GLK', groups: ['013,024'] } },
  'benz-glc': { encar: { groups: ['GLC-클래스'] }, kcar: { words: '벤츠 GLC', groups: ['013,034'] } },
  'benz-gle': {
    encar: { groups: ['GLE-클래스'] },
    kcar: { words: '벤츠 GLE', groups: ['013,035'] },
    when: [
      { generations: ['w166m'], encar: { groups: ['M-클래스'] }, kcar: { words: '벤츠 M-클래스', groups: ['013,008'] } },
    ],
  },
  'benz-gls': {
    encar: { groups: ['GLS-클래스'] },
    kcar: { words: '벤츠 GLS', groups: ['013,037'] },
    when: [
      { generations: ['x166'], encar: { groups: ['GL-클래스', 'GLS-클래스'] }, kcar: { words: '벤츠 GLS', groups: ['013,022', '013,037'] } },
      { generations: ['x166'], untilYear: 2015, kcarWords: '벤츠 GL-클래스' },
    ],
  },
  'benz-g': { encar: { groups: ['G-클래스'] }, kcar: { words: '벤츠 G-클래스', groups: ['013,013'] } },
  'benz-eqa': { encar: { groups: ['EQA'] }, kcar: { words: '벤츠 EQA', groups: ['013,040'] } },
  'benz-eqb': { encar: { groups: ['EQB'] }, kcar: { words: '벤츠 EQB', groups: ['013,042'] } },
  'benz-eqc': { encar: { groups: ['EQC'] }, kcar: { words: '벤츠 EQC', groups: ['013,039'] } },
  'benz-eqe': { encar: { groups: [['EQE', 'EQE V295']] }, kcar: { words: '벤츠 EQE V295', models: ['013,044,098'] } },
  'benz-eqe-suv': { encar: { groups: [['EQE', 'EQE SUV X294']] }, kcar: { words: '벤츠 EQE SUV', models: ['013,044,102'] } },
  'benz-eqs': { encar: { groups: [['EQS', 'EQS V297']] }, kcar: { words: '벤츠 EQS V297', models: ['013,041,095'] } },
  'benz-eqs-suv': { encar: { groups: [['EQS', 'EQS SUV X296']] }, kcar: { words: '벤츠 EQS SUV', models: ['013,041,099'] } },
  // ── 아우디 ──
  'audi-a3': { encar: { groups: ['A3'] }, kcar: { words: '아우디 A3', groups: ['011,001'] } },
  'audi-a4': { encar: { groups: ['A4'] }, kcar: { words: '아우디 A4', groups: ['011,002'] } },
  'audi-a5': { encar: { groups: ['A5'] }, kcar: { words: '아우디 A5', groups: ['011,021'] } },
  'audi-a6': { encar: { groups: ['A6'] }, kcar: { words: '아우디 A6', groups: ['011,004'] } },
  'audi-a7': { encar: { groups: ['A7'] }, kcar: { words: '아우디 A7', groups: ['011,025'] } },
  'audi-a8': { encar: { groups: ['A8'] }, kcar: { words: '아우디 A8', groups: ['011,003'] } },
  'audi-q2': { encar: { groups: ['Q2'] }, kcar: { words: '아우디 Q2', groups: ['011,035'] } },
  'audi-q3': { encar: { groups: ['Q3'] }, kcar: { words: '아우디 Q3', groups: ['011,026'] } },
  'audi-q4': { encar: { groups: ['Q4 e-트론'] }, kcar: { words: '아우디 Q4 e-트론', groups: ['011,039'] } },
  'audi-q5': { encar: { groups: ['Q5'] }, kcar: { words: '아우디 Q5', groups: ['011,020'] } },
  'audi-q6': { encar: { groups: ['Q6 e-트론'] }, kcar: { words: '아우디 Q6 e-트론', groups: ['011,044'] } },
  'audi-q7': { encar: { groups: ['Q7'] }, kcar: { words: '아우디 Q7', groups: ['011,013'] } },
  'audi-q8': { encar: { groups: ['Q8'] }, kcar: { words: '아우디 Q8', groups: ['011,034'] } },
  'audi-etron': {
    encar: { groups: ['e-트론'] },
    kcar: { words: '아우디 e-트론', groups: ['011,036'] },
    when: [
      { generations: ['ge-fl'], encar: { groups: ['Q8 e-트론'] }, kcar: { words: '아우디 Q8 e-트론', groups: ['011,042'] } },
    ],
  },
  // ── 폭스바겐 ──
  'vw-polo': { encar: { groups: ['폴로'] }, kcar: { words: '폭스바겐 폴로', groups: ['014,015'] } },
  'vw-golf': { encar: { groups: ['골프'] }, kcar: { words: '폭스바겐 골프', groups: ['014,007'] } },
  'vw-beetle': { encar: { groups: ['비틀'] }, kcar: { words: '폭스바겐 비틀', groups: ['014,003'] } },
  'vw-jetta': { encar: { groups: ['제타'] }, kcar: { words: '폭스바겐 제타', groups: ['014,004'] } },
  'vw-passat': { encar: { groups: ['파사트'] }, kcar: { words: '폭스바겐 파사트', groups: ['014,006'] } },
  'vw-cc': { encar: { groups: ['CC'] }, kcar: { words: '폭스바겐 CC', groups: ['014,001'] } },
  'vw-arteon': { encar: { groups: ['아테온'] }, kcar: { words: '폭스바겐 아테온', groups: ['014,019'] } },
  'vw-troc': { encar: { groups: ['티록'] }, kcar: { words: '폭스바겐 T-Roc', groups: ['014,020'] } },
  'vw-tiguan': { encar: { groups: ['티구안'] }, kcar: { words: '폭스바겐 티구안', groups: ['014,002'] } },
  'vw-id4': { encar: { groups: ['ID.4'] }, kcar: { words: '폭스바겐 ID.4', models: ['014,022,044'] } },
  'vw-touareg': { encar: { groups: ['투아렉'] }, kcar: { words: '폭스바겐 투아렉', groups: ['014,005'] } },
  'vw-atlas': { encar: { groups: ['아틀라스'] }, kcar: { words: '폭스바겐 아틀라스', groups: ['014,021'] } },
  // ── 테슬라 ──
  'tesla-3': { encar: { groups: ['모델 3'] }, kcar: { words: '테슬라 모델 3', groups: ['087,003'] } },
  'tesla-y': { encar: { groups: ['모델 Y'] }, kcar: { words: '테슬라 모델 Y', groups: ['087,004'] } },
  'tesla-s': { encar: { groups: ['모델 S'] }, kcar: { words: '테슬라 모델 S', groups: ['087,001'] } },
  'tesla-x': { encar: { groups: ['모델 X'] }, kcar: { words: '테슬라 모델 X', groups: ['087,002'] } },
  // ── 볼보 ──
  'volvo-v40': { encar: { groups: ['V40'] }, kcar: { words: '볼보 V40', groups: ['017,020'] } },
  'volvo-s60': { encar: { groups: ['S60'] }, kcar: { words: '볼보 S60', groups: ['017,009'] } },
  'volvo-s90': { encar: { groups: ['S90'] }, kcar: { words: '볼보 S90', groups: ['017,015'] } },
  'volvo-v60cc': { encar: { groups: [['V60', 'V60 크로스컨트리', 'V60 크로스컨트리 2세대']] }, kcar: { words: '볼보 V60 크로스컨트리', models: ['017,017,022', '017,017,029'] } },
  'volvo-v90cc': { encar: { groups: ['V90'] }, kcar: { words: '볼보 V90 크로스컨트리', groups: ['017,022'] } },
  'volvo-xc40': { encar: { groups: [['XC40', 'XC40']] }, kcar: { words: '볼보 XC40', models: ['017,023,027'] } },
  'volvo-xc40-ev': {
    encar: { groups: [['XC40', 'XC40 리차지'], 'EX40'] },
    kcar: { words: '볼보 XC40 리차지', groups: ['017,026'], models: ['017,023,031'] },
    when: [
      { fromYear: 2025, kcarWords: '볼보 EX40' },
    ],
  },
  'volvo-c40': { encar: { groups: ['C40'] }, kcar: { words: '볼보 C40', groups: ['017,024'] } },
  'volvo-ex30': { encar: { groups: ['EX30'] }, kcar: { words: '볼보 EX30', groups: ['017,025'] } },
  'volvo-xc60': { encar: { groups: ['XC60'] }, kcar: { words: '볼보 XC60', groups: ['017,016'] } },
  'volvo-xc90': { encar: { groups: ['XC90'] }, kcar: { words: '볼보 XC90', groups: ['017,010'] } },
  'volvo-ex90': { encar: { groups: ['EX90'] }, kcar: { words: '볼보 EX90', groups: ['017,027'] } },
  // ── 미니 ──
  'mini-cooper': { encar: { groups: ['쿠퍼'] }, kcar: { words: '미니 쿠퍼', groups: ['054,001'] } },
  'mini-electric': { encar: { groups: [['쿠퍼', '쿠퍼 일렉트릭', '쿠퍼 일렉트릭 4세대']] }, kcar: { words: '미니 일렉트릭', models: ['054,013,149', '054,013,157'] } },
  'mini-clubman': { encar: { groups: ['클럽맨'] }, kcar: { words: '미니 클럽맨', groups: ['054,002'] } },
  'mini-countryman': {
    encar: { groups: ['컨트리맨'] },
    kcar: { words: '미니 컨트리맨', groups: ['054,003'] },
    when: [
      { fuels: ['ev'], kcar: { words: '미니 컨트리맨 일렉트릭', models: ['054,013,158'] } },
    ],
  },
  'mini-aceman': { encar: { groups: ['에이스맨'] }, kcar: { words: '미니 에이스맨', models: ['054,013,159'] } },
  // ── 포르쉐 ──
  'porsche-718': {
    encar: { groups: ['718'] },
    kcar: { words: '포르쉐 718', groups: ['015,014'] },
    when: [
      { generations: ['981'], encar: { groups: ['박스터', '카이맨'] }, kcar: { words: '포르쉐 박스터', groups: ['015,005', '015,003'] } },
    ],
  },
  'porsche-911': { encar: { groups: ['911'] }, kcar: { words: '포르쉐 911', groups: ['015,001'] } },
  'porsche-panamera': { encar: { groups: ['파나메라'] }, kcar: { words: '포르쉐 파나메라', groups: ['015,004'] } },
  'porsche-taycan': { encar: { groups: ['타이칸'] }, kcar: { words: '포르쉐 타이칸', groups: ['015,016'] } },
  'porsche-macan': { encar: { groups: [['마칸', '마칸']] }, kcar: { words: '포르쉐 마칸', models: ['015,013,013'] } },
  'porsche-macan-ev': { encar: { groups: [['마칸', '마칸 EV']] }, kcar: { words: '포르쉐 마칸 일렉트릭', models: ['015,013,027'] } },
  'porsche-cayenne': { encar: { groups: ['카이엔'] }, kcar: { words: '포르쉐 카이엔', groups: ['015,002'] } },
  // ── 렉서스 ──
  'lexus-ct': { encar: { groups: ['CT200h'] }, kcar: { words: '렉서스 CT200h', groups: ['035,009'] } },
  'lexus-is': { encar: { groups: ['IS'] }, kcar: { words: '렉서스 IS', groups: ['035,003'] } },
  'lexus-es': { encar: { groups: ['ES'] }, kcar: { words: '렉서스 ES', groups: ['035,001'] } },
  'lexus-gs': { encar: { groups: ['GS'] }, kcar: { words: '렉서스 GS', groups: ['035,002'] } },
  'lexus-ls': { encar: { groups: ['LS'] }, kcar: { words: '렉서스 LS', groups: ['035,004'] } },
  'lexus-ux': { encar: { groups: ['UX'] }, kcar: { words: '렉서스 UX', groups: ['035,016'] } },
  'lexus-nx': { encar: { groups: ['NX'] }, kcar: { words: '렉서스 NX', groups: ['035,013'] } },
  'lexus-rx': { encar: { groups: ['RX'] }, kcar: { words: '렉서스 RX', groups: ['035,005'] } },
  'lexus-lm': { encar: { groups: ['LM'] }, kcar: { words: '렉서스 LM', groups: ['035,018'] } },
  // ── 토요타 ──
  'toyota-prius-c': { encar: { groups: [['프리우스', '프리우스 C']] }, kcar: { words: '도요타 프리우스 C', models: ['031,022,066'] } },
  'toyota-prius': { encar: { groups: [['프리우스', '프리우스', '프리우스 4세대', '프리우스 5세대']] }, kcar: { words: '도요타 프리우스', models: ['031,022,022', '031,022,058', '031,022,074'] } },
  'toyota-86': {
    encar: { groups: ['86'] },
    kcar: { words: '도요타 86', groups: ['031,047'] },
    when: [
      { generations: ['zn8'], kcarWords: '도요타 GR86' },
    ],
  },
  'toyota-camry': { encar: { groups: ['캠리'] }, kcar: { words: '도요타 캠리', groups: ['031,001'] } },
  'toyota-avalon': { encar: { groups: ['아발론'] }, kcar: { words: '도요타 아발론', groups: ['031,002'] } },
  'toyota-crown': { encar: { groups: ['크라운'] }, kcar: { words: '도요타 크라운', groups: ['031,020'] } },
  'toyota-rav4': { encar: { groups: ['RAV4'] }, kcar: { words: '도요타 RAV4', groups: ['031,008'] } },
  'toyota-highlander': { encar: { groups: ['하이랜더'] }, kcar: { words: '도요타 하이랜더', groups: ['031,035'] } },
  'toyota-sienna': { encar: { groups: ['시에나'] }, kcar: { words: '도요타 시에나', groups: ['031,029'] } },
  'toyota-alphard': { encar: { groups: ['알파드'] }, kcar: { words: '도요타 알파드', groups: ['031,050'] } },
  // ── 혼다 ──
  'honda-civic': { encar: { groups: ['시빅'] }, kcar: { words: '혼다 시빅', groups: ['027,004'] } },
  'honda-accord': { encar: { groups: ['어코드'] }, kcar: { words: '혼다 어코드', groups: ['027,003'] } },
  'honda-hrv': { encar: { groups: ['HR-V'] }, kcar: { words: '혼다 HR-V', groups: ['027,028'] } },
  'honda-crv': { encar: { groups: ['CR-V'] }, kcar: { words: '혼다 CR-V', groups: ['027,001'] } },
  'honda-pilot': { encar: { groups: ['파일럿'] }, kcar: { words: '혼다 파일럿', groups: ['027,019'] } },
  'honda-odyssey': { encar: { groups: ['오딧세이'] }, kcar: { words: '혼다 오딧세이', groups: ['027,007'] } },
  // ── 랜드로버 ──
  'lr-freelander': { encar: { groups: ['프리랜더'] }, kcar: { words: '랜드로버 프리랜더', groups: ['020,002'] } },
  'lr-evoque': { encar: { groups: ['레인지로버 이보크'] }, kcar: { words: '랜드로버 레인지로버 이보크', groups: ['020,008'] } },
  'lr-discovery-sport': { encar: { groups: ['디스커버리 스포츠'] }, kcar: { words: '랜드로버 디스커버리 스포츠', groups: ['020,010'] } },
  'lr-velar': { encar: { groups: ['레인지로버 벨라'] }, kcar: { words: '랜드로버 레인지로버 벨라', groups: ['020,011'] } },
  'lr-discovery': { encar: { groups: ['디스커버리'] }, kcar: { words: '랜드로버 디스커버리', groups: ['020,001'] } },
  'lr-defender': { encar: { groups: ['디펜더'] }, kcar: { words: '랜드로버 디펜더', groups: ['020,005'] } },
  'lr-range-rover-sport': { encar: { groups: ['레인지로버 스포츠'] }, kcar: { words: '랜드로버 레인지로버 스포츠', groups: ['020,006'] } },
  'lr-range-rover': { encar: { groups: ['레인지로버'] }, kcar: { words: '랜드로버 레인지로버', groups: ['020,003'] } },
  // ── 지프 ──
  'jeep-renegade': { encar: { groups: ['레니게이드'] }, kcar: { words: '지프 레니게이드', groups: ['083,006'] } },
  'jeep-avenger': { encar: { groups: ['어벤저'] }, kcar: { words: '지프 어벤저', groups: ['083,009'] } },
  'jeep-compass': { encar: { groups: ['컴패스'] }, kcar: { words: '지프 컴패스', groups: ['083,005'] } },
  'jeep-cherokee': { encar: { groups: [['체로키', '체로키', '체로키(KL)']] }, kcar: { words: '지프 체로키 KL', models: ['083,002,002', '083,002,007'] } },
  'jeep-wrangler': { encar: { groups: ['랭글러'] }, kcar: { words: '지프 랭글러', groups: ['083,001'] } },
  'jeep-grand-cherokee': { encar: { groups: [['체로키', '그랜드 체로키', '그랜드 체로키(WL)']] }, kcar: { words: '지프 그랜드 체로키', models: ['083,002,003', '083,002,016', '083,002,018'] } },
  'jeep-gladiator': { encar: { groups: ['글래디에이터'] }, kcar: { words: '지프 글래디에이터', groups: ['083,008'] } },
  // ── 포드 ──
  'ford-mustang': { encar: { groups: ['머스탱'] }, kcar: { words: '포드 머스탱', groups: ['024,006'] } },
  'ford-mondeo': { encar: { groups: ['몬데오'] }, kcar: { words: '포드 몬데오', groups: ['024,001'] } },
  'ford-taurus': { encar: { groups: ['토러스'] }, kcar: { words: '포드 토러스', groups: ['024,002'] } },
  'ford-kuga': { encar: { groups: ['쿠가'] }, kcar: { words: '포드 쿠가', groups: ['024,028'] } },
  'ford-bronco': { encar: { groups: ['브롱코'] }, kcar: { words: '포드 브롱코', groups: ['024,016'] } },
  'ford-explorer': { encar: { groups: ['익스플로러'] }, kcar: { words: '포드 익스플로러', groups: ['024,007'] } },
  'ford-expedition': { encar: { groups: ['익스페디션'] }, kcar: { words: '포드 익스페디션', groups: ['024,011'] } },
  'ford-ranger': { encar: { groups: ['레인저'] }, kcar: { words: '포드 레인저', groups: ['024,023'] } },
  // ── 링컨 ──
  'lincoln-mkz': { encar: { groups: ['MKZ'] }, kcar: { words: '링컨 MKZ', groups: ['044,002'] } },
  'lincoln-continental': { encar: { groups: ['컨티넨탈'] }, kcar: { words: '링컨 컨티넨탈', groups: ['044,004'] } },
  'lincoln-mkc': { encar: { groups: ['MKC'] }, kcar: { words: '링컨 MKC', groups: ['044,011'] } },
  'lincoln-corsair': { encar: { groups: ['코세어'] }, kcar: { words: '링컨 코세어', groups: ['044,013'] } },
  'lincoln-mkx': { encar: { groups: ['MKX'] }, kcar: { words: '링컨 MKX', groups: ['044,001'] } },
  'lincoln-nautilus': { encar: { groups: ['노틸러스'] }, kcar: { words: '링컨 노틸러스', groups: ['044,012'] } },
  'lincoln-aviator': { encar: { groups: ['에비에이터'] }, kcar: { words: '링컨 에비에이터', groups: ['044,006'] } },
  'lincoln-navigator': { encar: { groups: ['네비게이터'] }, kcar: { words: '링컨 네비게이터', groups: ['044,007'] } },
  // ── 캐딜락 ──
  'cadillac-ats': { encar: { groups: ['ATS'] }, kcar: { words: '캐딜락 ATS', groups: ['043,015'] } },
  'cadillac-ct4': { encar: { groups: ['CT4'] }, kcar: { words: '캐딜락 CT4', groups: ['043,020'] } },
  'cadillac-cts': { encar: { groups: ['CTS'] }, kcar: { words: '캐딜락 CTS', groups: ['043,001'] } },
  'cadillac-ct5': { encar: { groups: ['CT5'] }, kcar: { words: '캐딜락 CT5', groups: ['043,021'] } },
  'cadillac-ct6': { encar: { groups: ['CT6'] }, kcar: { words: '캐딜락 CT6', groups: ['043,017'] } },
  'cadillac-xt4': { encar: { groups: ['XT4'] }, kcar: { words: '캐딜락 XT4', groups: ['043,022'] } },
  'cadillac-srx': { encar: { groups: ['SRX'] }, kcar: { words: '캐딜락 SRX', groups: ['043,003'] } },
  'cadillac-xt5': { encar: { groups: ['XT5'] }, kcar: { words: '캐딜락 XT5', groups: ['043,018'] } },
  'cadillac-xt6': { encar: { groups: ['XT6'] }, kcar: { words: '캐딜락 XT6', groups: ['043,019'] } },
  'cadillac-lyriq': { encar: { groups: ['리릭'] }, kcar: { words: '캐딜락 리릭', groups: ['043,024'] } },
  'cadillac-escalade': { encar: { groups: ['에스컬레이드'] }, kcar: { words: '캐딜락 에스컬레이드', groups: ['043,008'] } },
  // ── 푸조 ──
  'peugeot-208': { encar: { groups: ['208'] }, kcar: { words: '푸조 208', groups: ['021,022'] } },
  'peugeot-2008': { encar: { groups: ['2008'] }, kcar: { words: '푸조 2008', groups: ['021,024'] } },
  'peugeot-308': { encar: { groups: ['308'] }, kcar: { words: '푸조 308', groups: ['021,004'] } },
  'peugeot-408': { encar: { groups: ['408'] }, kcar: { words: '푸조 408', groups: ['021,026'] } },
  'peugeot-508': { encar: { groups: ['508'] }, kcar: { words: '푸조 508', groups: ['021,018'] } },
  'peugeot-3008': { encar: { groups: ['3008'] }, kcar: { words: '푸조 3008', groups: ['021,016'] } },
  'peugeot-5008': { encar: { groups: ['5008'] }, kcar: { words: '푸조 5008', groups: ['021,025'] } },
  // ── BYD ──
  'byd-dolphin': { encar: { groups: ['돌핀'] }, kcar: { words: 'BYD 돌핀', groups: ['093,005'] } },
  'byd-atto3': { encar: { groups: ['아토 3'] }, kcar: { words: 'BYD 아토 3', groups: ['093,001'] } },
  'byd-seal': { encar: { groups: ['씰'] }, kcar: { words: 'BYD 씰', groups: ['093,003'] } },
  'byd-sealion7': { encar: { groups: ['씨라이언 7 ', '씨라이언 7'] }, kcar: { words: 'BYD 씨라이언 7', groups: ['093,004'] } },
  // ── 폴스타 ──
  'polestar-2': { encar: { groups: ['폴스타 2'] }, kcar: { words: '폴스타 2', groups: ['091,001'] } },
  'polestar-4': { encar: { groups: ['폴스타 4'] }, kcar: { words: '폴스타 4', groups: ['091,002'] } },
  // ── 재규어 ──
  'jaguar-xe': { encar: { groups: ['XE'] }, kcar: { words: '재규어 XE', groups: ['019,016'] } },
  'jaguar-xf': { encar: { groups: ['XF'] }, kcar: { words: '재규어 XF', groups: ['019,001'] } },
  'jaguar-xj': { encar: { groups: ['XJ'] }, kcar: { words: '재규어 XJ', groups: ['019,002'] } },
  'jaguar-epace': { encar: { groups: ['E-PACE'] }, kcar: { words: '재규어 E-PACE', groups: ['019,018'] } },
  'jaguar-fpace': { encar: { groups: ['F-PACE'] }, kcar: { words: '재규어 F-PACE', groups: ['019,017'] } },
  'jaguar-ipace': { encar: { groups: ['I-PACE'] }, kcar: { words: '재규어 I-PACE', groups: ['019,019'] } },
  // ── 마세라티 ──
  'maserati-ghibli': { encar: { groups: ['기블리'] }, kcar: { words: '마세라티 기블리', groups: ['053,010'] } },
  'maserati-quattroporte': { encar: { groups: ['콰트로포르테'] }, kcar: { words: '마세라티 콰트로포르테', groups: ['053,001'] } },
  'maserati-grecale': { encar: { groups: ['그레칼레'] }, kcar: { words: '마세라티 그레칼레', groups: ['053,013'] } },
  'maserati-levante': { encar: { groups: ['르반떼'] }, kcar: { words: '마세라티 르반떼', groups: ['053,011'] } },
  // ── 닛산 ──
  'nissan-cube': { encar: { groups: ['큐브'] }, kcar: { words: '닛산 큐브', groups: ['033,020'] } },
  'nissan-leaf': { encar: { groups: ['리프'] }, kcar: { words: '닛산 리프', groups: ['033,046'] } },
  'nissan-altima': { encar: { groups: ['알티마'] }, kcar: { words: '닛산 알티마', groups: ['033,005'] } },
  'nissan-maxima': { encar: { groups: ['맥시마'] }, kcar: { words: '닛산 맥시마', groups: ['033,006'] } },
  'nissan-juke': { encar: { groups: ['쥬크'] }, kcar: { words: '닛산 쥬크', groups: ['033,040'] } },
  'nissan-qashqai': { encar: { groups: ['캐시카이'] }, kcar: { words: '닛산 캐시카이', groups: ['033,043'] } },
  'nissan-rogue': { encar: { groups: ['로그'] }, kcar: { words: '닛산 로그', groups: ['033,023'] } },
  'nissan-xtrail': { encar: { groups: ['엑스트레일'] }, kcar: { words: '닛산 엑스트레일', groups: ['033,047'] } },
  'nissan-murano': { encar: { groups: ['무라노'] }, kcar: { words: '닛산 무라노', groups: ['033,024'] } },
  'nissan-pathfinder': { encar: { groups: ['패스파인더'] }, kcar: { words: '닛산 패스파인더', groups: ['033,007'] } },
  // ── 인피니티 ──
  'infiniti-g': { encar: { groups: ['G'] }, kcar: { words: '인피니티 G', groups: ['058,002'] } },
  'infiniti-q50': { encar: { groups: ['Q50'] }, kcar: { words: '인피니티 Q50', groups: ['058,017'] } },
  'infiniti-q70': {
    encar: { groups: ['M', 'Q70'] },
    kcar: { words: '인피니티 Q70', groups: ['058,003', '058,012'] },
    when: [
      { untilYear: 2013, kcarWords: '인피니티 M' },
    ],
  },
  'infiniti-qx50': { encar: { groups: ['QX50'] }, kcar: { words: '인피니티 QX50', groups: ['058,013'] } },
  'infiniti-qx60': {
    encar: { groups: ['JX', 'QX60'] },
    kcar: { words: '인피니티 QX60', groups: ['058,008', '058,014'] },
    when: [
      { untilYear: 2013, kcarWords: '인피니티 JX' },
    ],
  },
  'infiniti-qx70': {
    encar: { groups: ['FX', 'QX70'] },
    kcar: { words: '인피니티 QX70', groups: ['058,001', '058,015'] },
    when: [
      { untilYear: 2013, kcarWords: '인피니티 FX' },
    ],
  },
};
