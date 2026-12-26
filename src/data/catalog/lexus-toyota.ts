import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

/** 렉서스. 플러그인 하이브리드(450h+)는 넣지 않았다. */
export const LEXUS: CarModel[] = [
  {
    id: 'lexus-ct',
    maker: 'lexus',
    name: 'CT200h',
    segment: 'compact',
    body: 'hatchback',
    resale: 0.85,
    generations: [
      gen('a10', 'CT200h', 2011, 2022, [v('h18', '1.8 하이브리드', 'hybrid', 1798, 17.6, 3880, 4770)]),
    ],
  },
  {
    id: 'lexus-is',
    maker: 'lexus',
    name: 'IS',
    segment: 'midsize',
    body: 'sedan',
    resale: 0.9,
    generations: [
      gen('xe20', 'IS (2세대)', 2005, 2013, [
        v('g25', 'IS250 (2.5 가솔린)', 'gasoline', 2499, 11.4, 4390, 5300),
      ]),
      gen('xe30', 'IS (3세대)', 2013, 2020, [
        v('g25', 'IS250 (2.5 가솔린)', 'gasoline', 2499, 10.2, 4790, 5530, [2013, 2015]),
        v('g20t', 'IS200t · IS300 (2.0 터보)', 'gasoline', 1998, 10.4, 4440, 5470, [2016, 2020]),
      ]),
    ],
  },
  {
    id: 'lexus-es',
    maker: 'lexus',
    name: 'ES',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 0.72,
    generations: [
      gen(
        'xv40',
        'ES (5세대)',
        2006,
        2012,
        [v('g35', 'ES350 (3.5 가솔린)', 'gasoline', 3456, 9.8, 5550, 6500)],
        0.9,
      ),
      gen('xv60', 'ES (6세대)', 2012, 2018, [
        v('h25', 'ES300h (2.5 하이브리드)', 'hybrid', 2494, 16.4, 4990, 6470),
        v('g35', 'ES350 (3.5 가솔린)', 'gasoline', 3456, 10.2, 5630, 6230),
      ]),
      gen('xv70', 'ES (7세대)', 2018, 2026, [
        v('h25', 'ES300h (2.5 하이브리드)', 'hybrid', 2487, 17.2, 5710, 7188),
      ]),
      gen('es8', '올 뉴 ES (8세대)', 2026, null, [
        v('h25', 'ES350h (2.5 하이브리드)', 'hybrid', 2487, 19.4, 7290, 8080),
        v('ev', 'ES350e · ES500e (전기)', 'ev', 0, 5.5, 7160, 8490),
      ]),
    ],
  },
  {
    id: 'lexus-gs',
    maker: 'lexus',
    name: 'GS',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 0.95,
    generations: [
      gen('l10', 'GS (4세대)', 2012, 2020, [
        v('g35', 'GS250 · GS350 (가솔린)', 'gasoline', 3456, 9.3, 5980, 7900),
        v('h25', 'GS300h (2.5 하이브리드)', 'hybrid', 2494, 14.5, 6020, 6780, [2014, 2020]),
      ]),
    ],
  },
  {
    id: 'lexus-ls',
    maker: 'lexus',
    name: 'LS',
    segment: 'large',
    body: 'sedan',
    resale: 0.95,
    generations: [
      gen('xf40', 'LS (4세대)', 2006, 2017, [
        v('g46', 'LS460 (4.6 가솔린)', 'gasoline', 4608, 8.0, 11160, 16000),
        v('h50', 'LS600hL (5.0 하이브리드)', 'hybrid', 4969, 9.3, 17000, 19700, [2007, 2017]),
      ]),
      gen('xf50', 'LS (5세대)', 2018, null, [
        v('h35', 'LS500h (3.5 하이브리드)', 'hybrid', 3456, 10.6, 13300, 17800),
        v('g35t', 'LS500 (3.5 터보 가솔린)', 'gasoline', 3444, 7.9, 12600, 15700),
      ]),
    ],
  },
  {
    id: 'lexus-ux',
    maker: 'lexus',
    name: 'UX',
    segment: 'small',
    body: 'suv',
    resale: 0.8,
    generations: [
      gen('za10', 'UX', 2019, null, [
        v('h20', 'UX250h · UX300h (2.0 하이브리드)', 'hybrid', 1986, 16.7, 4510, 5790),
      ]),
    ],
  },
  {
    id: 'lexus-nx',
    maker: 'lexus',
    name: 'NX',
    segment: 'compact',
    body: 'suv',
    resale: 0.72,
    generations: [
      gen('az10', 'NX (1세대)', 2014, 2021, [
        v('h25', 'NX300h (2.5 하이브리드)', 'hybrid', 2494, 12.6, 5680, 6440),
        v('g20t', 'NX200t · NX300 (2.0 터보)', 'gasoline', 1998, 9.5, 5480, 6180),
      ]),
      gen('az20', 'NX (2세대)', 2022, null, [
        v('h25', 'NX350h (2.5 하이브리드)', 'hybrid', 2487, 14.0, 6500, 7440),
      ]),
    ],
  },
  {
    id: 'lexus-rx',
    maker: 'lexus',
    name: 'RX',
    segment: 'large',
    body: 'suv',
    resale: 0.7,
    generations: [
      gen('al10', 'RX (3세대)', 2009, 2015, [
        v('g35', 'RX350 (3.5 가솔린)', 'gasoline', 3456, 9.1, 6550, 7850),
        v('h35', 'RX450h (3.5 하이브리드)', 'hybrid', 3456, 12.8, 8000, 9000),
      ]),
      gen('al20', 'RX (4세대)', 2016, 2022, [
        v('h35', 'RX450h (3.5 하이브리드)', 'hybrid', 3456, 12.8, 7610, 8810),
        v('g35', 'RX350 (3.5 가솔린)', 'gasoline', 3456, 8.9, 8070, 8210, [2016, 2019]),
      ]),
      gen('al30', 'RX (5세대)', 2023, null, [
        v('h25', 'RX350h (2.5 하이브리드)', 'hybrid', 2487, 13.6, 9740, 10460),
        v('h24t', 'RX500h (2.4 터보 하이브리드)', 'hybrid', 2393, 10.0, 11560, 11700),
      ]),
    ],
  },
  {
    id: 'lexus-lm',
    maker: 'lexus',
    name: 'LM',
    segment: 'large',
    body: 'mpv',
    resale: 0.6,
    generations: [
      gen('aw10', 'LM500h', 2024, null, [
        v('h24t', '2.4 터보 하이브리드', 'hybrid', 2393, 10.1, 14800, 19600),
      ]),
    ],
  },
];

