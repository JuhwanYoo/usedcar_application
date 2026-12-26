import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

export const GENESIS: CarModel[] = [
  {
    id: 'g70',
    maker: 'genesis',
    name: 'G70',
    segment: 'midsize',
    body: 'sedan',
    generations: [
      gen('ik', 'G70 (IK)', 2017, 2020, [
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1998, 10.7, 3750, 4295),
        v('d22', '2.2 디젤', 'diesel', 2199, 14.5, 4080, 4575),
        v('g33t', '3.3 터보 가솔린', 'gasoline', 3342, 8.9, 4490, 5180),
      ]),
      gen('ik-fl', '더 뉴 G70', 2020, null, [
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1998, 10.7, 4035, 4650, [2020, 2023]),
        v('g25t', '2.5 터보 가솔린', 'gasoline', 2497, 10.2, 4315, 4800, [2023, null]),
        v('d22', '2.2 디젤', 'diesel', 2199, 14.3, 4359, 4900, [2020, 2022]),
        v('g33t', '3.3 터보 가솔린', 'gasoline', 3342, 8.9, 4585, 5500),
      ]),
    ],
  },
  {
    id: 'g80',
    maker: 'genesis',
    name: 'G80',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 0.95,
    generations: [
      gen('dh', '제네시스 (DH)', 2013, 2016, [
        v('g33', '3.3 가솔린', 'gasoline', 3342, 9.4, 4660, 5510),
        v('g38', '3.8 가솔린', 'gasoline', 3778, 9.0, 5510, 6960),
      ]),
      gen('dh-g80', 'G80 (DH)', 2016, 2020, [
        v('g33', '3.3 가솔린', 'gasoline', 3342, 9.6, 4810, 5700),
        v('g38', '3.8 가솔린', 'gasoline', 3778, 9.2, 6170, 7170),
        v('d22', '2.2 디젤', 'diesel', 2199, 13.8, 5170, 5700, [2018, 2020]),
      ]),
      gen('rg3', 'G80 (RG3)', 2020, null, [
        v('g25t', '2.5 터보 가솔린', 'gasoline', 2497, 10.8, 5247, 6800),
        v('g35t', '3.5 터보 가솔린', 'gasoline', 3470, 9.2, 5907, 7800),
        v('d22', '2.2 디젤', 'diesel', 2151, 14.6, 5497, 6500, [2020, 2022]),
      ]),
    ],
  },
  {
    id: 'g90',
    maker: 'genesis',
    name: 'G90',
    segment: 'large',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('hi', 'EQ900', 2015, 2018, [
        v('g38', '3.8 가솔린', 'gasoline', 3778, 8.7, 7300, 10700),
        v('g33t', '3.3 터보 가솔린', 'gasoline', 3342, 8.5, 7700, 11100),
      ]),
      gen('hi-fl', 'G90 (HI)', 2018, 2021, [
        v('g38', '3.8 가솔린', 'gasoline', 3778, 8.9, 7706, 10995),
        v('g33t', '3.3 터보 가솔린', 'gasoline', 3342, 8.8, 8099, 11388),
      ]),
      gen('rs4', 'G90 (RS4)', 2021, null, [
        v('g35t', '3.5 터보 가솔린', 'gasoline', 3470, 9.3, 8957, 13000),
      ]),
    ],
  },
  {
    id: 'gv70',
    maker: 'genesis',
    name: 'GV70',
    segment: 'midsize',
    body: 'suv',
    resale: 0.85,
    generations: [
      gen('jk1', 'GV70 (JK1)', 2020, null, [
        v('g25t', '2.5 터보 가솔린', 'gasoline', 2497, 10.7, 4880, 6300),
        v('g35t', '3.5 터보 가솔린', 'gasoline', 3470, 8.6, 5830, 7200),
        v('d22', '2.2 디젤', 'diesel', 2151, 13.6, 5130, 6400, [2020, 2023]),
      ]),
    ],
  },
  {
    id: 'gv80',
    maker: 'genesis',
    name: 'GV80',
    segment: 'large',
    body: 'suv',
    resale: 0.85,
    generations: [
      gen('jx1', 'GV80 (JX1)', 2020, null, [
        v('g25t', '2.5 터보 가솔린', 'gasoline', 2497, 9.7, 6037, 7700),
        v('g35t', '3.5 터보 가솔린', 'gasoline', 3470, 8.6, 6587, 8800),
        v('d30', '3.0 디젤', 'diesel', 2996, 11.8, 6437, 8100, [2020, 2023]),
      ]),
    ],
  },
];

