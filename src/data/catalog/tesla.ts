import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

/** 테슬라. 가격을 자주 바꿔서 같은 연식 안에서도 신차가 차이가 크다. */
export const TESLA: CarModel[] = [
  {
    id: 'tesla-3',
    maker: 'tesla',
    name: '모델 3',
    segment: 'midsize',
    body: 'sedan',
    resale: 0.65,
    generations: [
      gen('m3', '모델 3', 2019, 2023, [
        v('rwd', 'RWD (스탠다드)', 'ev', 0, 5.8, 5239, 6400),
        v('lr', '롱레인지', 'ev', 0, 5.1, 6239, 7900),
        v('perf', '퍼포먼스', 'ev', 0, 4.7, 7239, 9417),
      ]),
      gen('m3-fl', '모델 3 (하이랜드)', 2024, null, [
        v('rwd', 'RWD', 'ev', 0, 5.7, 5199, 5300),
        v('lr', '롱레인지', 'ev', 0, 5.4, 5999, 6100),
        v('perf', '퍼포먼스', 'ev', 0, 4.8, 6939, 7000),
      ], 0.35),
    ],
  },
  {
    id: 'tesla-y',
    maker: 'tesla',
    name: '모델 Y',
    segment: 'midsize',
    body: 'suv',
    resale: 0.6,
    generations: [
      gen('my', '모델 Y', 2021, 2025, [
        v('rwd', 'RWD', 'ev', 0, 5.1, 5299, 5699, [2023, 2025]),
        v('lr', '롱레인지', 'ev', 0, 5.4, 6099, 7989),
        v('perf', '퍼포먼스', 'ev', 0, 4.8, 7199, 9665),
      ]),
      gen('my-fl', '모델 Y (주니퍼)', 2025, null, [
        v('rwd', 'RWD', 'ev', 0, 5.6, 4999, 5300),
        v('lr', '롱레인지', 'ev', 0, 5.4, 6314, 6400),
        v('l', '모델 Y L (6인승)', 'ev', 0, 5.1, 6499, 6499, [2026, null]),
      ], 0.35),
    ],
  },
  {
    id: 'tesla-s',
    maker: 'tesla',
    name: '모델 S',
    segment: 'large',
    body: 'sedan',
    resale: 0.5,
    generations: [
      gen('ms', '모델 S', 2017, 2021, [
        v('lr', '75D · 100D · 롱레인지', 'ev', 0, 4.3, 9945, 12860),
        v('perf', 'P100D · 퍼포먼스', 'ev', 0, 3.9, 13860, 18120),
      ], 0.6),
      gen('ms-fl', '모델 S (리프레시)', 2023, null, [
        v('awd', 'AWD', 'ev', 0, 4.6, 11525, 12554),
        v('plaid', '플래드', 'ev', 0, 4.0, 12854, 14106),
      ]),
    ],
  },
  {
    id: 'tesla-x',
    maker: 'tesla',
    name: '모델 X',
    segment: 'large',
    body: 'suv',
    resale: 0.5,
    generations: [
      gen('mx', '모델 X', 2018, 2021, [
        v('lr', '75D · 100D · 롱레인지', 'ev', 0, 3.7, 11390, 14160),
        v('perf', 'P100D · 퍼포먼스', 'ev', 0, 3.3, 13490, 19000),
      ], 0.6),
      gen('mx-fl', '모델 X (리프레시)', 2023, null, [
        v('awd', 'AWD', 'ev', 0, 4.0, 12875, 14406),
        v('plaid', '플래드', 'ev', 0, 3.8, 13875, 16106),
      ]),
    ],
  },
];
