import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

export const GENESIS: CarModel[] = [
  {
    id: 'g70',
    maker: 'genesis',
    name: 'G70',
    segment: 'midsize',
    body: 'sedan',
    generations: [
      gen('ik', 'G70 (IK)', 2017, 2020, [
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1998, 10.7, 3750, 4295),
        v('d22', '2.2 디젤', 'diesel', 2199, 14.5, 4080, 4575),
        v('g33t', '3.3 터보 가솔린', 'gasoline', 3342, 8.9, 4490, 5180),
      ]),
      gen('ik-fl', '더 뉴 G70', 2020, null, [
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1998, 10.7, 4035, 4650, [2020, 2023]),
        v('g25t', '2.5 터보 가솔린', 'gasoline', 2497, 10.2, 4315, 4800, [2023, null]),
        v('d22', '2.2 디젤', 'diesel', 2199, 14.3, 4359, 4900, [2020, 2022]),
        v('g33t', '3.3 터보 가솔린', 'gasoline', 3342, 8.9, 4585, 5500),
      ]),
    ],
  },
  {
    id: 'g80',
    maker: 'genesis',
    name: 'G80',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.25,
    generations: [
      gen('bh', '제네시스 (BH)', 2008, 2013, [
        v('g33', '3.3 가솔린', 'gasoline', 3342, 10.0, 4050, 5500),
        v('g38', '3.8 가솔린', 'gasoline', 3778, 9.6, 5280, 6290),
      ]),
      gen('dh', '제네시스 (DH)', 2013, 2016, [
        v('g33', '3.3 가솔린', 'gasoline', 3342, 9.4, 4660, 5510),
        v('g38', '3.8 가솔린', 'gasoline', 3778, 9.0, 5510, 6960),
      ]),
      gen('dh-g80', 'G80 (DH)', 2016, 2020, [
        v('g33', '3.3 가솔린', 'gasoline', 3342, 9.6, 4810, 5700),
        v('g38', '3.8 가솔린', 'gasoline', 3778, 9.2, 6170, 7170),
        v('d22', '2.2 디젤', 'diesel', 2199, 13.8, 5170, 5700, [2018, 2020]),
      ], 1.3),
      gen('rg3', 'G80 (RG3)', 2020, null, [
        v('g25t', '2.5 터보 가솔린', 'gasoline', 2497, 10.8, 5247, 6800),
        v('g35t', '3.5 터보 가솔린', 'gasoline', 3470, 9.2, 5907, 7800),
        v('d22', '2.2 디젤', 'diesel', 2151, 14.6, 5497, 6500, [2020, 2022]),
        v('ev', '일렉트리파이드 G80 (전기)', 'ev', 0, 4.3, 8281, 8919, [2021, null], 1),
      ], 1.4),
    ],
  },
  {
    id: 'g90',
    maker: 'genesis',
    name: 'G90',
    segment: 'large',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('hi', 'EQ900', 2015, 2018, [
        v('g38', '3.8 가솔린', 'gasoline', 3778, 8.7, 7300, 10700),
        v('g33t', '3.3 터보 가솔린', 'gasoline', 3342, 8.5, 7700, 11100),
      ]),
      gen('hi-fl', 'G90 (HI)', 2018, 2021, [
        v('g38', '3.8 가솔린', 'gasoline', 3778, 8.9, 7706, 10995),
        v('g33t', '3.3 터보 가솔린', 'gasoline', 3342, 8.8, 8099, 11388),
      ]),
      gen('rs4', 'G90 (RS4)', 2021, null, [
        v('g35t', '3.5 터보 가솔린', 'gasoline', 3470, 9.3, 8957, 13000),
      ]),
    ],
  },
  {
    id: 'gv60',
    maker: 'genesis',
    name: 'GV60',
    segment: 'compact',
    body: 'suv',
    generations: [
      gen('jw', 'GV60 (JW)', 2021, null, [
        v('std2wd', '스탠다드 2WD', 'ev', 0, 5.1, 5990, 6490),
        v('awd', '스탠다드 AWD · 퍼포먼스 AWD', 'ev', 0, 4.5, 6459, 7288),
      ]),
    ],
  },
  {
    id: 'gv70',
    maker: 'genesis',
    name: 'GV70',
    segment: 'midsize',
    body: 'suv',
    resale: 1.3,
    generations: [
      gen('jk1', 'GV70 (JK1)', 2020, null, [
        v('g25t', '2.5 터보 가솔린', 'gasoline', 2497, 10.7, 4880, 6300),
        v('g35t', '3.5 터보 가솔린', 'gasoline', 3470, 8.6, 5830, 7200),
        v('d22', '2.2 디젤', 'diesel', 2151, 13.6, 5130, 6400, [2020, 2023]),
        v('ev', '일렉트리파이드 GV70 (전기)', 'ev', 0, 4.4, 7332, 7723, [2022, null], 0.9),
      ]),
    ],
  },
  {
    id: 'gv80',
    maker: 'genesis',
    name: 'GV80',
    segment: 'large',
    body: 'suv',
    resale: 1.2,
    generations: [
      gen('jx1', 'GV80 (JX1)', 2020, null, [
        v('g25t', '2.5 터보 가솔린', 'gasoline', 2497, 9.7, 6037, 7700),
        v('g35t', '3.5 터보 가솔린', 'gasoline', 3470, 8.6, 6587, 8800),
        v('d30', '3.0 디젤', 'diesel', 2996, 11.8, 6437, 8100, [2020, 2023]),
        v('h25t', '2.5 터보 하이브리드', 'hybrid', 2497, 12.0, 7680, 9400, [2026, null]),
      ]),
    ],
  },
  {
    id: 'gv90',
    maker: 'genesis',
    name: 'GV90',
    segment: 'large',
    body: 'suv',
    generations: [
      gen('jg', 'GV90', 2026, null, [
        v('std', 'GV90 (6 · 7인승)', 'ev', 0, 3.7, 13950, 14550),
        v('neolun', 'GV90 네오룬', 'ev', 0, 3.6, 18990, 23950),
      ]),
    ],
  },
];
