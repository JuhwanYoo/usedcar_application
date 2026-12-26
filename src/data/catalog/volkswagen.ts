import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

export const VOLKSWAGEN: CarModel[] = [
  {
    id: 'vw-polo',
    maker: 'volkswagen',
    name: '폴로',
    segment: 'small',
    body: 'hatchback',
    resale: 1.1,
    generations: [
      gen('6r', '폴로 (5세대)', 2013, 2017, [
        v('tdi', '1.4 · 1.6 TDI', 'diesel', 1598, 17.4, 2490, 2870),
      ]),
    ],
  },
  {
    id: 'vw-golf',
    maker: 'volkswagen',
    name: '골프',
    segment: 'compact',
    body: 'hatchback',
    resale: 0.9,
    generations: [
      gen('mk6', '골프 (6세대)', 2009, 2013, [
        v('tdi', '2.0 TDI', 'diesel', 1968, 17.9, 3340, 3790),
        v('tdi16', '1.6 TDI 블루모션', 'diesel', 1598, 18.9, 3090, 3190, [2011, 2013]),
      ]),
      gen('mk7', '골프 (7세대)', 2013, 2016, [
        v('tdi', '2.0 TDI', 'diesel', 1968, 16.7, 3040, 3880),
        v('tsi', '1.4 TSI', 'gasoline', 1395, 13.5, 3050, 3480),
        v('gti', 'GTI (2.0 TSI)', 'gasoline', 1984, 11.5, 4350, 4480),
      ]),
      gen('mk8', '골프 (8세대)', 2022, null, [
        v('tdi', '2.0 TDI', 'diesel', 1968, 17.8, 3625, 4140),
        v('gti', 'GTI (2.0 TSI)', 'gasoline', 1984, 11.5, 4590, 4970),
      ]),
    ],
  },
  {
    id: 'vw-beetle',
    maker: 'volkswagen',
    name: '더 비틀',
    segment: 'compact',
    body: 'hatchback',
    generations: [
      gen('a5', '더 비틀', 2012, 2016, [v('tdi', '2.0 TDI', 'diesel', 1968, 15.4, 3250, 3880)]),
    ],
  },
  {
    id: 'vw-jetta',
    maker: 'volkswagen',
    name: '제타',
    segment: 'compact',
    body: 'sedan',
    generations: [
      gen('a6', '제타 (6세대)', 2011, 2016, [
        v('tdi', '2.0 TDI', 'diesel', 1968, 16.0, 3190, 3650),
        v('tdi16', '1.6 TDI 블루모션', 'diesel', 1598, 19.1, 3150, 3190, [2011, 2014]),
      ]),
      gen('a7', '제타 (7세대)', 2020, null, [
        v('tsi14', '1.4 TSI', 'gasoline', 1395, 13.4, 2715, 2990, [2020, 2022]),
        v('tsi15', '1.5 TSI', 'gasoline', 1498, 14.1, 3232, 3810, [2022, null]),
      ]),
    ],
  },
  {
    id: 'vw-passat',
    maker: 'volkswagen',
    name: '파사트',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.05,
    generations: [
      gen('nms', '파사트 (7세대 · 북미형)', 2012, 2018, [
        v('tdi', '2.0 TDI', 'diesel', 1968, 14.6, 3970, 4140, [2012, 2016]),
        v('tsi', '1.8 · 2.0 TSI', 'gasoline', 1798, 11.6, 3450, 3650, [2014, 2018]),
      ]),
      gen('b8', '파사트 GT (8세대)', 2018, 2022, [
        v('tdi', '2.0 TDI', 'diesel', 1968, 15.1, 4320, 5320),
      ]),
    ],
  },
  {
    id: 'vw-cc',
    maker: 'volkswagen',
    name: 'CC',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('cc', 'CC', 2009, 2017, [
        v('tdi', '2.0 TDI', 'diesel', 1968, 15.3, 4790, 5060),
        v('tsi', '2.0 TSI', 'gasoline', 1984, 10.5, 4440, 4640),
      ]),
    ],
  },
  {
    id: 'vw-arteon',
    maker: 'volkswagen',
    name: '아테온',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.05,
    generations: [
      gen('3h', '아테온', 2018, 2024, [v('tdi', '2.0 TDI', 'diesel', 1968, 15.0, 5216, 5870)]),
    ],
  },
  {
    id: 'vw-troc',
    maker: 'volkswagen',
    name: '티록',
    segment: 'small',
    body: 'suv',
    generations: [
      gen('a1', '티록', 2021, 2023, [v('tdi', '2.0 TDI', 'diesel', 1968, 15.1, 3244, 4050)]),
    ],
  },
  {
    id: 'vw-tiguan',
    maker: 'volkswagen',
    name: '티구안',
    segment: 'compact',
    body: 'suv',
    resale: 0.95,
    generations: [
      gen('5n', '티구안 (1세대)', 2008, 2016, [
        v('tdi', '2.0 TDI', 'diesel', 1968, 13.8, 3790, 4880),
      ]),
      gen('ad', '티구안 (2세대)', 2018, null, [
        v('tdi', '2.0 TDI', 'diesel', 1968, 15.0, 3860, 4790),
        v('tsi', '올스페이스 2.0 TSI', 'gasoline', 1984, 10.1, 5098, 5300, [2022, null]),
      ]),
    ],
  },
  {
    id: 'vw-id4',
    maker: 'volkswagen',
    name: 'ID.4',
    segment: 'compact',
    body: 'suv',
    resale: 0.9,
    generations: [gen('e2', 'ID.4', 2022, null, [v('ev', '프로 · 프로 라이트', 'ev', 0, 4.7, 5490, 5990)])],
  },
  {
    id: 'vw-touareg',
    maker: 'volkswagen',
    name: '투아렉',
    segment: 'large',
    body: 'suv',
    resale: 0.95,
    generations: [
      gen('7p', '투아렉 (2세대)', 2011, 2017, [
        v('tdi', '3.0 TDI', 'diesel', 2967, 10.9, 7720, 9750),
      ]),
      gen('cr', '투아렉 (3세대)', 2020, null, [
        v('tdi', '3.0 TDI', 'diesel', 2967, 10.3, 8390, 10290),
      ]),
    ],
  },
  {
    id: 'vw-atlas',
    maker: 'volkswagen',
    name: '아틀라스',
    segment: 'large',
    body: 'suv',
    generations: [
      gen('ca1', '아틀라스', 2025, null, [
        v('tsi', '2.0 TSI 4MOTION', 'gasoline', 1984, 8.5, 6770, 6849),
      ]),
    ],
  },
];