export const KGM: CarModel[] = [
  {
    id: 'tivoli',
    maker: 'kgm',
    name: '티볼리',
    segment: 'small',
    body: 'suv',
    resale: 1.2,
    generations: [
      gen('x100', '티볼리 (X100)', 2015, 2019, [
        v('g16', '1.6 가솔린', 'gasoline', 1597, 11.4, 1606, 2400),
        v('d16', '1.6 디젤', 'diesel', 1597, 14.7, 2008, 2500),
      ]),
      gen('x150', '베리 뉴 티볼리', 2019, null, [
        v('g15t', '1.5 터보 가솔린', 'gasoline', 1497, 11.6, 1678, 2500),
        v('d16', '1.6 디젤', 'diesel', 1597, 14.5, 2055, 2535, [2019, 2020]),
      ]),
    ],
  },
  {
    id: 'korando',
    maker: 'kgm',
    name: '코란도',
    segment: 'compact',
    body: 'suv',
    resale: 1.3,
    generations: [
      gen('c200', '코란도 C', 2011, 2019, [
        v('d20', '2.0 디젤', 'diesel', 1998, 13.5, 2000, 2800, [2011, 2015]),
        v('d22', '2.2 디젤', 'diesel', 2157, 13.3, 2243, 2877, [2015, 2019]),
      ]),
      gen('c300', '뷰티풀 코란도 (C300)', 2019, null, [
        v('g15t', '1.5 터보 가솔린', 'gasoline', 1497, 11.3, 2216, 2903),
        v('d16', '1.6 디젤', 'diesel', 1597, 14.5, 2216, 2813, [2019, 2022]),
      ]),
    ],
  },
  {
    id: 'torres',
    maker: 'kgm',
    name: '토레스',
    segment: 'midsize',
    body: 'suv',
    resale: 1.15,
    generations: [
      gen('j100', '토레스 (J100)', 2022, null, [
        v('g15t', '1.5 터보 가솔린', 'gasoline', 1497, 11.2, 2740, 3711),
      ]),
    ],
  },
  {
    id: 'torres-evx',
    maker: 'kgm',
    name: '토레스 EVX',
    segment: 'midsize',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('u100', '토레스 EVX', 2023, null, [v('ev', '전기', 'ev', 0, 5.0, 4750, 4960)]),
    ],
  },
  {
    id: 'rexton',
    maker: 'kgm',
    name: '렉스턴',
    segment: 'large',
    body: 'suv',
    resale: 1.15,
    generations: [
      gen('y400', 'G4 렉스턴', 2017, 2020, [
        v('d22', '2.2 디젤', 'diesel', 2157, 10.5, 3350, 4510),
      ]),
      gen('y450', '올 뉴 렉스턴', 2020, null, [
        v('d22', '2.2 디젤', 'diesel', 2157, 11.6, 3717, 5200),
      ]),
    ],
  },
];

export const RENAULT: CarModel[] = [
  {
    id: 'sm3',
    maker: 'renault',
    name: 'SM3',
    segment: 'compact',
    body: 'sedan',
    resale: 1.25,
    generations: [
      gen('l38', 'SM3 (2세대)', 2009, 2020, [
        v('g16', '1.6 가솔린', 'gasoline', 1598, 15.0, 1444, 1979),
      ]),
    ],
  },
  {
    id: 'sm5',
    maker: 'renault',
    name: 'SM5',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.3,
    generations: [
      gen('l43', 'SM5 (3세대)', 2010, 2019, [
        v('g20', '2.0 가솔린', 'gasoline', 1998, 12.6, 2080, 2810),
        v('l20', '2.0 LPi', 'lpg', 1998, 9.6, 1800, 2500),
      ]),
    ],
  },
  {
    id: 'sm6',
    maker: 'renault',
    name: 'SM6',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.4,
    generations: [
      gen('lfd', 'SM6', 2016, 2020, [
        v('g20', '2.0 가솔린', 'gasoline', 1997, 12.3, 2420, 3260),
        v('g16t', '1.6 터보 가솔린', 'gasoline', 1618, 12.8, 2805, 3250),
        v('d15', '1.5 디젤', 'diesel', 1461, 17.0, 2575, 2950),
        v('l20', '2.0 LPe', 'lpg', 1998, 9.3, 2325, 2980),
      ]),
      gen('lfd-fl', '더 뉴 SM6', 2020, 2025, [
        v('g13t', '1.3 터보 가솔린', 'gasoline', 1332, 13.6, 2450, 3265),
        v('g18t', '1.8 터보 가솔린', 'gasoline', 1798, 11.8, 3073, 3422),
        v('l20', '2.0 LPe', 'lpg', 1998, 9.5, 2401, 3049),
      ]),
    ],
  },
  {
    id: 'qm6',
    maker: 'renault',
    name: 'QM6',
    segment: 'midsize',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('hzg', 'QM6', 2016, null, [
        v('g20', '2.0 가솔린', 'gasoline', 1997, 11.7, 2445, 3505, [2017, null]),
        v('d20', '2.0 디젤', 'diesel', 1995, 12.8, 2770, 3505, [2016, 2021]),
        v('l20', '2.0 LPe', 'lpg', 1998, 8.9, 2376, 3765, [2019, null]),
      ]),
    ],
  },
  {
    id: 'xm3',
    maker: 'renault',
    name: 'XM3 (아르카나)',
    segment: 'small',
    body: 'suv',
    resale: 1.05,
    generations: [
      gen('lj', 'XM3 · 아르카나', 2020, null, [
        v('g16', '1.6 가솔린', 'gasoline', 1598, 13.6, 1719, 2425),
        v('g13t', '1.3 터보 가솔린', 'gasoline', 1332, 13.5, 2083, 2964),
        v('h16', '1.6 하이브리드', 'hybrid', 1598, 17.4, 2845, 3401, [2022, null]),
      ]),
    ],
  },
  {
    id: 'grand-koleos',
    maker: 'renault',
    name: '그랑 콜레오스',
    segment: 'midsize',
    body: 'suv',
    generations: [
      gen('ah', '그랑 콜레오스', 2024, null, [
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1969, 11.1, 3442, 4345),
        v('h15t', '1.5 터보 하이브리드', 'hybrid', 1499, 15.7, 3777, 4567),
      ]),
    ],
  },
];

