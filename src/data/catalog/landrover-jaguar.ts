import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

/** 랜드로버. 플러그인 하이브리드(P400e 등)와 SV 계열은 넣지 않았다. */
export const LANDROVER: CarModel[] = [
  {
    id: 'lr-freelander',
    maker: 'landrover',
    name: '프리랜더 2',
    segment: 'compact',
    body: 'suv',
    resale: 1.15,
    generations: [
      gen('l359', '프리랜더 2', 2007, 2014, [
        v('d22', '2.2 TD4 · SD4 (디젤)', 'diesel', 2179, 11.8, 4990, 6400),
      ]),
    ],
  },
  {
    id: 'lr-evoque',
    maker: 'landrover',
    name: '레인지로버 이보크',
    segment: 'small',
    body: 'suv',
    resale: 1.05,
    generations: [
      gen('l538', '레인지로버 이보크 (1세대)', 2011, 2018, [
        v('d22', '2.2 SD4 · TD4 (디젤)', 'diesel', 2179, 13.3, 6610, 9000, [2011, 2015]),
        v('d20', '2.0 TD4 (디젤)', 'diesel', 1999, 13.8, 6600, 8120, [2016, 2018]),
      ]),
      gen('l551', '레인지로버 이보크 (2세대)', 2019, null, [
        v('d20', 'D150 · D180 · D200 (2.0 디젤)', 'diesel', 1999, 12.0, 6710, 7580, [2019, 2023]),
        v('p250', 'P250 (2.0 가솔린)', 'gasoline', 1997, 8.9, 7110, 8400),
      ]),
    ],
  },
  {
    id: 'lr-discovery-sport',
    maker: 'landrover',
    name: '디스커버리 스포츠',
    segment: 'compact',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('l550', '디스커버리 스포츠', 2015, null, [
        v('d22', '2.2 TD4 · SD4 (디젤)', 'diesel', 2179, 11.2, 5960, 6660, [2015, 2016]),
        v('d20', '2.0 디젤 (TD4 · D150 · D180 · D200)', 'diesel', 1999, 12.0, 5770, 7270, [
          2016,
          2023,
        ]),
        v('p250', 'P250 (2.0 가솔린)', 'gasoline', 1997, 9.0, 6230, 7390, [2020, null]),
      ]),
    ],
  },
  {
    id: 'lr-velar',
    maker: 'landrover',
    name: '레인지로버 벨라',
    segment: 'midsize',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('l560', '레인지로버 벨라', 2017, null, [
        v('d20', 'D180 · D200 · D240 (2.0 디젤)', 'diesel', 1999, 12.8, 9850, 10540),
        v('d30', 'D300 (3.0 디젤)', 'diesel', 2993, 12.0, 11530, 12620),
        v('p250', 'P250 (2.0 가솔린)', 'gasoline', 1997, 9.2, 9270, 10280, [2019, null]),
      ]),
    ],
  },
  {
    id: 'lr-discovery',
    maker: 'landrover',
    name: '디스커버리',
    segment: 'large',
    body: 'suv',
    resale: 1.05,
    generations: [
      gen('l319-3', '디스커버리 3', 2005, 2009, [
        v('d27', '2.7 TDV6 (디젤)', 'diesel', 2720, 9.0, 6990, 8490),
      ]),
      gen('l319', '디스커버리 4', 2009, 2016, [
        v('d30', '3.0 TDV6 · SDV6 (디젤)', 'diesel', 2993, 9.8, 7980, 9660),
      ]),
      gen('l462', '디스커버리 5', 2017, null, [
        v('d30', '3.0 디젤 (TD6 · SD6 · D250 · D300)', 'diesel', 2993, 10.0, 8930, 11340),
        v('d20', 'SD4 (2.0 디젤)', 'diesel', 1999, 12.5, 8120, 9420, [2018, 2020]),
      ]),
    ],
  },
  {
    id: 'lr-defender',
    maker: 'landrover',
    name: '디펜더',
    segment: 'large',
    body: 'suv',
    resale: 0.5,
    generations: [
      gen('l663', '올 뉴 디펜더 (L663)', 2020, null, [
        v('d240', '110 D240 (2.0 디젤)', 'diesel', 1999, 9.6, 8590, 9180, [2020, 2021]),
        v('d300', '90 · 110 · 130 D250 · D300 (3.0 디젤)', 'diesel', 2997, 10.2, 9290, 13640, [
          2021,
          null,
        ]),
        v('p400', '110 · 130 P400 (3.0 가솔린)', 'gasoline', 2996, 7.3, 11340, 14200, [2022, null]),
      ]),
    ],
  },
  {
    id: 'lr-range-rover-sport',
    maker: 'landrover',
    name: '레인지로버 스포츠',
    segment: 'large',
    body: 'suv',
    generations: [
      gen('l320', '레인지로버 스포츠 (1세대)', 2005, 2013, [
        v('d30', '2.7 TDV6 · 3.0 SDV6 (디젤)', 'diesel', 2993, 9.8, 8730, 10800),
        v('g50', '5.0 SC (가솔린)', 'gasoline', 5000, 5.8, 13000, 13600, [2010, 2013]),
      ]),
      gen('l494', '레인지로버 스포츠 (2세대)', 2014, 2022, [
        v('d30', '3.0 SDV6 · D300 (디젤)', 'diesel', 2993, 10.7, 11680, 13690),
        v('g50', '5.0 SC (가솔린)', 'gasoline', 5000, 6.5, 13690, 17150),
      ]),
      gen('l461', '레인지로버 스포츠 (3세대)', 2023, null, [
        v('d', 'D300 · D350 (3.0 디젤)', 'diesel', 2997, 10.8, 13997, 16800),
        v('p', 'P360 · P400 (3.0 가솔린)', 'gasoline', 2996, 8.6, 14797, 17500),
      ]),
    ],
  },
  {
    id: 'lr-range-rover',
    maker: 'landrover',
    name: '레인지로버',
    segment: 'large',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('l405', '레인지로버 (L405 · 4세대)', 2013, 2021, [
        v('d30', '3.0 TDV6 · SDV6 (디젤)', 'diesel', 2993, 10.7, 13880, 16400),
        v('d44', '4.4 SDV8 (디젤)', 'diesel', 4367, 9.3, 16150, 20470),
        v('g50', '5.0 SC (가솔린)', 'gasoline', 5000, 6.2, 19650, 26000),
      ]),
      gen('l460', '레인지로버 (L460 · 5세대)', 2022, null, [
        v('d350', 'D350 (3.0 디젤)', 'diesel', 2997, 10.5, 19560, 23420),
        v('p530', 'P530 (4.4 가솔린)', 'gasoline', 4395, 7.0, 22430, 27900),
      ]),
    ],
  },
];

