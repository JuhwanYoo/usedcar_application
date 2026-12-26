import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

/** 포르쉐. 터보·GT 계열과 플러그인 하이브리드(E-하이브리드)는 넣지 않았다. */
export const PORSCHE: CarModel[] = [
  {
    id: 'porsche-718',
    maker: 'porsche',
    name: '718 박스터 · 카이맨',
    segment: 'compact',
    body: 'coupe',
    resale: 0.55,
    keywords: ['박스터', '카이맨', 'boxster', 'cayman'],
    generations: [
      gen('981', '박스터 · 카이맨 (981)', 2012, 2016, [
        v('base', '2.7', 'gasoline', 2706, 10.5, 7650, 8160),
        v('s', 'S (3.4)', 'gasoline', 3436, 9.7, 9360, 9660),
      ]),
      gen('982', '718 박스터 · 카이맨 (982)', 2016, 2025, [
        v('base', '2.0 터보', 'gasoline', 1988, 10.1, 8140, 8770),
        v('s', 'S (2.5 터보)', 'gasoline', 2497, 9.4, 9960, 10260),
        v('gts', 'GTS 4.0', 'gasoline', 3995, 8.3, 12140, 12650, [2020, 2025]),
      ]),
    ],
  },
  {
    id: 'porsche-911',
    maker: 'porsche',
    name: '911',
    segment: 'midsize',
    body: 'coupe',
    resale: 0.45,
    generations: [
      // 부분변경(991.2)도 같은 세대다. 연식을 고르면 그해에 팔리던 구성과 사진이 나온다
      gen('991', '911 (991 · 991.2)', 2012, 2019, [
        v('carrera', '카레라 (3.4)', 'gasoline', 3436, 9.0, 12600, 13330, [2012, 2015]),
        v('carrera-s', '카레라 S (3.8)', 'gasoline', 3800, 8.6, 14290, 15180, [2012, 2015]),
        // 2016년식부터 부분변경 모델 (2016년 2월 출시)
        v('carrera-30', '카레라 (3.0 터보)', 'gasoline', 2981, 9.3, 13330, 14330, [2016, 2019]),
        v('carrera-s-30', '카레라 S (3.0 터보)', 'gasoline', 2981, 9.0, 14740, 15970, [2016, 2019]),
      ]),
      gen('992', '911 (992)', 2020, null, [
        v('carrera', '카레라', 'gasoline', 2981, 8.5, 14200, 17110),
        v('carrera-s', '카레라 S · 4S', 'gasoline', 2981, 8.2, 16090, 19900),
      ]),
    ],
  },
  {
    id: 'porsche-panamera',
    maker: 'porsche',
    name: '파나메라',
    segment: 'large',
    body: 'sedan',
    resale: 0.75,
    generations: [
      gen('970', '파나메라 (970)', 2009, 2016, [
        v('base', '파나메라 · 파나메라 4 (3.6)', 'gasoline', 3605, 8.4, 12230, 13300),
        v('diesel', '디젤 (3.0)', 'diesel', 2967, 11.8, 11950, 12420, [2012, 2016]),
      ]),
      gen('971', '파나메라 (971)', 2017, 2023, [
        v('4', '파나메라 4 (3.0 터보)', 'gasoline', 2995, 8.5, 13750, 14350, [2018, 2023]),
        v('4s', '파나메라 4S (2.9 터보)', 'gasoline', 2894, 8.8, 17370, 18330),
      ]),
      gen('972', '파나메라 (972)', 2024, null, [
        v('4', '파나메라 4 (2.9 터보)', 'gasoline', 2894, 8.0, 17670, 18200),
      ]),
    ],
  },
  {
    id: 'porsche-taycan',
    maker: 'porsche',
    name: '타이칸',
    segment: 'large',
    body: 'sedan',
    resale: 0.45,
    generations: [
      gen('j1', '타이칸 (J1)', 2020, null, [
        v('base', '타이칸 (RWD)', 'ev', 0, 3.4, 12380, 12990, [2021, null]),
        v('4s', '타이칸 4S', 'ev', 0, 2.9, 14560, 15570),
        v('turbo', '타이칸 터보 · 터보 S', 'ev', 0, 2.8, 19550, 23360),
      ]),
    ],
  },
  {
    id: 'porsche-macan',
    maker: 'porsche',
    name: '마칸',
    segment: 'midsize',
    body: 'suv',
    resale: 0.65,
    generations: [
      gen('95b', '마칸 (95B)', 2014, 2025, [
        v('base', '마칸 (2.0 터보)', 'gasoline', 1984, 8.9, 7310, 8240, [2016, 2025]),
        v('s', '마칸 S (V6 터보)', 'gasoline', 2995, 7.6, 8480, 9560),
        v('sd', '마칸 S 디젤 (3.0)', 'diesel', 2967, 11.6, 8240, 8460, [2014, 2017]),
        v('gts', '마칸 GTS', 'gasoline', 2894, 7.6, 10450, 11450, [2016, 2025]),
      ]),
    ],
  },
  {
    id: 'porsche-macan-ev',
    maker: 'porsche',
    name: '마칸 일렉트릭',
    segment: 'midsize',
    body: 'suv',
    resale: 0.6,
    generations: [
      gen('xab', '마칸 일렉트릭', 2025, null, [
        v('base', '마칸 · 마칸 4 · 4S', 'ev', 0, 4.2, 9910, 11440),
        v('turbo', '마칸 터보', 'ev', 0, 3.9, 13850, 13850),
      ]),
    ],
  },
  {
    id: 'porsche-cayenne',
    maker: 'porsche',
    name: '카이엔',
    segment: 'large',
    body: 'suv',
    resale: 0.65,
    generations: [
      gen('958', '카이엔 (958 · 2세대)', 2010, 2017, [
        v('diesel', '카이엔 디젤 (3.0)', 'diesel', 2967, 11.2, 8720, 9220),
        v('base', '카이엔 (3.6)', 'gasoline', 3598, 8.3, 8750, 9590),
      ]),
      gen('9y0', '카이엔 (9Y0 · 3세대)', 2018, null, [
        v('base', '카이엔 · 카이엔 쿠페 (3.0 터보)', 'gasoline', 2995, 7.3, 10180, 14000),
        v('s', '카이엔 S (2.9 터보)', 'gasoline', 2894, 7.0, 11430, 13600, [2018, 2023]),
      ]),
    ],
  },
];
