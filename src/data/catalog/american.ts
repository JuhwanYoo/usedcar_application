import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

export const FORD: CarModel[] = [
  {
    id: 'ford-mustang',
    maker: 'ford',
    name: '머스탱',
    segment: 'midsize',
    body: 'coupe',
    resale: 0.65,
    generations: [
      gen('s197', '머스탱 (5세대)', 2005, 2014, [
        v('v6', 'V6 (3.7 · 4.0 가솔린)', 'gasoline', 3726, 8.8, 3600, 4800),
      ]),
      gen('s550', '머스탱 (6세대)', 2015, 2023, [
        v('g23t', '2.3 에코부스트', 'gasoline', 2261, 9.4, 4535, 5570),
        v('gt', '5.0 GT', 'gasoline', 5038, 7.5, 6035, 6940),
      ]),
      gen('s650', '머스탱 (7세대)', 2024, null, [
        v('g23t', '2.3 에코부스트', 'gasoline', 2261, 9.6, 5990, 6700),
        v('gt', '5.0 GT', 'gasoline', 5038, 7.2, 7990, 8600),
      ]),
    ],
  },
  {
    id: 'ford-mondeo',
    maker: 'ford',
    name: '몬데오',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.15,
    generations: [
      gen('cd391', '몬데오 (4세대)', 2015, 2019, [
        v('d20', '2.0 TDCi (디젤)', 'diesel', 1997, 15.9, 3990, 4330),
      ]),
    ],
  },
  {
    id: 'ford-taurus',
    maker: 'ford',
    name: '토러스',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.15,
    generations: [
      gen('d258', '토러스 (6세대)', 2010, 2018, [
        v('g35', '3.5 가솔린', 'gasoline', 3496, 9.2, 3950, 4500),
        v('g20t', '2.0 에코부스트', 'gasoline', 1999, 10.4, 3950, 4500, [2012, 2018]),
      ]),
    ],
  },
  {
    id: 'ford-kuga',
    maker: 'ford',
    name: '쿠가',
    segment: 'compact',
    body: 'suv',
    resale: 1.2,
    generations: [
      gen('c520', '쿠가 (2세대)', 2015, 2019, [
        v('d20', '2.0 TDCi (디젤)', 'diesel', 1997, 12.8, 3940, 4540),
      ]),
    ],
  },
  {
    id: 'ford-bronco',
    maker: 'ford',
    name: '브롱코',
    segment: 'midsize',
    body: 'suv',
    resale: 0.75,
    generations: [
      gen('u725', '브롱코 (6세대)', 2022, null, [
        v('g27t', '2.7 에코부스트', 'gasoline', 2694, 8.2, 6900, 8160),
      ]),
    ],
  },
  {
    id: 'ford-explorer',
    maker: 'ford',
    name: '익스플로러',
    segment: 'large',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('u502', '익스플로러 (5세대)', 2011, 2019, [
        v('g35', '3.5 가솔린', 'gasoline', 3496, 7.6, 5250, 5540),
        v('g20t', '2.0 에코부스트', 'gasoline', 1999, 8.9, 4610, 4760, [2012, 2015]),
        v('g23t', '2.3 에코부스트', 'gasoline', 2261, 7.9, 5460, 5790, [2016, 2019]),
      ]),
      gen('u625', '익스플로러 (6세대)', 2020, null, [
        v('g23t', '2.3 에코부스트', 'gasoline', 2261, 8.9, 5990, 6900),
        v('g30t', '3.0 에코부스트 (플래티넘)', 'gasoline', 2956, 8.3, 6760, 7160, [2021, 2023]),
      ]),
    ],
  },
  {
    id: 'ford-expedition',
    maker: 'ford',
    name: '익스페디션',
    segment: 'large',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('u553', '익스페디션 (4세대)', 2021, null, [
        v('g35t', '3.5 에코부스트', 'gasoline', 3496, 7.4, 8240, 9400),
      ]),
    ],
  },
  {
    id: 'ford-ranger',
    maker: 'ford',
    name: '레인저',
    segment: 'midsize',
    body: 'pickup',
    taxClass: 'cargo',
    resale: 0.85,
    generations: [
      gen('t6', '레인저 (T6)', 2021, 2022, [
        v('wildtrak', '와일드트랙 (2.0 디젤)', 'diesel', 1996, 10.0, 4990, 4990),
        v('raptor', '랩터 (2.0 디젤)', 'diesel', 1996, 8.9, 6390, 6390),
      ]),
      gen('p703', '넥스트 제너레이션 레인저', 2023, null, [
        v('wildtrak', '와일드트랙 (2.0 디젤)', 'diesel', 1996, 10.1, 6350, 6350),
        v('raptor', '랩터 (2.0 디젤)', 'diesel', 1996, 9.0, 7990, 7990),
      ]),
    ],
  },
];