/** 토요타. 플러그인 하이브리드(프라임 · PHEV)는 넣지 않았다. */
export const TOYOTA: CarModel[] = [
  {
    id: 'toyota-prius-c',
    maker: 'toyota',
    name: '프리우스 C',
    segment: 'small',
    body: 'hatchback',
    resale: 0.85,
    generations: [
      gen('nhp10', '프리우스 C', 2018, 2021, [
        v('h15', '1.5 하이브리드', 'hybrid', 1496, 18.6, 2490, 2590),
      ]),
    ],
  },
  {
    id: 'toyota-prius',
    maker: 'toyota',
    name: '프리우스',
    segment: 'compact',
    body: 'hatchback',
    resale: 0.8,
    generations: [
      gen('xw30', '프리우스 (3세대)', 2009, 2015, [
        v('h18', '1.8 하이브리드', 'hybrid', 1798, 21.0, 3130, 4120),
      ]),
      gen('xw50', '프리우스 (4세대)', 2016, 2022, [
        v('h18', '1.8 하이브리드', 'hybrid', 1798, 21.9, 3270, 3920),
      ]),
      gen('xw60', '프리우스 (5세대)', 2023, null, [
        v('h20', '2.0 하이브리드', 'hybrid', 1986, 20.9, 3990, 4370),
      ]),
    ],
  },
  {
    id: 'toyota-86',
    maker: 'toyota',
    name: '86 · GR86',
    segment: 'compact',
    body: 'coupe',
    resale: 0.75,
    generations: [
      gen('zn6', '86 (ZN6)', 2012, 2020, [v('g20', '2.0 가솔린', 'gasoline', 1998, 11.6, 3890, 4690)]),
      gen('zn8', 'GR86 (ZN8)', 2022, null, [v('g24', '2.4 가솔린', 'gasoline', 2387, 9.5, 4030, 4630)]),
    ],
  },
  {
    id: 'toyota-camry',
    maker: 'toyota',
    name: '캠리',
    segment: 'midsize',
    body: 'sedan',
    resale: 0.8,
    generations: [
      gen('xv40', '캠리 (6세대)', 2009, 2011, [
        v('g25', '2.5 가솔린', 'gasoline', 2494, 12.0, 3490, 3490),
        v('h24', '2.4 하이브리드', 'hybrid', 2362, 16.0, 4590, 4590),
      ]),
      gen('xv50', '캠리 (7세대)', 2012, 2017, [
        v('g25', '2.5 가솔린', 'gasoline', 2494, 11.5, 3350, 3390),
        v('h25', '2.5 하이브리드', 'hybrid', 2494, 16.4, 4040, 4300),
      ]),
      gen('xv70', '캠리 (8세대)', 2017, 2024, [
        v('h25', '2.5 하이브리드', 'hybrid', 2487, 16.7, 3762, 4800),
        v('g25', '2.5 가솔린', 'gasoline', 2487, 12.3, 3590, 3900, [2017, 2020]),
      ]),
      gen('xv80', '캠리 (9세대)', 2024, null, [
        v('h25', '2.5 하이브리드', 'hybrid', 2487, 17.1, 4800, 5360),
      ]),
    ],
  },
  {
    id: 'toyota-avalon',
    maker: 'toyota',
    name: '아발론',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 0.85,
    generations: [
      gen('xx40', '아발론 (4세대)', 2013, 2018, [
        v('g35', '3.5 가솔린', 'gasoline', 3456, 9.8, 4810, 4940),
      ]),
      gen('xx50', '아발론 하이브리드 (5세대)', 2018, 2022, [
        v('h25', '2.5 하이브리드', 'hybrid', 2487, 16.6, 4660, 4750),
      ]),
    ],
  },
  {
    id: 'toyota-crown',
    maker: 'toyota',
    name: '크라운',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 0.8,
    generations: [
      gen('s235', '크라운 (크로스오버)', 2023, null, [
        v('h25', '2.5 하이브리드', 'hybrid', 2487, 17.2, 5670, 5750),
        v('h24t', '2.4 듀얼부스트 하이브리드', 'hybrid', 2393, 11.0, 6480, 6640),
      ]),
    ],
  },
  {
    id: 'toyota-rav4',
    maker: 'toyota',
    name: '라브4',
    segment: 'compact',
    body: 'suv',
    resale: 0.75,
    generations: [
      gen('xa30', '라브4 (3세대)', 2009, 2012, [
        v('g25', '2.5 가솔린', 'gasoline', 2494, 11.0, 3210, 3490),
      ]),
      gen('xa40', '라브4 (4세대)', 2013, 2018, [
        v('g25', '2.5 가솔린', 'gasoline', 2494, 10.6, 3180, 4000),
        v('h25', '2.5 하이브리드', 'hybrid', 2494, 13.0, 4260, 4300, [2016, 2018]),
      ]),
      gen('xa50', '라브4 (5세대)', 2019, 2026, [
        v('h25', '2.5 하이브리드', 'hybrid', 2487, 15.5, 3930, 5120),
        v('g25', '2.5 가솔린', 'gasoline', 2487, 14.3, 3540, 3600, [2019, 2021]),
      ]),
      gen('xa60', '라브4 (6세대)', 2026, null, [
        v('h25', '2.5 하이브리드', 'hybrid', 2487, 16.0, 4927, 5746),
      ]),
    ],
  },
  {
    id: 'toyota-highlander',
    maker: 'toyota',
    name: '하이랜더',
    segment: 'large',
    body: 'suv',
    resale: 0.6,
    generations: [
      gen('xu70', '하이랜더 (4세대)', 2023, null, [
        v('h25', '2.5 하이브리드', 'hybrid', 2487, 13.8, 6660, 7470),
      ]),
    ],
  },
  {
    id: 'toyota-sienna',
    maker: 'toyota',
    name: '시에나',
    segment: 'large',
    body: 'mpv',
    resale: 0.45,
    generations: [
      gen('xl30', '시에나 (3세대)', 2011, 2020, [
        v('g35', '3.5 가솔린', 'gasoline', 3456, 8.6, 4990, 5640),
        v('g27', '2.7 가솔린', 'gasoline', 2672, 9.4, 4290, 4290, [2011, 2013]),
      ]),
      gen('xl40', '시에나 하이브리드 (4세대)', 2021, null, [
        v('h25', '2.5 하이브리드', 'hybrid', 2487, 14.5, 6200, 7650),
      ]),
    ],
  },
  {
    id: 'toyota-alphard',
    maker: 'toyota',
    name: '알파드',
    segment: 'large',
    body: 'mpv',
    resale: 0.4,
    generations: [
      gen('ah40', '알파드 (4세대)', 2023, null, [
        v('h25', '2.5 하이브리드', 'hybrid', 2487, 13.5, 9920, 10000),
      ]),
    ],
  },
];
