import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

/** KG모빌리티(옛 쌍용자동차) */
export const KGM: CarModel[] = [
  {
    id: 'tivoli',
    maker: 'kgm',
    name: '티볼리',
    segment: 'small',
    body: 'suv',
    resale: 1.25,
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
    id: 'korando-ev',
    maker: 'kgm',
    name: '코란도 EV',
    segment: 'compact',
    body: 'suv',
    resale: 1.1,
    keywords: ['코란도 이모션'],
    generations: [
      gen('e100', '코란도 이모션 · 코란도 EV', 2022, null, [
        v('ev', '전기', 'ev', 0, 5.0, 4028, 4598),
      ]),
    ],
  },
  {
    id: 'torres',
    maker: 'kgm',
    name: '토레스',
    segment: 'midsize',
    body: 'suv',
    resale: 1.6,
    generations: [
      gen('j100', '토레스 (J100)', 2022, null, [
        v('g15t', '1.5 터보 가솔린', 'gasoline', 1497, 11.2, 2740, 3711),
        v('h15t', '1.5 터보 하이브리드', 'hybrid', 1497, 15.7, 3140, 3635, [2025, null]),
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
    id: 'actyon',
    maker: 'kgm',
    name: '액티언',
    segment: 'midsize',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('c100', '액티언 (1세대)', 2005, 2010, [
        v('d20', '2.0 디젤', 'diesel', 1998, 12.0, 1741, 2650),
      ]),
      gen('j120', '액티언 (2세대)', 2024, null, [
        v('g15t', '1.5 터보 가솔린', 'gasoline', 1497, 11.0, 3395, 3649),
        v('h15t', '1.5 터보 하이브리드', 'hybrid', 1497, 15.0, 3695, 3695, [2025, null]),
      ]),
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
      gen('y290', '렉스턴 W', 2012, 2017, [
        v('d20', '2.0 디젤', 'diesel', 1998, 12.0, 2733, 3633, [2012, 2015]),
        v('d22', '2.2 디젤', 'diesel', 2157, 12.0, 2818, 3876, [2015, 2017]),
      ]),
      gen('y400', 'G4 렉스턴', 2017, 2020, [
        v('d22', '2.2 디젤', 'diesel', 2157, 10.5, 3350, 4510),
      ]),
      gen('y450', '올 뉴 렉스턴', 2020, null, [
        v('d22', '2.2 디젤', 'diesel', 2157, 11.6, 3717, 5200),
      ]),
    ],
  },
  {
    id: 'korando-turismo',
    maker: 'kgm',
    name: '코란도 투리스모',
    segment: 'large',
    body: 'mpv',
    resale: 1.1,
    generations: [
      // 11인승은 승합차라 세금이 다르다. 여기서는 승용으로 등록되는 9인승만 다룬다.
      gen('a150', '코란도 투리스모', 2013, 2019, [
        v('d20', '2.0 디젤 9인승', 'diesel', 1998, 11.3, 2480, 3564, [2013, 2015]),
        v('d22', '2.2 디젤 9인승', 'diesel', 2157, 10.6, 2838, 3524, [2015, 2019]),
      ]),
    ],
  },
  {
    id: 'chairman-w',
    maker: 'kgm',
    name: '체어맨 W',
    segment: 'large',
    body: 'sedan',
    resale: 1.2,
    generations: [
      gen('w200', '체어맨 W', 2008, 2017, [
        v('g32', 'CW600 (3.2 가솔린)', 'gasoline', 3199, 7.8, 5740, 6585),
        v('g36', 'CW700 (3.6 가솔린)', 'gasoline', 3598, 7.5, 6750, 8800),
        v('g50', 'V8 5000 (5.0 가솔린)', 'gasoline', 4966, 6.9, 9260, 11000),
      ]),
    ],
  },
  {
    id: 'korando-sports',
    maker: 'kgm',
    name: '코란도 스포츠',
    segment: 'midsize',
    body: 'pickup',
    taxClass: 'cargo',
    resale: 0.95,
    keywords: ['액티언 스포츠'],
    generations: [
      gen('q100', '액티언 스포츠', 2006, 2011, [
        v('d20', '2.0 디젤', 'diesel', 1998, 11.6, 1900, 2540),
      ]),
      gen('q150', '코란도 스포츠', 2012, 2017, [
        v('d20', '2.0 디젤', 'diesel', 1998, 11.8, 2041, 2723, [2012, 2016]),
        v('d22', '2.2 디젤', 'diesel', 2157, 11.4, 2168, 2999, [2016, 2017]),
      ]),
    ],
  },
  {
    id: 'rexton-sports',
    maker: 'kgm',
    name: '렉스턴 스포츠 · 칸',
    segment: 'midsize',
    body: 'pickup',
    taxClass: 'cargo',
    resale: 0.95,
    keywords: ['무쏘 스포츠', '무쏘 칸'],
    generations: [
      gen('q200', '렉스턴 스포츠 · 칸', 2018, 2021, [
        v('d22', '2.2 디젤', 'diesel', 2157, 10.5, 2320, 3510),
      ]),
      gen('q250', '뉴 렉스턴 스포츠 · 칸 (무쏘 스포츠)', 2021, 2025, [
        v('d22', '2.2 디젤', 'diesel', 2157, 10.9, 2519, 4100),
      ]),
    ],
  },
  {
    id: 'musso',
    maker: 'kgm',
    name: '무쏘',
    segment: 'midsize',
    body: 'pickup',
    taxClass: 'cargo',
    resale: 0.9,
    generations: [
      gen('q300', '무쏘 (2026년 신형)', 2026, null, [
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1998, 8.4, 2990, 3990),
        v('d22', '2.2 디젤', 'diesel', 2157, 10.3, 3170, 4170),
      ]),
    ],
  },
  {
    id: 'musso-ev',
    maker: 'kgm',
    name: '무쏘 EV',
    segment: 'midsize',
    body: 'pickup',
    taxClass: 'cargo',
    resale: 0.9,
    generations: [
      gen('o100', '무쏘 EV', 2025, null, [
        v('2wd', '2WD', 'ev', 0, 4.2, 4800, 5130),
        v('awd', 'AWD', 'ev', 0, 3.7, 5200, 5530),
      ]),
    ],
  },
];
