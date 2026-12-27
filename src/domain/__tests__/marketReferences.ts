/**
 * 추정 시세를 점검할 때 쓰는 공개 시세 기준표.
 *
 * 앱에 들어가는 데이터가 아니라 테스트에서만 읽는다. 각 사이트의 매물 목록을 긁어 온 것이 아니고,
 * 회사가 누구나 보라고 내놓은 요약 수치(보도자료, 차종별 시세 안내 글)를 손으로 옮겨 적었다.
 *
 * - encar-monthly: 엔카닷컴이 매달 보도자료로 내는 주요 차종 시세.
 *   기준은 2023년식 · 주행거리 6만km · 무사고이고, 차종마다 트림이 하나로 정해져 있다.
 * - heydealer-guide: 헤이딜러 블로그의 "○○ 중고차 시세, 한눈에 보기".
 *   최근 3개월 무사고 매물·거래 가격에서 위아래 10%씩을 뺀 80% 구간을 세대·연식대별로 적어 둔다.
 *
 * trimPriceManwon 은 그 트림의 신차 가격으로, 제조사 가격표를 기억에 의존해 옮긴 값이라 ±3% 안팎 틀릴 수 있다.
 */

export type YearMonth = [year: number, month: number];

interface ReferenceBase {
  /** 자료 기준 시점 */
  asOf: YearMonth;
  label: string;
  modelId: string;
  generationId: string;
  variantId: string;
  /** 특정 트림의 값일 때 그 트림의 신차가(만원). 없으면 중간 트림으로 본다 */
  trimPriceManwon?: number;
}

/** 한 조건의 시세 하나 */
export interface MarketPoint extends ReferenceBase {
  source: 'encar-monthly';
  year: number;
  mileageKm: number;
  priceManwon: number;
}

/** 세대·연식대의 가격 구간 */
export interface MarketBand extends ReferenceBase {
  source: 'heydealer-guide';
  /** 연식 범위 */
  years: [number, number];
  /** 가격 구간(만원): 아래 10%, 위 10% 지점 */
  low: number;
  high: number;
}

const DEC: YearMonth = [2026, 12];
const NOV: YearMonth = [2026, 11];
const OCT: YearMonth = [2026, 10];
const SEP: YearMonth = [2026, 9];
const AUG: YearMonth = [2026, 8];
const JUL: YearMonth = [2026, 7];

function point(
  asOf: YearMonth,
  label: string,
  ids: [modelId: string, generationId: string, variantId: string],
  trimPriceManwon: number,
  priceManwon: number,
): MarketPoint {
  const [modelId, generationId, variantId] = ids;
  return {
    source: 'encar-monthly',
    asOf,
    label,
    modelId,
    generationId,
    variantId,
    trimPriceManwon,
    year: 2023,
    mileageKm: 60_000,
    priceManwon,
  };
}

function band(
  asOf: YearMonth,
  label: string,
  ids: [modelId: string, generationId: string, variantId: string],
  years: [number, number],
  range: [low: number, high: number],
  trimPriceManwon?: number,
): MarketBand {
  const [modelId, generationId, variantId] = ids;
  const [low, high] = range;
  return { source: 'heydealer-guide', asOf, label, modelId, generationId, variantId, years, low, high, trimPriceManwon };
}

/** 엔카 월간 시세 (2023년식 · 6만km · 무사고) */
export const MARKET_POINTS: MarketPoint[] = [
  point(DEC, '쏘렌토 4세대 HEV 1.6 2WD 그래비티', ['sorento', 'mq4', 'h16t'], 4370, 3481),
  point(DEC, '더 뉴 팰리세이드 2.2 2WD 캘리그래피', ['palisade', 'lx2-fl', 'd22'], 5216, 3699),
  point(DEC, '아우디 Q5 45 TFSI 콰트로 프리미엄', ['audi-q5', 'fy', 'tfsi'], 7000, 3844),
  point(DEC, '벤츠 C 300 4MATIC AMG Line', ['benz-c', 'w206', 'c300'], 7000, 3877),
  point(DEC, 'BMW 320i M 스포츠', ['bmw-3', 'g20', '320i'], 5990, 3460),
  point(DEC, 'BMW X5 xDrive30d', ['bmw-x5', 'g05', '30d'], 10900, 6726),
  point(DEC, '볼보 XC60 B5', ['volvo-xc60', 'spa', 'b5'], 6950, 4129),
  point(NOV, '볼보 XC90 B6 얼티메이트 브라이트', ['volvo-xc90', 'spa', 'b6'], 9650, 5457),
  point(NOV, '벤츠 GLE 450 4MATIC', ['benz-gle', 'v167', '450'], 12200, 6872),
];

