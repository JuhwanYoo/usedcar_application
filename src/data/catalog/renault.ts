import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

/** 르노코리아(옛 르노삼성) */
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
        v('ev', 'Z.E. (전기)', 'ev', 0, 4.5, 3700, 4190, [2013, 2020]),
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
      gen('ex1', 'SM5 (2세대)', 2005, 2010, [
        v('g20', '2.0 가솔린', 'gasoline', 1998, 11.0, 1900, 2600),
        v('l20', '2.0 LPLi', 'lpg', 1998, 8.9, 1500, 2200),
      ]),
      gen('l43', 'SM5 (3세대)', 2010, 2019, [
        v('g20', '2.0 가솔린', 'gasoline', 1998, 12.6, 2080, 2810),
        v('l20', '2.0 LPi', 'lpg', 1998, 9.6, 1800, 2500),
        v('d15', '1.5 디젤', 'diesel', 1461, 16.5, 2500, 2800, [2014, 2018]),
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
    id: 'sm7',
    maker: 'renault',
    name: 'SM7',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.3,
    generations: [
      gen('ex2', 'SM7 (1세대)', 2005, 2011, [
        v('g23', '2.3 가솔린', 'gasoline', 2349, 9.8, 2440, 3100),
        v('g35', '3.5 가솔린', 'gasoline', 3498, 9.0, 3090, 3770),
      ]),
      gen('l47', '올 뉴 SM7 · SM7 노바', 2011, 2019, [
        v('g25', '2.5 가솔린', 'gasoline', 2495, 10.2, 2992, 3520),
        v('g35', '3.5 가솔린', 'gasoline', 3498, 9.4, 3440, 3820),
        v('l20', '2.0 LPe', 'lpg', 1998, 8.6, 2550, 2585, [2015, 2019]),
      ]),
    ],
  },
  {
    id: 'clio',
    maker: 'renault',
    name: '클리오',
    segment: 'small',
    body: 'hatchback',
    resale: 1.1,
    generations: [
      gen('b98', '클리오', 2018, 2019, [v('d15', '1.5 디젤', 'diesel', 1461, 17.7, 1990, 2320)]),
    ],
  },
  {
    id: 'zoe',
    maker: 'renault',
    name: '조에',
    segment: 'small',
    body: 'hatchback',
    resale: 1.1,
    generations: [gen('b10', '조에', 2020, 2021, [v('ev', '전기', 'ev', 0, 4.8, 3995, 4395)])],
  },
  {
    id: 'qm3',
    maker: 'renault',
    name: 'QM3',
    segment: 'small',
    body: 'suv',
    resale: 1.4,
    generations: [
      gen('j87', 'QM3', 2013, 2019, [v('d15', '1.5 디젤', 'diesel', 1461, 17.3, 2220, 2570)]),
    ],
  },
  {
    id: 'captur',
    maker: 'renault',
    name: '캡처',
    segment: 'small',
    body: 'suv',
    resale: 1.15,
    generations: [
      gen('jb', '캡처', 2020, 2022, [
        v('g13t', '1.3 터보 가솔린', 'gasoline', 1332, 13.0, 2413, 2748),
        v('d15', '1.5 디젤', 'diesel', 1461, 17.7, 2413, 2662, [2020, 2021]),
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
    id: 'qm5',
    maker: 'renault',
    name: 'QM5',
    segment: 'compact',
    body: 'suv',
    resale: 1.2,
    generations: [
      gen('h45', 'QM5', 2007, 2016, [
        v('d20', '2.0 디젤', 'diesel', 1995, 13.2, 2460, 3300),
        v('g25', '2.5 가솔린', 'gasoline', 2488, 10.6, 2360, 2900, [2008, 2013]),
        v('g20', '2.0 가솔린', 'gasoline', 1997, 11.5, 2250, 2485, [2013, 2016]),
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
    id: 'grand-koleos',
    maker: 'renault',
    name: '그랑 콜레오스',
    segment: 'midsize',
    body: 'suv',
    resale: 1.4,
    generations: [
      gen('ah', '그랑 콜레오스', 2024, null, [
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1969, 11.1, 3442, 4345),
        v('h15t', '1.5 터보 하이브리드', 'hybrid', 1499, 15.7, 3777, 4567),
      ]),
    ],
  },
  {
    id: 'filante',
    maker: 'renault',
    name: '필랑트',
    segment: 'midsize',
    body: 'suv',
    generations: [
      gen('oh', '필랑트', 2026, null, [
        v('h15t', '1.5 터보 하이브리드', 'hybrid', 1499, 15.1, 4331, 5400),
      ]),
    ],
  },
  {
    id: 'scenic',
    maker: 'renault',
    name: '세닉 E-Tech',
    segment: 'compact',
    body: 'suv',
    generations: [
      gen('hcb', '세닉 E-Tech', 2025, null, [v('ev', '전기', 'ev', 0, 4.4, 5159, 5955)]),
    ],
  },
];