export const CHEVROLET: CarModel[] = [
  {
    id: 'spark',
    maker: 'chevrolet',
    name: '스파크',
    segment: 'light',
    body: 'hatchback',
    generations: [
      gen('m300', '스파크 (M300)', 2011, 2015, [
        v('g10', '1.0 가솔린', 'gasoline', 995, 14.8, 870, 1300),
      ]),
      gen('m400', '더 넥스트 스파크', 2015, 2022, [
        v('g10', '1.0 가솔린', 'gasoline', 999, 15.0, 982, 1487),
      ]),
    ],
  },
  {
    id: 'cruze',
    maker: 'chevrolet',
    name: '크루즈',
    segment: 'compact',
    body: 'sedan',
    resale: 1.3,
    generations: [
      gen('j300', '크루즈 (J300)', 2011, 2016, [
        v('g18', '1.8 가솔린', 'gasoline', 1796, 12.4, 1700, 2200),
        v('g14t', '1.4 터보 가솔린', 'gasoline', 1362, 12.6, 1850, 2150, [2013, 2016]),
      ]),
      gen('d2lc', '올 뉴 크루즈', 2017, 2018, [
        v('g14t', '1.4 터보 가솔린', 'gasoline', 1399, 13.5, 1690, 2349),
      ]),
    ],
  },
  {
    id: 'malibu',
    maker: 'chevrolet',
    name: '말리부',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.25,
    generations: [
      gen('v300', '말리부 (8세대)', 2011, 2016, [
        v('g20', '2.0 가솔린', 'gasoline', 1998, 11.6, 2185, 3100),
      ]),
      gen('v400', '올 뉴 말리부', 2016, 2022, [
        v('g15t', '1.5 터보 가솔린', 'gasoline', 1490, 12.7, 2310, 3128, [2016, 2018]),
        v('g135t', '1.35 터보 가솔린', 'gasoline', 1341, 14.2, 2345, 3210, [2018, 2022]),
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1998, 10.8, 2957, 3340),
      ]),
    ],
  },
  {
    id: 'trax',
    maker: 'chevrolet',
    name: '트랙스',
    segment: 'small',
    body: 'suv',
    resale: 1.2,
    generations: [
      gen('u200', '트랙스', 2013, 2022, [
        v('g14t', '1.4 터보 가솔린', 'gasoline', 1362, 12.2, 1634, 2481),
        v('d16', '1.6 디젤', 'diesel', 1598, 14.6, 2085, 2606, [2015, 2019]),
      ]),
    ],
  },
  {
    id: 'trailblazer',
    maker: 'chevrolet',
    name: '트레일블레이저',
    segment: 'small',
    body: 'suv',
    resale: 1.05,
    generations: [
      gen('9bqc', '트레일블레이저', 2020, null, [
        v('g12t', '1.2 터보 가솔린', 'gasoline', 1199, 12.6, 1959, 2300, [2020, 2023]),
        v('g135t', '1.35 터보 가솔린', 'gasoline', 1341, 13.2, 2207, 3099),
      ]),
    ],
  },
  {
    id: 'trax-crossover',
    maker: 'chevrolet',
    name: '트랙스 크로스오버',
    segment: 'small',
    body: 'suv',
    resale: 0.95,
    generations: [
      gen('9bqx', '트랙스 크로스오버', 2023, null, [
        v('g12t', '1.2 터보 가솔린', 'gasoline', 1199, 12.7, 2052, 2880),
      ]),
    ],
  },
];