/** 헤이딜러 차종별 시세 안내 (무사고, 최근 3개월, 80% 구간) */
export const MARKET_BANDS: MarketBand[] = [
  // 그랜저
  band(DEC, '디 올 뉴 그랜저 가솔린', ['grandeur', 'gn7', 'g25'], [2023, 2026], [3068, 4064]),
  band(DEC, '디 올 뉴 그랜저 하이브리드', ['grandeur', 'gn7', 'h16t'], [2023, 2026], [3521, 4450]),
  band(DEC, '더 뉴 그랜저 IG 가솔린·LPi', ['grandeur', 'ig-fl', 'g25'], [2020, 2022], [2035, 2725]),
  band(DEC, '더 뉴 그랜저 IG 하이브리드', ['grandeur', 'ig-fl', 'h24'], [2020, 2022], [2176, 3082]),
  band(DEC, '그랜저 IG', ['grandeur', 'ig', 'g24'], [2017, 2019], [1254, 1911]),
  band(DEC, '그랜저 IG 하이브리드', ['grandeur', 'ig', 'h24'], [2017, 2019], [1520, 2230]),
  band(DEC, '그랜저 HG 후기형', ['grandeur', 'hg', 'g24'], [2015, 2016], [646, 1050]),
  band(DEC, '그랜저 HG', ['grandeur', 'hg', 'g24'], [2011, 2014], [458, 797]),
  // 쏘나타
  band(DEC, '쏘나타 디 엣지', ['sonata', 'dn8-fl', 'g20'], [2024, 2026], [2518, 3203]),
  band(DEC, '쏘나타 DN8', ['sonata', 'dn8', 'g20'], [2020, 2023], [1550, 2200]),
  band(DEC, '쏘나타 LF', ['sonata', 'lf', 'g20'], [2015, 2017], [820, 1199]),
  // 아반떼
  band(OCT, '더 뉴 아반떼 CN7', ['avante', 'cn7-fl', 'g16'], [2024, 2026], [2101, 2850]),
  band(OCT, '아반떼 CN7', ['avante', 'cn7', 'g16'], [2021, 2023], [1650, 2085]),
  band(OCT, '더 뉴 아반떼 AD', ['avante', 'ad-fl', 'g16'], [2019, 2020], [1141, 1478]),
  band(OCT, '아반떼 AD', ['avante', 'ad', 'g16'], [2016, 2018], [887, 1193]),
  // 모닝
  band(NOV, '더 뉴 모닝', ['morning', 'ja-fl2', 'g10'], [2024, 2026], [1424, 1869]),
  band(NOV, '모닝 어반', ['morning', 'ja-fl', 'g10'], [2021, 2023], [985, 1370]),
  band(NOV, '올 뉴 모닝 JA', ['morning', 'ja', 'g10'], [2017, 2020], [711, 970]),
  band(NOV, '더 뉴 모닝 TA', ['morning', 'ta', 'g10'], [2016, 2016], [530, 710]),
  band(NOV, '올 뉴 모닝 TA', ['morning', 'ta', 'g10'], [2012, 2015], [440, 640]),
  // 레이
  band(NOV, '더 뉴 기아 레이', ['ray', 'tam-fl2', 'g10'], [2023, 2026], [1440, 1890]),
  band(NOV, '더 뉴 레이 후기', ['ray', 'tam-fl', 'g10'], [2021, 2022], [1028, 1411]),
  band(NOV, '더 뉴 레이 전기', ['ray', 'tam-fl', 'g10'], [2018, 2020], [940, 1220]),
  band(NOV, '레이 후기', ['ray', 'tam', 'g10'], [2015, 2017], [714, 990]),
  band(NOV, '레이 전기', ['ray', 'tam', 'g10'], [2012, 2014], [560, 823]),
  // 캐스퍼
  band(NOV, '캐스퍼', ['casper', 'ax1', 'g10t'], [2022, 2024], [1440, 1808]),
  // 카니발
  band(NOV, '더 뉴 카니발 하이브리드', ['carnival', 'ka4-fl', 'h16t'], [2024, 2025], [4250, 4980]),
  band(NOV, '카니발 4세대', ['carnival', 'ka4', 'd22'], [2021, 2023], [2350, 3230]),
  band(NOV, '더 뉴 카니발 (YP)', ['carnival', 'yp', 'd22'], [2019, 2020], [1350, 2088]),
  // 쏘렌토
  band(SEP, '더 뉴 쏘렌토', ['sorento', 'mq4-fl', 'h16t'], [2024, 2026], [3796, 4384]),
  band(SEP, '쏘렌토 4세대 하이브리드', ['sorento', 'mq4', 'h16t'], [2021, 2023], [2485, 3480]),
  band(SEP, '쏘렌토 4세대 디젤 2.2 2WD 프레스티지', ['sorento', 'mq4', 'd22'], [2021, 2023], [2490, 2810], 3300),
  band(SEP, '쏘렌토 4세대 가솔린 2.5T 2WD 노블레스', ['sorento', 'mq4', 'g25t'], [2021, 2023], [2670, 3090], 3500),
  // 싼타페
  band(OCT, '디 올 뉴 싼타페 하이브리드', ['santafe', 'mx5', 'h16t'], [2024, 2026], [3570, 4270]),
  band(OCT, '디 올 뉴 싼타페 가솔린', ['santafe', 'mx5', 'g25t'], [2024, 2025], [3290, 3746]),
  band(OCT, '더 뉴 싼타페 하이브리드', ['santafe', 'tm-fl', 'h16t'], [2022, 2023], [2710, 3448]),
  band(OCT, '더 뉴 싼타페', ['santafe', 'tm-fl', 'd22'], [2021, 2023], [2206, 2850]),
  band(OCT, '싼타페 TM', ['santafe', 'tm', 'd20'], [2019, 2020], [1674, 2250]),
  band(OCT, '싼타페 더 프라임', ['santafe', 'dm', 'd20'], [2016, 2018], [1048, 1549]),
  band(OCT, '싼타페 DM', ['santafe', 'dm', 'd20'], [2013, 2015], [793, 1218]),
  // 스포티지
  band(DEC, '디 올 뉴 스포티지', ['sportage', 'nq5', 'g16t'], [2022, 2024], [2440, 3043]),
  band(DEC, '스포티지 더 볼드', ['sportage', 'ql', 'd20'], [2019, 2021], [1315, 1880]),
  band(DEC, '스포티지 4세대', ['sportage', 'ql', 'd20'], [2016, 2018], [877, 1383]),
  band(DEC, '더 뉴 스포티지 R', ['sportage', 'sl', 'd20'], [2014, 2015], [626, 1058]),
  // 투싼
  band(DEC, '더 뉴 투싼', ['tucson', 'nx4', 'g16t'], [2024, 2026], [2657, 3248]),
  band(DEC, '디 올 뉴 투싼 하이브리드', ['tucson', 'nx4', 'h16t'], [2021, 2023], [2096, 3044]),
  band(DEC, '디 올 뉴 투싼', ['tucson', 'nx4', 'g16t'], [2021, 2023], [1930, 2651]),
  band(DEC, '올 뉴 투싼 후기', ['tucson', 'tl', 'd20'], [2019, 2020], [1352, 1944]),
  band(DEC, '올 뉴 투싼', ['tucson', 'tl', 'd20'], [2016, 2018], [854, 1410]),
  // K5
  band(JUL, '더 뉴 K5', ['k5', 'dl3-fl', 'g20'], [2024, 2026], [2549, 3430]),
  band(JUL, 'K5 3세대', ['k5', 'dl3', 'g20'], [2020, 2023], [1790, 2573]),
  band(JUL, '더 뉴 K5 2세대', ['k5', 'jf', 'g20'], [2019, 2019], [1268, 1690]),
  band(JUL, 'K5 2세대', ['k5', 'jf', 'g20'], [2016, 2018], [913, 1267]),
  // G80
  band(AUG, 'G80 (DH)', ['g80', 'dh-g80', 'g33'], [2017, 2020], [1632, 2358]),
  band(AUG, 'G80 (RG3)', ['g80', 'rg3', 'g25t'], [2021, 2024], [3262, 4666]),
  band(AUG, 'G80 (RG3) 부분변경', ['g80', 'rg3', 'g25t'], [2025, 2026], [5090, 6130]),
  // 셀토스 · 전기차
  band(NOV, '더 뉴 셀토스', ['seltos', 'sp2-fl', 'g16t'], [2023, 2025], [2188, 2772]),
  band(NOV, '아이오닉 5 롱레인지', ['ioniq5', 'ne', 'lr'], [2022, 2024], [2650, 3850]),
  band(NOV, 'EV6 롱레인지', ['ev6', 'cv', 'lr'], [2022, 2024], [2824, 3769]),
  // 수입차
  band(NOV, 'BMW 5시리즈 G30 후기', ['bmw-5', 'g30', '520i'], [2021, 2023], [3274, 4546]),
  band(NOV, 'BMW 5시리즈 G30 전기', ['bmw-5', 'g30', '520d'], [2017, 2020], [2062, 3344]),
  band(OCT, '벤츠 E250 아방가르드', ['benz-e', 'w213', 'e250'], [2021, 2023], [3290, 4650], 6750),
  band(OCT, '벤츠 E250 익스클루시브', ['benz-e', 'w213', 'e250'], [2021, 2023], [3730, 5010], 7150),
  band(OCT, '벤츠 E200 아방가르드', ['benz-e', 'w213', 'e250'], [2017, 2020], [1985, 2550], 6200),
  band(OCT, '벤츠 E300 4MATIC 익스클루시브', ['benz-e', 'w213', 'e300'], [2017, 2020], [2350, 2830], 8000),
  band(NOV, 'BMW 3시리즈 F30', ['bmw-3', 'f30', '320d'], [2016, 2018], [1214, 1930]),
  band(NOV, '벤츠 C클래스 W205 후기', ['benz-c', 'w205', 'c200-15'], [2019, 2021], [1725, 2605]),
  band(NOV, '벤츠 C클래스 W205 전기', ['benz-c', 'w205', 'c200-20'], [2015, 2018], [1276, 1676]),
  band(NOV, '미니 쿠퍼 F56 후기', ['mini-cooper', 'f56', 'cooper'], [2022, 2024], [2115, 2740]),
  band(NOV, '미니 쿠퍼 F56 전기', ['mini-cooper', 'f56', 'cooper'], [2019, 2021], [1243, 2098]),
  // 경차·준중형·소형 SUV (현대·기아 외 제조사 포함)
  band(DEC, '더 뉴 스파크', ['spark', 'm400', 'g10'], [2019, 2022], [650, 975]),
  band(DEC, '더 넥스트 스파크', ['spark', 'm400', 'g10'], [2016, 2018], [425, 688]),
  band(DEC, '스파크 (M300)', ['spark', 'm300', 'g10'], [2012, 2015], [290, 450]),
  band(OCT, '올 뉴 K3', ['k3', 'bd', 'g16'], [2019, 2021], [1090, 1490]),
  band(OCT, '더 뉴 K3 (YD)', ['k3', 'yd', 'g16'], [2016, 2018], [720, 1058]),
  band(OCT, 'K3 (YD)', ['k3', 'yd', 'g16'], [2013, 2015], [600, 860]),
  band(AUG, '디 올 뉴 코나', ['kona', 'sx2', 'g16t'], [2023, 2026], [2290, 2850]),
  band(AUG, '코나 1세대', ['kona', 'os', 'g16t'], [2018, 2020], [1190, 1767]),
  band(AUG, '코나 일렉트릭', ['kona-electric', 'os-ev', 'ev'], [2019, 2020], [1622, 2254]),
  band(NOV, '더 뉴 니로', ['niro', 'de', 'h16'], [2020, 2022], [1698, 2172]),
  band(NOV, '니로', ['niro', 'de', 'h16'], [2017, 2019], [1150, 1590]),
  band(SEP, '베리 뉴 티볼리', ['tivoli', 'x150', 'g15t'], [2020, 2023], [1130, 1654]),
  band(SEP, '티볼리 아머', ['tivoli', 'x100', 'g16'], [2018, 2019], [820, 1211]),
  // 중형 이상 (르노 · KGM · 쉐보레 · 제네시스 · 기아 준대형)
  band(NOV, '토레스', ['torres', 'j100', 'g15t'], [2023, 2024], [1900, 2390]),
  band(OCT, 'G4 렉스턴', ['rexton', 'y400', 'd22'], [2018, 2020], [1392, 2047]),
  band(NOV, '그랑 콜레오스 하이브리드', ['grand-koleos', 'ah', 'h15t'], [2025, 2026], [3090, 3694]),
  band(OCT, '올 뉴 말리부', ['malibu', 'v400', 'g15t'], [2017, 2018], [711, 1086]),
  band(DEC, '더 뉴 K8 하이브리드', ['k8', 'gl3', 'h16t'], [2025, 2026], [3690, 4390]),
  band(DEC, 'K8 2.5 가솔린', ['k8', 'gl3', 'g25'], [2022, 2024], [2520, 3140]),
  band(DEC, 'K8 하이브리드', ['k8', 'gl3', 'h16t'], [2022, 2024], [2530, 3420]),
  band(NOV, 'K7 프리미어', ['k7', 'yg-fl', 'g25'], [2020, 2021], [1682, 2242]),
  band(NOV, '올 뉴 K7', ['k7', 'yg', 'g24'], [2016, 2019], [928, 1490]),
  band(NOV, '더 뉴 G70', ['g70', 'ik-fl', 'g20t'], [2021, 2023], [2792, 3822]),
  band(NOV, 'G70', ['g70', 'ik', 'g20t'], [2018, 2020], [1701, 2400]),
  band(OCT, 'GV70 부분변경', ['gv70', 'jk1', 'g25t'], [2025, 2026], [5022, 5890]),
  band(OCT, 'GV70', ['gv70', 'jk1', 'g25t'], [2021, 2024], [3325, 4663]),
  // 전기차와 소형 SUV. 다른 계수를 한 차례 다 맞춘 뒤에 새로 찾은 14건이라, 합치기 전에 "처음 보는 차"로 재 볼 수 있었다.
  // 그때 평균 오차는 10.6%(고치기 전 식은 10.0%)였고 14건 가운데 8건만 공개 구간 안에 들어갔다.
  // 기준표에 있는 차의 오차(4~5%)를 기준표에 없는 차에 그대로 기대하면 안 된다는 뜻이다.
  band(NOV, '아이오닉 6', ['ioniq6', 'ce', 'lr'], [2023, 2025], [2990, 3730]),
  band(DEC, 'EV9', ['ev9', 'mv', 'lr4wd'], [2024, 2026], [5650, 6450]),
  band(OCT, 'EV3', ['ev3', 'sv1', 'lr'], [2025, 2026], [3426, 4036]),
  band(NOV, '캐스퍼 일렉트릭', ['casper-electric', 'ax1-ev', 'ev'], [2025, 2026], [2650, 3222]),
  band(NOV, '토레스 EVX', ['torres-evx', 'u100', 'ev'], [2024, 2026], [3259, 3569]),
  band(NOV, '볼트 EV', ['bolt-ev', 'bolt', 'ev'], [2017, 2021], [1354, 1650]),
  band(SEP, '볼트 EUV', ['bolt-ev', 'bolt', 'euv'], [2022, 2023], [2310, 2630]),
  band(OCT, 'BMW iX3', ['bmw-ix3', 'g08', 'ev'], [2022, 2024], [4198, 5326]),
  band(OCT, '미니 일렉트릭', ['mini-electric', 'f56-se', 'ev'], [2022, 2024], [2410, 2975]),
  band(NOV, 'XM3', ['xm3', 'lj', 'g16'], [2023, 2024], [1482, 2130]),
  band(NOV, 'XM3', ['xm3', 'lj', 'g16'], [2020, 2022], [1096, 1668]),
  band(DEC, 'QM3', ['qm3', 'j87', 'd15'], [2014, 2017], [452, 680]),
  band(NOV, '스토닉', ['stonic', 'yb', 'g14'], [2018, 2020], [905, 1355]),
  band(NOV, '셀토스 (SP2)', ['seltos', 'sp2', 'g16t'], [2020, 2022], [1629, 2220]),
];
