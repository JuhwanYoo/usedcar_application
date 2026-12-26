import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

/** 푸조. '스마트 하이브리드'는 48V 마일드 하이브리드라 가솔린으로 분류했다. */
export const PEUGEOT: CarModel[] = [
  {
    id: 'peugeot-208',
    maker: 'peugeot',
    name: '208',
    segment: 'small',
    body: 'hatchback',
    resale: 1.2,
    generations: [
      gen('a9', '208 (1세대)', 2012, 2019, [
        v('d16', '1.4 · 1.6 디젤', 'diesel', 1560, 17.5, 2390, 2990),
      ]),
      gen('p21', '208 (2세대)', 2020, null, [
        v('d15', '1.5 BlueHDi (디젤)', 'diesel', 1499, 17.6, 2990, 3390, [2020, 2022]),
        v('g12t', '1.2 퓨어테크 (가솔린)', 'gasoline', 1199, 12.3, 3430, 3700, [2022, 2024]),
        v('ev', 'e-208 (전기)', 'ev', 0, 4.6, 4100, 5300),
      ]),
    ],
  },
  {
    id: 'peugeot-2008',
    maker: 'peugeot',
    name: '2008',
    segment: 'small',
    body: 'suv',
    resale: 1.2,
    generations: [
      gen('a94', '2008 (1세대)', 2014, 2019, [
        v('d16', '1.6 디젤', 'diesel', 1560, 17.4, 2590, 3150),
      ]),
      gen('p24', '2008 (2세대)', 2020, null, [
        v('d15', '1.5 BlueHDi (디젤)', 'diesel', 1499, 17.1, 3248, 3545, [2020, 2022]),
        v('g12t', '1.2 퓨어테크 (가솔린)', 'gasoline', 1199, 13.5, 3580, 4190, [2022, null]),
        v('ev', 'e-2008 (전기)', 'ev', 0, 4.5, 4590, 5290),
      ]),
    ],
  },
  {
    id: 'peugeot-308',
    maker: 'peugeot',
    name: '308',
    segment: 'compact',
    body: 'hatchback',
    resale: 1.2,
    generations: [
      gen('t9', '308 (2세대)', 2014, 2021, [
        v('d16', '1.6 BlueHDi (디젤)', 'diesel', 1560, 16.2, 2950, 3740),
        v('d20', '2.0 BlueHDi (디젤)', 'diesel', 1997, 14.6, 3390, 4145),
      ]),
      gen('p51', '308 (3세대)', 2022, null, [
        v('d15', '1.5 BlueHDi (디젤)', 'diesel', 1499, 17.2, 3680, 4230, [2022, 2024]),
        v('g12sh', '1.2 스마트 하이브리드', 'gasoline', 1199, 15.2, 3990, 4650, [2025, null]),
      ]),
    ],
  },
  {
    id: 'peugeot-408',
    maker: 'peugeot',
    name: '408',
    segment: 'compact',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('p54', '408', 2023, null, [
        v('g12t', '1.2 퓨어테크 (가솔린)', 'gasoline', 1199, 12.9, 4290, 4690, [2023, 2024]),
        v('g12sh', '1.2 스마트 하이브리드', 'gasoline', 1199, 14.1, 4390, 4990, [2025, null]),
      ]),
    ],
  },
  {
    id: 'peugeot-508',
    maker: 'peugeot',
    name: '508',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.2,
    generations: [
      gen('w2', '508 (1세대)', 2011, 2018, [
        v('d16', '1.6 디젤', 'diesel', 1560, 15.0, 3960, 4290),
        v('d20', '2.0 디젤', 'diesel', 1997, 13.5, 4490, 4890),
      ]),
      gen('r8', '508 (2세대)', 2019, 2023, [
        v('d15', '1.5 BlueHDi (디젤)', 'diesel', 1499, 14.6, 3990, 4390),
        v('d20', '2.0 BlueHDi (디젤)', 'diesel', 1997, 13.3, 4398, 5129),
      ]),
    ],
  },
  {
    id: 'peugeot-3008',
    maker: 'peugeot',
    name: '3008',
    segment: 'compact',
    body: 'suv',
    resale: 1.2,
    generations: [
      gen('t84', '3008 (1세대)', 2010, 2016, [
        v('d16', '1.6 디젤', 'diesel', 1560, 17.0, 3850, 4290),
        v('d20', '2.0 디젤', 'diesel', 1997, 15.0, 4290, 4650),
      ]),
      gen('p84', '3008 (2세대)', 2017, 2024, [
        v('d15', '1.5 · 1.6 BlueHDi (디젤)', 'diesel', 1499, 14.0, 3890, 4790),
        v('d20', '2.0 BlueHDi (디젤)', 'diesel', 1997, 13.0, 4990, 5390, [2017, 2021]),
        v('g12t', '1.2 퓨어테크 (가솔린)', 'gasoline', 1199, 12.2, 4460, 4800, [2022, 2024]),
      ]),
      gen('p64', '올 뉴 3008 (3세대)', 2025, null, [
        v('g12sh', '1.2 스마트 하이브리드', 'gasoline', 1199, 14.6, 4490, 5390),
      ]),
    ],
  },
  {
    id: 'peugeot-5008',
    maker: 'peugeot',
    name: '5008',
    segment: 'midsize',
    body: 'suv',
    resale: 1.2,
    generations: [
      gen('p87', '5008 (2세대)', 2017, 2024, [
        v('d15', '1.5 · 1.6 BlueHDi (디젤)', 'diesel', 1499, 13.5, 4290, 5100),
        v('d20', '2.0 BlueHDi (디젤)', 'diesel', 1997, 12.9, 5390, 5490, [2018, 2021]),
        v('g12t', '1.2 퓨어테크 (가솔린)', 'gasoline', 1199, 12.1, 4930, 5200, [2022, 2024]),
      ]),
    ],
  },
];