export const LINCOLN: CarModel[] = [
  {
    id: 'lincoln-mkz',
    maker: 'lincoln',
    name: 'MKZ',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('cd533', 'MKZ (2세대)', 2013, 2020, [
        v('g20t', '2.0 에코부스트', 'gasoline', 1999, 10.2, 4700, 5300),
        v('h20', '2.0 하이브리드', 'hybrid', 1999, 16.3, 5070, 5800),
      ]),
    ],
  },
  {
    id: 'lincoln-continental',
    maker: 'lincoln',
    name: '컨티넨탈',
    segment: 'large',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('d544', '컨티넨탈 (10세대)', 2016, 2020, [
        v('g30t', '3.0 터보 가솔린', 'gasoline', 2956, 7.5, 8250, 8940),
      ]),
    ],
  },
  {
    id: 'lincoln-mkc',
    maker: 'lincoln',
    name: 'MKC',
    segment: 'compact',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('cx482', 'MKC', 2014, 2019, [
        v('g20t', '2.0 에코부스트', 'gasoline', 1999, 8.8, 4960, 5300),
      ]),
    ],
  },
  {
    id: 'lincoln-corsair',
    maker: 'lincoln',
    name: '코세어',
    segment: 'compact',
    body: 'suv',
    generations: [
      gen('cx483', '코세어', 2020, null, [
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1999, 9.2, 5640, 6600),
      ]),
    ],
  },
  {
    id: 'lincoln-mkx',
    maker: 'lincoln',
    name: 'MKX',
    segment: 'midsize',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('u388', 'MKX (1세대)', 2007, 2015, [
        v('g37', '3.5 · 3.7 가솔린', 'gasoline', 3726, 8.3, 5300, 5800),
      ]),
      gen('u540-mkx', 'MKX (2세대)', 2016, 2018, [
        v('g27t', '2.7 에코부스트', 'gasoline', 2694, 7.6, 6300, 6600),
      ]),
    ],
  },
  {
    id: 'lincoln-nautilus',
    maker: 'lincoln',
    name: '노틸러스',
    segment: 'midsize',
    body: 'suv',
    generations: [
      gen('u540', '노틸러스 (1세대)', 2019, 2023, [
        v('g27t', '2.7 터보 가솔린', 'gasoline', 2694, 8.7, 5870, 6890),
      ]),
      gen('cdx707', '올 뉴 노틸러스 (2세대)', 2023, null, [
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1999, 9.0, 7740, 7740),
      ]),
    ],
  },
  {
    id: 'lincoln-aviator',
    maker: 'lincoln',
    name: '에비에이터',
    segment: 'large',
    body: 'suv',
    resale: 0.95,
    generations: [
      gen('u611', '에비에이터', 2020, null, [
        v('g30t', '3.0 터보 가솔린', 'gasoline', 2956, 8.1, 8320, 10600),
      ]),
    ],
  },
  {
    id: 'lincoln-navigator',
    maker: 'lincoln',
    name: '네비게이터',
    segment: 'large',
    body: 'suv',
    resale: 0.8,
    generations: [
      gen('u554', '네비게이터 (4세대)', 2021, null, [
        v('g35t', '3.5 터보 가솔린', 'gasoline', 3496, 7.2, 11840, 13500),
      ]),
    ],
  },
];

