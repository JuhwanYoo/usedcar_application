import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

/** 쉐보레(한국GM, 옛 GM대우) */
export const CHEVROLET: CarModel[] = [
  {
    id: 'spark',
    maker: 'chevrolet',
    name: '스파크',
    segment: 'light',
    body: 'hatchback',
    resale: 1.2,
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
    id: 'aveo',
    maker: 'chevrolet',
    name: '아베오',
    segment: 'small',
    body: 'hatchback',
    resale: 1.2,
    generations: [
      gen('t300', '아베오', 2011, 2019, [
        v('g16', '1.6 가솔린', 'gasoline', 1598, 12.6, 1130, 1600, [2011, 2014]),
        v('g14t', '1.4 터보 가솔린', 'gasoline', 1362, 12.6, 1410, 2000, [2014, 2019]),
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
      gen('j300-lp', '라세티 프리미어', 2008, 2011, [
        v('g16', '1.6 가솔린', 'gasoline', 1598, 13.0, 1155, 1800),
        v('d20', '2.0 디젤', 'diesel', 1991, 15.0, 1750, 2100),
      ]),
      gen('j300', '크루즈 (J300)', 2011, 2016, [
        v('g18', '1.8 가솔린', 'gasoline', 1796, 12.4, 1700, 2200),
        v('g14t', '1.4 터보 가솔린', 'gasoline', 1362, 12.6, 1850, 2150, [2013, 2016]),
        v('d20', '2.0 디젤', 'diesel', 1998, 13.8, 2150, 2380, [2011, 2014]),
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
    resale: 1.35,
    generations: [
      gen('v300', '말리부 (8세대)', 2011, 2016, [
        v('g20', '2.0 가솔린', 'gasoline', 1998, 11.6, 2185, 3100),
        v('d20', '2.0 디젤', 'diesel', 1956, 13.3, 2703, 2920, [2014, 2015]),
      ]),
      gen('v400', '올 뉴 말리부', 2016, 2022, [
        v('g15t', '1.5 터보 가솔린', 'gasoline', 1490, 12.7, 2310, 3128, [2016, 2018]),
        v('g135t', '1.35 터보 가솔린', 'gasoline', 1341, 14.2, 2345, 3210, [2018, 2022]),
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1998, 10.8, 2957, 3340),
        v('d16', '1.6 디젤', 'diesel', 1598, 15.3, 2936, 3195, [2018, 2020]),
      ]),
    ],
  },
  {
    id: 'impala',
    maker: 'chevrolet',
    name: '임팔라',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.2,
    generations: [
      gen('gmx352', '임팔라', 2015, 2020, [
        v('g25', '2.5 가솔린', 'gasoline', 2457, 10.5, 3409, 3851),
        v('g36', '3.6 가솔린', 'gasoline', 3564, 9.2, 4191, 4536),
      ]),
    ],
  },
  {
    id: 'camaro',
    maker: 'chevrolet',
    name: '카마로',
    segment: 'midsize',
    body: 'coupe',
    resale: 0.8,
    generations: [
      gen('gen5', '카마로 (5세대)', 2011, 2015, [
        v('g36', '3.6 가솔린', 'gasoline', 3564, 9.1, 4517, 4800),
      ]),
      gen('gen6', '카마로 SS (6세대)', 2016, 2023, [
        v('g62', 'SS (6.2 가솔린)', 'gasoline', 6162, 7.4, 5098, 5507),
      ]),
    ],
  },
  {
    id: 'bolt-ev',
    maker: 'chevrolet',
    name: '볼트 EV · EUV',
    segment: 'small',
    body: 'hatchback',
    resale: 0.95,
    generations: [
      gen('bolt', '볼트 EV · EUV', 2017, 2023, [
        v('ev', '볼트 EV', 'ev', 0, 5.5, 4130, 4814),
        v('euv', '볼트 EUV', 'ev', 0, 5.4, 4490, 4490, [2022, 2023]),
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
  {
    id: 'orlando',
    maker: 'chevrolet',
    name: '올란도',
    segment: 'compact',
    body: 'mpv',
    resale: 1.05,
    generations: [
      gen('j309', '올란도', 2011, 2018, [
        v('d20', '2.0 디젤', 'diesel', 1998, 12.0, 1980, 2900, [2011, 2015]),
        v('d16', '1.6 디젤', 'diesel', 1598, 13.5, 2300, 2916, [2015, 2018]),
        v('l20', '2.0 LPGi', 'lpg', 1998, 8.0, 2000, 2450),
      ]),
    ],
  },
  {
    id: 'captiva',
    maker: 'chevrolet',
    name: '캡티바',
    segment: 'midsize',
    body: 'suv',
    resale: 1.2,
    generations: [
      gen('c140', '캡티바', 2011, 2018, [
        v('d20', '2.0 디젤', 'diesel', 1998, 12.3, 2553, 3300),
        v('d22', '2.2 디젤', 'diesel', 2231, 11.9, 2800, 3584, [2011, 2015]),
      ]),
    ],
  },
  {
    id: 'equinox',
    maker: 'chevrolet',
    name: '이쿼녹스',
    segment: 'midsize',
    body: 'suv',
    resale: 1.2,
    generations: [
      gen('eq', '이쿼녹스 (3세대)', 2018, 2020, [
        v('d16', '1.6 디젤', 'diesel', 1598, 13.3, 2987, 3892),
      ]),
      gen('eq-fl', '이쿼녹스 (부분변경)', 2022, 2024, [
        v('g15t', '1.5 터보 가솔린', 'gasoline', 1490, 11.5, 3104, 3894),
      ]),
    ],
  },
  {
    id: 'traverse',
    maker: 'chevrolet',
    name: '트래버스',
    segment: 'large',
    body: 'suv',
    resale: 0.95,
    generations: [
      gen('c1yc', '트래버스', 2019, 2024, [
        v('g36', '3.6 가솔린', 'gasoline', 3564, 8.3, 4520, 6615),
      ]),
    ],
  },
  {
    id: 'tahoe',
    maker: 'chevrolet',
    name: '타호',
    segment: 'large',
    body: 'suv',
    resale: 0.85,
    generations: [
      gen('t1uc', '타호 (5세대)', 2022, null, [
        v('g62', '6.2 가솔린', 'gasoline', 6162, 6.4, 9253, 9500),
      ]),
    ],
  },
  {
    id: 'colorado',
    maker: 'chevrolet',
    name: '콜로라도',
    segment: 'midsize',
    body: 'pickup',
    taxClass: 'cargo',
    resale: 0.85,
    generations: [
      gen('gmt31xx', '콜로라도 (2세대)', 2019, 2023, [
        v('g36', '3.6 가솔린', 'gasoline', 3649, 8.1, 3855, 4889),
      ]),
      gen('31xx-2', '올 뉴 콜로라도 (3세대)', 2024, null, [
        v('g27t', '2.7 터보 가솔린', 'gasoline', 2727, 8.1, 7279, 7279),
      ]),
    ],
  },
];