/** 마세라티. 'GT 하이브리드'는 48V 마일드 하이브리드라 가솔린으로 분류했다. */
export const MASERATI: CarModel[] = [
  {
    id: 'maserati-ghibli',
    maker: 'maserati',
    name: '기블리',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.05,
    generations: [
      gen('m157', '기블리 (M157)', 2013, 2023, [
        v('g30', '3.0 V6 가솔린 (기블리 · S Q4)', 'gasoline', 2979, 7.6, 11240, 14200),
        v('d30', '디젤 (3.0)', 'diesel', 2987, 10.8, 9890, 11200, [2014, 2019]),
        v('g20mh', 'GT 하이브리드 (2.0 마일드)', 'gasoline', 1995, 8.9, 11450, 12150, [2021, 2023]),
      ]),
    ],
  },
  {
    id: 'maserati-quattroporte',
    maker: 'maserati',
    name: '콰트로포르테',
    segment: 'large',
    body: 'sedan',
    resale: 1.05,
    generations: [
      gen('m156', '콰트로포르테 (M156)', 2013, 2023, [
        v('g30', '3.0 V6 가솔린 (S Q4)', 'gasoline', 2979, 7.4, 15380, 18800),
        v('d30', '디젤 (3.0)', 'diesel', 2987, 10.7, 13200, 15000, [2014, 2019]),
      ]),
    ],
  },
  {
    id: 'maserati-grecale',
    maker: 'maserati',
    name: '그레칼레',
    segment: 'midsize',
    body: 'suv',
    generations: [
      gen('m182', '그레칼레', 2022, null, [
        v('g20mh', 'GT · 모데나 (2.0 마일드 하이브리드)', 'gasoline', 1995, 9.8, 9900, 13300),
      ]),
    ],
  },
  {
    id: 'maserati-levante',
    maker: 'maserati',
    name: '르반떼',
    segment: 'large',
    body: 'suv',
    resale: 0.95,
    generations: [
      gen('m161', '르반떼', 2016, 2024, [
        v('g30', '3.0 V6 가솔린 (르반떼 · S)', 'gasoline', 2979, 6.6, 11000, 16800),
        v('d30', '디젤 (3.0)', 'diesel', 2987, 9.5, 11000, 13400, [2016, 2020]),
        v('g20mh', 'GT 하이브리드 (2.0 마일드)', 'gasoline', 1995, 7.9, 12590, 13000, [2021, 2024]),
      ]),
    ],
  },
];

/** BYD. 2025년 국내 승용 시장 진출. */
export const BYD: CarModel[] = [
  {
    id: 'byd-dolphin',
    maker: 'byd',
    name: '돌핀',
    segment: 'small',
    body: 'hatchback',
    generations: [
      gen('dolphin', '돌핀', 2026, null, [v('ev', '돌핀 · 돌핀 액티브', 'ev', 0, 5.2, 2450, 2920)]),
    ],
  },
  {
    id: 'byd-atto3',
    maker: 'byd',
    name: '아토 3',
    segment: 'small',
    body: 'suv',
    generations: [gen('atto3', '아토 3', 2025, null, [v('ev', '전기', 'ev', 0, 4.7, 3150, 3330)])],
  },
  {
    id: 'byd-seal',
    maker: 'byd',
    name: '씰',
    segment: 'midsize',
    body: 'sedan',
    generations: [
      gen('seal', '씰', 2025, null, [
        v('awd', '다이내믹 AWD', 'ev', 0, 4.2, 4690, 4690),
        v('rwd', 'RWD', 'ev', 0, 4.7, 3990, 4190, [2026, null]),
      ]),
    ],
  },
  {
    id: 'byd-sealion7',
    maker: 'byd',
    name: '씨라이언 7',
    segment: 'midsize',
    body: 'suv',
    generations: [
      gen('sealion7', '씨라이언 7', 2025, null, [v('ev', '전기 (RWD)', 'ev', 0, 4.3, 4490, 4490)]),
    ],
  },
];
