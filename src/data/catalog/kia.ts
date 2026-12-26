import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

export const KIA: CarModel[] = [
  {
    id: 'morning',
    maker: 'kia',
    name: '모닝',
    segment: 'light',
    body: 'hatchback',
    generations: [
      gen('ta', '올 뉴 모닝 (TA)', 2011, 2017, [
        v('g10', '1.0 가솔린', 'gasoline', 998, 15.2, 915, 1400),
      ]),
      gen('ja', '올 뉴 모닝 (JA)', 2017, 2020, [
        v('g10', '1.0 가솔린', 'gasoline', 998, 15.4, 1075, 1445),
      ]),
      gen('ja-fl', '모닝 어반', 2020, 2023, [
        v('g10', '1.0 가솔린', 'gasoline', 998, 15.7, 1195, 1545),
      ]),
      gen('ja-fl2', '더 뉴 모닝', 2023, null, [
        v('g10', '1.0 가솔린', 'gasoline', 998, 15.1, 1315, 1870),
      ]),
    ],
  },
  {
    id: 'ray',
    maker: 'kia',
    name: '레이',
    segment: 'light',
    body: 'hatchback',
    resale: 0.6,
    generations: [
      gen('tam', '레이', 2011, 2017, [v('g10', '1.0 가솔린', 'gasoline', 998, 13.5, 1139, 1560)]),
      gen('tam-fl', '더 뉴 레이', 2017, 2022, [
        v('g10', '1.0 가솔린', 'gasoline', 998, 13.0, 1315, 1580),
      ]),
      gen('tam-fl2', '더 뉴 기아 레이', 2022, null, [
        v('g10', '1.0 가솔린', 'gasoline', 998, 12.9, 1390, 1928),
      ]),
    ],
  },
  {
    id: 'ray-ev',
    maker: 'kia',
    name: '레이 EV',
    segment: 'light',
    body: 'hatchback',
    resale: 0.9,
    generations: [gen('tam-ev', '레이 EV', 2023, null, [v('ev', '전기', 'ev', 0, 5.1, 2775, 2955)])],
  },
  {
    id: 'k3',
    maker: 'kia',
    name: 'K3',
    segment: 'compact',
    body: 'sedan',
    resale: 0.95,
    generations: [
      gen('yd', 'K3 (YD)', 2012, 2018, [
        v('g16', '1.6 가솔린', 'gasoline', 1591, 14.0, 1345, 2095),
        v('d16', '1.6 디젤', 'diesel', 1582, 16.2, 1925, 2190, [2013, 2018]),
      ]),
      gen('bd', '올 뉴 K3 (BD)', 2018, 2021, [
        v('g16', '1.6 가솔린', 'gasoline', 1598, 15.2, 1590, 2220),
      ]),
      gen('bd-fl', '더 뉴 K3', 2021, 2024, [
        v('g16', '1.6 가솔린', 'gasoline', 1598, 15.2, 1738, 2582),
      ]),
    ],
  },
  {
    id: 'k5',
    maker: 'kia',
    name: 'K5',
    segment: 'midsize',
    body: 'sedan',
    resale: 0.92,
    generations: [
      gen('tf', 'K5 (TF)', 2010, 2015, [
        v('g20', '2.0 가솔린', 'gasoline', 1999, 11.9, 2025, 2800),
        v('l20', '2.0 LPi', 'lpg', 1999, 9.6, 1600, 2300),
      ]),
      gen('jf', 'K5 2세대 (JF)', 2015, 2019, [
        v('g20', '2.0 가솔린', 'gasoline', 1999, 12.3, 2245, 2985),
        v('d17', '1.7 디젤', 'diesel', 1685, 16.5, 2480, 3105),
        v('h20', '2.0 하이브리드', 'hybrid', 1999, 17.5, 2824, 3270),
        v('l20', '2.0 LPi', 'lpg', 1999, 9.6, 1860, 2650),
      ]),
      gen('dl3', 'K5 3세대 (DL3)', 2019, 2023, [
        v('g20', '2.0 가솔린', 'gasoline', 1999, 13.0, 2351, 3284),
        v('g16t', '1.6 터보 가솔린', 'gasoline', 1598, 13.8, 2430, 3365),
        v('h20', '2.0 하이브리드', 'hybrid', 1999, 20.1, 2749, 3500),
        v('l20', '2.0 LPi', 'lpg', 1999, 10.2, 2636, 3087),
      ]),
      gen('dl3-fl', '더 뉴 K5', 2023, null, [
        v('g20', '2.0 가솔린', 'gasoline', 1999, 12.6, 2784, 3447),
        v('g16t', '1.6 터보 가솔린', 'gasoline', 1598, 13.7, 2868, 3526),
        v('h20', '2.0 하이브리드', 'hybrid', 1999, 19.8, 3326, 3954),
        v('l20', '2.0 LPi', 'lpg', 1999, 9.8, 2853, 3462),
      ]),
    ],
  },
  {
    id: 'k7',
    maker: 'kia',
    name: 'K7',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.05,
    generations: [
      gen('vg', 'K7 (VG)', 2009, 2016, [
        v('g24', '2.4 가솔린', 'gasoline', 2359, 11.3, 2935, 3200),
        v('g30', '3.0 가솔린', 'gasoline', 2999, 10.4, 3350, 3800),
      ]),
      gen('yg', '올 뉴 K7 (YG)', 2016, 2019, [
        v('g24', '2.4 가솔린', 'gasoline', 2359, 11.1, 3010, 3400),
        v('g33', '3.3 가솔린', 'gasoline', 3342, 10.0, 3490, 3920),
        v('d22', '2.2 디젤', 'diesel', 2199, 14.3, 3370, 3500),
        v('h24', '2.4 하이브리드', 'hybrid', 2359, 16.2, 3575, 3880),
        v('l30', '3.0 LPi', 'lpg', 2999, 7.4, 2650, 3300),
      ]),
      gen('yg-fl', 'K7 프리미어', 2019, 2021, [
        v('g25', '2.5 가솔린', 'gasoline', 2497, 11.9, 3102, 3553),
        v('g30', '3.0 가솔린', 'gasoline', 2999, 10.0, 3593, 3799),
        v('h24', '2.4 하이브리드', 'hybrid', 2359, 16.2, 3622, 4015),
        v('l30', '3.0 LPi', 'lpg', 2999, 7.6, 3094, 3586),
      ]),
    ],
  },
  {
    id: 'k8',
    maker: 'kia',
    name: 'K8',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 0.95,
    generations: [
      gen('gl3', 'K8 (GL3)', 2021, null, [
        v('g25', '2.5 가솔린', 'gasoline', 2497, 12.0, 3279, 4565),
        v('g35', '3.5 가솔린', 'gasoline', 3470, 10.6, 3618, 5000),
        v('h16t', '1.6 터보 하이브리드', 'hybrid', 1598, 18.0, 3698, 5167),
        v('l35', '3.5 LPi', 'lpg', 3470, 8.0, 3220, 4200),
      ]),
    ],
  },
  {
    id: 'k9',
    maker: 'kia',
    name: 'K9',
    segment: 'large',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('kh', 'K9 (KH)', 2012, 2018, [
        v('g33', '3.3 가솔린', 'gasoline', 3342, 9.6, 4990, 5600),
        v('g38', '3.8 가솔린', 'gasoline', 3778, 9.3, 5800, 7200),
      ]),
      gen('rj', '더 K9 (RJ)', 2018, null, [
        v('g38', '3.8 가솔린', 'gasoline', 3778, 9.0, 5389, 7600),
        v('g33t', '3.3 터보 가솔린', 'gasoline', 3342, 8.7, 6535, 8100),
      ]),
    ],
  },
  {
    id: 'niro',
    maker: 'kia',
    name: '니로',
    segment: 'small',
    body: 'suv',
    resale: 0.85,
    generations: [
      gen('de', '니로 (DE)', 2016, 2022, [
        v('h16', '1.6 하이브리드', 'hybrid', 1580, 19.5, 2355, 3017),
      ]),
      gen('sg2', '디 올 뉴 니로 (SG2)', 2022, null, [
        v('h16', '1.6 하이브리드', 'hybrid', 1580, 20.8, 2660, 3497),
      ]),
    ],
  },
  {
    id: 'niro-ev',
    maker: 'kia',
    name: '니로 EV',
    segment: 'small',
    body: 'suv',
    generations: [
      gen('de-ev', '니로 EV (DE)', 2018, 2022, [v('ev', '전기', 'ev', 0, 5.3, 4780, 4980)]),
      gen('sg2-ev', '니로 EV (SG2)', 2022, null, [v('ev', '전기', 'ev', 0, 5.3, 4640, 5133)]),
    ],
  },
  {
    id: 'seltos',
    maker: 'kia',
    name: '셀토스',
    segment: 'small',
    body: 'suv',
    resale: 0.75,
    generations: [
      gen('sp2', '셀토스 (SP2)', 2019, 2022, [
        v('g16t', '1.6 터보 가솔린', 'gasoline', 1591, 12.7, 1929, 2637),
        v('d16', '1.6 디젤', 'diesel', 1598, 17.6, 2120, 2636),
      ]),
      gen('sp2-fl', '더 뉴 셀토스', 2022, null, [
        v('g20', '2.0 가솔린', 'gasoline', 1999, 12.9, 2062, 2700),
        v('g16t', '1.6 터보 가솔린', 'gasoline', 1598, 12.8, 2160, 2900),
      ]),
    ],
  },
  {
    id: 'sportage',
    maker: 'kia',
    name: '스포티지',
    segment: 'compact',
    body: 'suv',
    resale: 0.78,
    generations: [
      gen('sl', '스포티지 R (SL)', 2010, 2015, [
        v('d20', '2.0 디젤', 'diesel', 1995, 13.8, 2205, 2965),
      ]),
      gen('ql', '더 SUV 스포티지 (QL)', 2015, 2021, [
        v('d20', '2.0 디젤', 'diesel', 1995, 14.4, 2346, 3105),
        v('g20', '2.0 가솔린', 'gasoline', 1999, 10.5, 2120, 2705),
      ]),
      gen('nq5', '디 올 뉴 스포티지 (NQ5)', 2021, null, [
        v('g16t', '1.6 터보 가솔린', 'gasoline', 1598, 12.5, 2442, 3715),
        v('d20', '2.0 디젤', 'diesel', 1998, 14.6, 2634, 3385, [2021, 2024]),
        v('h16t', '1.6 터보 하이브리드', 'hybrid', 1598, 16.7, 3109, 4150),
        v('l20', '2.0 LPi', 'lpg', 1999, 9.2, 2538, 3284, [2022, null]),
      ]),
    ],
  },
  {
    id: 'sorento',
    maker: 'kia',
    name: '쏘렌토',
    segment: 'midsize',
    body: 'suv',
    resale: 0.68,
    generations: [
      gen(
        'xm',
        '쏘렌토 R (XM)',
        2009,
        2014,
        [
          v('d20', '2.0 디젤', 'diesel', 1995, 14.4, 2645, 3300),
          v('d22', '2.2 디젤', 'diesel', 2199, 13.8, 2833, 3800),
        ],
        0.9,
      ),
      gen(
        'um',
        '올 뉴 쏘렌토 (UM)',
        2014,
        2020,
        [
          v('d20', '2.0 디젤', 'diesel', 1995, 13.5, 2765, 3558),
          v('d22', '2.2 디젤', 'diesel', 2199, 13.4, 2925, 3790),
          v('g20t', '2.0 터보 가솔린', 'gasoline', 1998, 9.6, 2855, 3270, [2017, 2020]),
        ],
        0.85,
      ),
      gen('mq4', '쏘렌토 4세대 (MQ4)', 2020, 2023, [
        v('d22', '2.2 디젤', 'diesel', 2151, 14.3, 2948, 4193),
        v('g25t', '2.5 터보 가솔린', 'gasoline', 2497, 11.0, 2925, 4008),
        v('h16t', '1.6 터보 하이브리드', 'hybrid', 1598, 15.3, 3534, 4455),
      ]),
      gen('mq4-fl', '더 뉴 쏘렌토', 2023, null, [
        v('g25t', '2.5 터보 가솔린', 'gasoline', 2497, 10.8, 3506, 4360),
        v('d22', '2.2 디젤', 'diesel', 2151, 14.3, 3679, 4500),
        v('h16t', '1.6 터보 하이브리드', 'hybrid', 1598, 15.7, 3786, 4888),
      ]),
    ],
  },
  {
    id: 'carnival',
    maker: 'kia',
    name: '카니발',
    segment: 'large',
    body: 'mpv',
    resale: 0.7,
    generations: [
      gen('yp', '올 뉴 카니발 (YP)', 2014, 2020, [
        v('d22', '2.2 디젤 9인승', 'diesel', 2199, 11.5, 3020, 3920),
        v('g33', '3.3 가솔린 9인승', 'gasoline', 3342, 8.3, 3540, 3700),
      ]),
      gen('ka4', '카니발 4세대 (KA4)', 2020, 2023, [
        v('d22', '2.2 디젤 9인승', 'diesel', 2151, 13.1, 3280, 4354),
        v('g35', '3.5 가솔린 9인승', 'gasoline', 3470, 9.1, 3160, 4236),
      ]),
      gen('ka4-fl', '더 뉴 카니발', 2023, null, [
        v('g35', '3.5 가솔린 9인승', 'gasoline', 3470, 9.0, 3470, 4525),
        v('d22', '2.2 디젤 9인승', 'diesel', 2151, 13.1, 3665, 4720),
        v('h16t', '1.6 터보 하이브리드 9인승', 'hybrid', 1598, 14.0, 3925, 4980),
      ]),
    ],
  },
  {
    id: 'mohave',
    maker: 'kia',
    name: '모하비',
    segment: 'large',
    body: 'suv',
    resale: 0.85,
    generations: [
      gen('hm', '모하비 (HM)', 2008, 2019, [
        v('d30', '3.0 디젤', 'diesel', 2959, 10.2, 3900, 4850),
      ]),
      gen('hm-fl', '모하비 더 마스터', 2019, 2024, [
        v('d30', '3.0 디젤', 'diesel', 2959, 9.4, 4700, 5800),
      ]),
    ],
  },
  {
    id: 'ev6',
    maker: 'kia',
    name: 'EV6',
    segment: 'midsize',
    body: 'suv',
    generations: [
      gen('cv', 'EV6 (CV)', 2021, null, [
        v('std', '스탠다드', 'ev', 0, 5.0, 4730, 5155),
        v('lr', '롱레인지', 'ev', 0, 5.2, 5120, 6315),
      ]),
    ],
  },
  {
    id: 'ev3',
    maker: 'kia',
    name: 'EV3',
    segment: 'small',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('sv1', 'EV3 (SV1)', 2024, null, [
        v('std', '스탠다드', 'ev', 0, 5.2, 3995, 4430),
        v('lr', '롱레인지', 'ev', 0, 5.1, 4415, 4850),
      ]),
    ],
  },
];
