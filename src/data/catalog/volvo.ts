import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

/** 볼보. 플러그인 하이브리드(T8 · 리차지 PHEV)는 넣지 않았다. */
export const VOLVO: CarModel[] = [
  {
    id: 'volvo-v40',
    maker: 'volvo',
    name: 'V40',
    segment: 'compact',
    body: 'hatchback',
    generations: [
      gen('m', 'V40 (2세대)', 2013, 2019, [
        v('d', 'D2 · D3 · D4 (디젤)', 'diesel', 1969, 16.0, 3290, 4470),
      ]),
    ],
  },
  {
    id: 'volvo-s60',
    maker: 'volvo',
    name: 'S60',
    segment: 'midsize',
    body: 'sedan',
    resale: 0.85,
    generations: [
      gen('y20', 'S60 (2세대)', 2011, 2018, [
        v('d4', 'D2 · D4 (디젤)', 'diesel', 1969, 15.8, 4180, 5240),
        v('t5', 'T5 (2.0 가솔린)', 'gasoline', 1969, 10.8, 4430, 5070),
      ]),
      gen('spa', 'S60 (3세대)', 2019, null, [
        v('b5', 'T5 · B5 (2.0 가솔린)', 'gasoline', 1969, 11.3, 4760, 5610),
      ]),
    ],
  },
  {
    id: 'volvo-s90',
    maker: 'volvo',
    name: 'S90',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 0.85,
    generations: [
      gen('spa', 'S90', 2016, null, [
        v('d5', 'D4 · D5 (2.0 디젤)', 'diesel', 1969, 14.0, 5990, 7340, [2016, 2020]),
        v('b5', 'T5 · B5 · B6 (2.0 가솔린)', 'gasoline', 1969, 11.2, 5930, 7390),
      ]),
    ],
  },
  {
    id: 'volvo-v60cc',
    maker: 'volvo',
    name: 'V60 크로스컨트리',
    segment: 'midsize',
    body: 'suv',
    resale: 0.8,
    generations: [
      gen('spa', 'V60 크로스컨트리', 2019, null, [
        v('b5', 'T5 · B5 AWD (2.0 가솔린)', 'gasoline', 1969, 10.4, 5280, 6160),
      ]),
    ],
  },
  {
    id: 'volvo-v90cc',
    maker: 'volvo',
    name: 'V90 크로스컨트리',
    segment: 'semiLarge',
    body: 'suv',
    resale: 0.85,
    generations: [
      gen('spa', 'V90 크로스컨트리', 2017, null, [
        v('d5', 'D5 AWD (2.0 디젤)', 'diesel', 1969, 12.7, 6990, 7690, [2017, 2020]),
        v('b5', 'T5 · B5 · B6 AWD (2.0 가솔린)', 'gasoline', 1969, 10.3, 6770, 7970, [2019, null]),
      ]),
    ],
  },
  {
    id: 'volvo-xc40',
    maker: 'volvo',
    name: 'XC40',
    segment: 'small',
    body: 'suv',
    resale: 0.8,
    generations: [
      gen('cma', 'XC40', 2018, null, [
        v('b4', 'T4 · B4 (2.0 가솔린)', 'gasoline', 1969, 10.3, 4620, 5280),
      ]),
    ],
  },
  {
    id: 'volvo-xc40-ev',
    maker: 'volvo',
    name: 'XC40 리차지 · EX40',
    segment: 'small',
    body: 'suv',
    resale: 0.85,
    generations: [
      gen('cma-ev', 'XC40 리차지 · EX40', 2022, null, [
        v('ev', '싱글 · 트윈 모터', 'ev', 0, 4.4, 6296, 6810),
      ]),
    ],
  },
  {
    id: 'volvo-c40',
    maker: 'volvo',
    name: 'C40 리차지 · EC40',
    segment: 'small',
    body: 'suv',
    resale: 0.85,
    generations: [
      gen('cma-c', 'C40 리차지 · EC40', 2022, null, [
        v('ev', '싱글 · 트윈 모터', 'ev', 0, 4.3, 6391, 6865),
      ]),
    ],
  },
  {
    id: 'volvo-ex30',
    maker: 'volvo',
    name: 'EX30',
    segment: 'small',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('sea', 'EX30', 2025, null, [
        v('ev', '싱글 모터 ER · 크로스컨트리', 'ev', 0, 4.8, 4755, 5516),
      ]),
    ],
  },
  {
    id: 'volvo-xc60',
    maker: 'volvo',
    name: 'XC60',
    segment: 'midsize',
    body: 'suv',
    resale: 0.75,
    generations: [
      gen(
        'y20',
        'XC60 (1세대)',
        2009,
        2017,
        [
          v('d5', 'D5 (2.4 디젤)', 'diesel', 2400, 11.7, 5550, 6400),
          v('d4', 'D4 (2.0 디젤)', 'diesel', 1969, 14.0, 5220, 5780, [2014, 2017]),
        ],
        0.9,
      ),
      gen('spa', 'XC60 (2세대)', 2017, null, [
        v('b5', 'T5 · B5 (2.0 가솔린)', 'gasoline', 1969, 10.0, 6190, 7400),
        v('d5', 'D4 · D5 (2.0 디젤)', 'diesel', 1969, 13.0, 6090, 7540, [2017, 2020]),
        v('b6', 'T6 · B6 AWD (2.0 가솔린)', 'gasoline', 1969, 9.3, 7100, 7700),
      ]),
    ],
  },
  {
    id: 'volvo-xc90',
    maker: 'volvo',
    name: 'XC90',
    segment: 'large',
    body: 'suv',
    resale: 0.75,
    generations: [
      gen(
        'p2',
        'XC90 (1세대)',
        2005,
        2015,
        [
          v('d5', 'D5 (2.4 디젤)', 'diesel', 2400, 10.5, 6900, 7490),
          v('g32', '3.2 가솔린', 'gasoline', 3192, 7.6, 7100, 8120, [2007, 2014]),
        ],
        0.95,
      ),
      gen('spa', 'XC90 (2세대)', 2016, null, [
        v('d5', 'D5 AWD (2.0 디젤)', 'diesel', 1969, 12.4, 8030, 9060, [2016, 2020]),
        v('b6', 'T6 · B6 AWD (2.0 가솔린)', 'gasoline', 1969, 9.3, 8220, 9990),
      ]),
    ],
  },
  {
    id: 'volvo-ex90',
    maker: 'volvo',
    name: 'EX90',
    segment: 'large',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('spa2', 'EX90', 2026, null, [v('ev', '트윈 모터', 'ev', 0, 3.9, 10620, 12320)]),
    ],
  },
];

export const POLESTAR: CarModel[] = [
  {
    id: 'polestar-2',
    maker: 'polestar',
    name: '폴스타 2',
    segment: 'midsize',
    body: 'sedan',
    resale: 0.9,
    generations: [
      gen('p2', '폴스타 2', 2022, null, [
        v('ev', '롱레인지 싱글 · 듀얼 모터', 'ev', 0, 4.8, 5490, 6090),
      ]),
    ],
  },
  {
    id: 'polestar-4',
    maker: 'polestar',
    name: '폴스타 4',
    segment: 'midsize',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('p4', '폴스타 4', 2024, null, [
        v('ev', '롱레인지 싱글 · 듀얼 모터', 'ev', 0, 4.6, 6690, 7190),
      ]),
    ],
  },
];