/** 지프. 플러그인 하이브리드(4xe)는 넣지 않았다. */
export const JEEP: CarModel[] = [
  {
    id: 'jeep-renegade',
    maker: 'jeep',
    name: '레니게이드',
    segment: 'small',
    body: 'suv',
    resale: 1.05,
    generations: [
      gen('bu', '레니게이드', 2015, 2024, [
        v('g24', '2.4 가솔린', 'gasoline', 2360, 10.0, 3480, 4140, [2015, 2022]),
        v('d20', '2.0 디젤', 'diesel', 1956, 12.3, 3790, 4390, [2015, 2019]),
        v('g13t', '1.3 터보 가솔린', 'gasoline', 1332, 11.7, 4190, 4690, [2023, 2024]),
      ]),
    ],
  },
  {
    id: 'jeep-avenger',
    maker: 'jeep',
    name: '어벤저',
    segment: 'small',
    body: 'suv',
    generations: [gen('jj', '어벤저', 2024, null, [v('ev', '전기', 'ev', 0, 5.0, 5290, 5640)])],
  },
  {
    id: 'jeep-compass',
    maker: 'jeep',
    name: '컴패스',
    segment: 'small',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('mk', '컴패스 (1세대)', 2007, 2016, [
        v('g24', '2.4 가솔린', 'gasoline', 2360, 9.6, 2990, 3490),
      ]),
      gen('mp', '컴패스 (2세대)', 2018, null, [
        v('g24', '2.4 가솔린', 'gasoline', 2360, 9.5, 3990, 5640),
      ]),
    ],
  },
  {
    id: 'jeep-cherokee',
    maker: 'jeep',
    name: '체로키',
    segment: 'compact',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('kl', '체로키 (KL)', 2014, 2022, [
        v('g24', '2.4 가솔린', 'gasoline', 2360, 9.6, 4330, 5180),
        v('d20', '2.0 · 2.2 디젤', 'diesel', 1956, 12.4, 4830, 5890, [2014, 2020]),
      ]),
    ],
  },
  {
    id: 'jeep-wrangler',
    maker: 'jeep',
    name: '랭글러',
    segment: 'midsize',
    body: 'suv',
    resale: 0.5,
    keywords: ['더 뉴 랭글러'],
    generations: [
      gen('jk', '랭글러 (JK)', 2007, 2018, [
        v('d28', '2.8 CRD (디젤)', 'diesel', 2776, 9.6, 3990, 4840),
        v('g36', '3.6 가솔린', 'gasoline', 3604, 7.4, 3990, 5040, [2012, 2018]),
      ]),
      // 부분변경(더 뉴 랭글러)도 같은 세대다. 연식을 고르면 그해에 팔리던 구성과 사진이 나온다
      gen('jl', '랭글러 (JL)', 2018, null, [
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1995, 8.6, 4940, 6590, [2018, 2023]),
        // 2024년식부터 부분변경 모델 (2024년 1월 출시)
        v('g20t-fl', '2.0 터보 가솔린', 'gasoline', 1995, 8.0, 6970, 8240, [2024, null]),
      ]),
    ],
  },
  {
    id: 'jeep-grand-cherokee',
    maker: 'jeep',
    name: '그랜드 체로키',
    segment: 'large',
    body: 'suv',
    resale: 0.95,
    generations: [
      gen('wk2', '그랜드 체로키 (WK2)', 2011, 2021, [
        v('g36', '3.6 가솔린', 'gasoline', 3604, 7.8, 5590, 7240),
        v('d30', '3.0 디젤', 'diesel', 2987, 10.5, 6590, 7940, [2011, 2019]),
      ]),
      gen('wl', '그랜드 체로키 · 그랜드 체로키 L (WL)', 2021, null, [
        v('g36', '3.6 가솔린', 'gasoline', 3604, 7.6, 7980, 9880),
      ]),
    ],
  },
  {
    id: 'jeep-gladiator',
    maker: 'jeep',
    name: '글래디에이터',
    segment: 'midsize',
    body: 'pickup',
    taxClass: 'cargo',
    resale: 0.7,
    generations: [
      gen('jt', '글래디에이터 (JT)', 2020, null, [
        v('g36', '3.6 가솔린', 'gasoline', 3604, 6.5, 6990, 8510),
      ]),
    ],
  },
];