/** 재규어. 2024년에 국내 내연기관 신차 판매가 끝났다. */
export const JAGUAR: CarModel[] = [
  {
    id: 'jaguar-xe',
    maker: 'jaguar',
    name: 'XE',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('x760', 'XE', 2015, 2023, [
        v('d20', '20d (2.0 디젤)', 'diesel', 1999, 14.5, 4760, 5510, [2015, 2020]),
        v('p20', '20t · 25t · P250 (2.0 가솔린)', 'gasoline', 1997, 10.4, 4800, 5950),
      ]),
    ],
  },
  {
    id: 'jaguar-xf',
    maker: 'jaguar',
    name: 'XF',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('x250', 'XF (1세대)', 2008, 2015, [
        v('d30', '2.7D · 3.0D (V6 디젤)', 'diesel', 2993, 12.0, 7290, 8390),
        v('d22', '2.2D (디젤)', 'diesel', 2179, 14.4, 5990, 6560, [2012, 2015]),
      ]),
      gen('x260', 'XF (2세대)', 2016, 2023, [
        v('d20', '20d (2.0 디젤)', 'diesel', 1999, 14.5, 6380, 7290, [2016, 2020]),
        v('p20', '25t · P250 (2.0 가솔린)', 'gasoline', 1997, 10.1, 6490, 7400),
      ]),
    ],
  },
  {
    id: 'jaguar-xj',
    maker: 'jaguar',
    name: 'XJ',
    segment: 'large',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('x351', 'XJ (X351)', 2010, 2019, [
        v('d30', '3.0D (디젤)', 'diesel', 2993, 12.4, 10990, 14560),
        v('g30', '3.0 SC (가솔린)', 'gasoline', 2995, 8.4, 12200, 15400, [2013, 2019]),
      ]),
    ],
  },
  {
    id: 'jaguar-epace',
    maker: 'jaguar',
    name: 'E-PACE',
    segment: 'small',
    body: 'suv',
    resale: 1.15,
    keywords: ['이페이스'],
    generations: [
      gen('x540', 'E-PACE', 2018, 2023, [
        v('d20', 'D150 · D180 (2.0 디젤)', 'diesel', 1999, 12.4, 5530, 6470, [2018, 2020]),
        v('p20', 'P200 · P250 (2.0 가솔린)', 'gasoline', 1997, 9.0, 5530, 6960),
      ]),
    ],
  },
  {
    id: 'jaguar-fpace',
    maker: 'jaguar',
    name: 'F-PACE',
    segment: 'midsize',
    body: 'suv',
    resale: 1.1,
    keywords: ['에프페이스'],
    generations: [
      gen('x761', 'F-PACE', 2016, 2024, [
        v('d20', '20d · D200 (2.0 디젤)', 'diesel', 1999, 12.0, 7260, 8040),
        v('d30', '30d (3.0 디젤)', 'diesel', 2993, 11.5, 8430, 9560, [2016, 2020]),
        v('p20', 'P250 (2.0 가솔린)', 'gasoline', 1997, 9.3, 7110, 7930, [2019, 2024]),
      ]),
    ],
  },
  {
    id: 'jaguar-ipace',
    maker: 'jaguar',
    name: 'I-PACE',
    segment: 'midsize',
    body: 'suv',
    resale: 1.05,
    keywords: ['아이페이스'],
    generations: [
      gen('x590', 'I-PACE', 2019, 2023, [v('ev', 'EV400', 'ev', 0, 3.5, 11040, 12800)]),
    ],
  },
];