export const CADILLAC: CarModel[] = [
  {
    id: 'cadillac-ats',
    maker: 'cadillac',
    name: 'ATS',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.15,
    generations: [
      gen('a1sl', 'ATS', 2013, 2019, [v('g20t', '2.0 터보 가솔린', 'gasoline', 1998, 11.0, 4400, 5510)]),
    ],
  },
  {
    id: 'cadillac-ct4',
    maker: 'cadillac',
    name: 'CT4',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('a2ll', 'CT4', 2020, 2024, [v('g20t', '2.0 터보 가솔린', 'gasoline', 1998, 10.6, 4935, 5260)]),
    ],
  },
  {
    id: 'cadillac-cts',
    maker: 'cadillac',
    name: 'CTS',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.15,
    generations: [
      gen('gmx322', 'CTS (2세대)', 2008, 2013, [
        v('g30', '3.0 가솔린', 'gasoline', 2997, 9.4, 4780, 5650),
        v('g36', '3.6 가솔린', 'gasoline', 3564, 9.1, 5650, 6340),
      ]),
      gen('a1ll', 'CTS (3세대)', 2014, 2019, [
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1998, 10.3, 5450, 6900),
      ]),
    ],
  },
  {
    id: 'cadillac-ct5',
    maker: 'cadillac',
    name: 'CT5',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.05,
    generations: [
      gen('a2ll5', 'CT5', 2019, null, [v('g20t', '2.0 터보 가솔린', 'gasoline', 1998, 10.2, 5428, 6200)]),
    ],
  },
  {
    id: 'cadillac-ct6',
    maker: 'cadillac',
    name: 'CT6',
    segment: 'large',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('o1sl', 'CT6', 2016, 2020, [
        v('g36', '3.6 가솔린', 'gasoline', 3649, 8.5, 7880, 9768),
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1998, 10.2, 6980, 7400, [2017, 2019]),
      ]),
    ],
  },
  {
    id: 'cadillac-xt4',
    maker: 'cadillac',
    name: 'XT4',
    segment: 'small',
    body: 'suv',
    resale: 1.05,
    generations: [
      gen('e2ul', 'XT4', 2021, null, [v('g20t', '2.0 터보 가솔린', 'gasoline', 1998, 10.0, 5531, 5800)]),
    ],
  },
  {
    id: 'cadillac-srx',
    maker: 'cadillac',
    name: 'SRX',
    segment: 'midsize',
    body: 'suv',
    resale: 1.15,
    generations: [
      gen('gmt166', 'SRX (2세대)', 2010, 2016, [
        v('g30', '3.0 가솔린', 'gasoline', 2997, 8.1, 6350, 7250, [2010, 2012]),
        v('g36', '3.6 가솔린', 'gasoline', 3564, 7.8, 6100, 7300, [2012, 2016]),
      ]),
    ],
  },
  {
    id: 'cadillac-xt5',
    maker: 'cadillac',
    name: 'XT5',
    segment: 'midsize',
    body: 'suv',
    resale: 1.05,
    generations: [
      gen('c1ul', 'XT5', 2016, null, [v('g36', '3.6 가솔린', 'gasoline', 3649, 8.4, 6580, 8100)]),
    ],
  },
  {
    id: 'cadillac-xt6',
    maker: 'cadillac',
    name: 'XT6',
    segment: 'large',
    body: 'suv',
    generations: [
      gen('c1tl', 'XT6', 2020, null, [v('g36', '3.6 가솔린', 'gasoline', 3649, 8.3, 8347, 9100)]),
    ],
  },
  {
    id: 'cadillac-lyriq',
    maker: 'cadillac',
    name: '리릭',
    segment: 'large',
    body: 'suv',
    resale: 0.9,
    generations: [gen('bev3', '리릭', 2024, null, [v('ev', '전기 (AWD)', 'ev', 0, 3.9, 10696, 10896)])],
  },
  {
    id: 'cadillac-escalade',
    maker: 'cadillac',
    name: '에스컬레이드',
    segment: 'large',
    body: 'suv',
    resale: 0.7,
    generations: [
      gen('gmt900', '에스컬레이드 (3세대)', 2007, 2014, [
        v('g62', '6.2 가솔린', 'gasoline', 6162, 5.9, 12900, 13800),
      ]),
      gen('k2xl', '에스컬레이드 (4세대)', 2015, 2020, [
        v('g62', '6.2 가솔린', 'gasoline', 6162, 6.8, 12780, 13817),
      ]),
      gen('t1xl', '에스컬레이드 (5세대)', 2021, null, [
        v('g62', '6.2 가솔린', 'gasoline', 6162, 6.5, 15357, 18807),
      ]),
    ],
  },
];
