import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

export const HONDA: CarModel[] = [
  {
    id: 'honda-civic',
    maker: 'honda',
    name: '시빅',
    segment: 'compact',
    body: 'sedan',
    generations: [
      gen('fd', '시빅 (8세대)', 2006, 2011, [
        v('g18', '1.8 · 2.0 가솔린', 'gasoline', 1799, 12.6, 2590, 2990),
      ]),
      gen('fb', '시빅 (9세대)', 2012, 2015, [
        v('g18', '1.8 가솔린', 'gasoline', 1798, 13.2, 2690, 2790),
      ]),
      gen('fc', '시빅 (10세대)', 2017, 2020, [
        v('g20', '2.0 가솔린', 'gasoline', 1996, 14.3, 3060, 3060),
        v('g15t', '스포츠 (1.5 터보)', 'gasoline', 1498, 13.8, 3290, 3290, [2019, 2020]),
      ]),
    ],
  },
  {
    id: 'honda-accord',
    maker: 'honda',
    name: '어코드',
    segment: 'midsize',
    body: 'sedan',
    resale: 0.9,
    generations: [
      gen('cp', '어코드 (8세대)', 2008, 2012, [
        v('g24', '2.4 가솔린', 'gasoline', 2354, 11.1, 3490, 3590),
        v('g35', '3.5 가솔린', 'gasoline', 3471, 9.8, 3940, 4190),
      ]),
      gen('cr', '어코드 (9세대)', 2013, 2017, [
        v('g24', '2.4 가솔린', 'gasoline', 2356, 12.5, 3250, 3540),
        v('g35', '3.5 가솔린', 'gasoline', 3471, 10.5, 4190, 4260),
        v('h20', '2.0 하이브리드', 'hybrid', 1993, 19.3, 4320, 4540, [2017, 2017]),
      ]),
      gen('cv', '어코드 (10세대)', 2018, 2023, [
        v('g15t', '1.5 터보 가솔린', 'gasoline', 1498, 13.9, 3640, 3790),
        v('h20', '2.0 하이브리드', 'hybrid', 1993, 18.9, 4240, 4650),
      ]),
      gen('cy', '어코드 (11세대)', 2023, null, [
        v('g15t', '1.5 터보 가솔린', 'gasoline', 1498, 12.9, 4390, 4390),
        v('h20', '2.0 하이브리드', 'hybrid', 1993, 16.7, 5340, 5340),
      ]),
    ],
  },
  {
    id: 'honda-hrv',
    maker: 'honda',
    name: 'HR-V',
    segment: 'small',
    body: 'suv',
    generations: [
      gen('ru', 'HR-V', 2016, 2021, [v('g18', '1.8 가솔린', 'gasoline', 1799, 13.1, 3190, 3490)]),
    ],
  },
  {
    id: 'honda-crv',
    maker: 'honda',
    name: 'CR-V',
    segment: 'compact',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('re', 'CR-V (3세대)', 2007, 2011, [
        v('g24', '2.4 가솔린', 'gasoline', 2354, 10.4, 3140, 3790),
      ]),
      gen('rm', 'CR-V (4세대)', 2012, 2016, [
        v('g24', '2.4 가솔린', 'gasoline', 2354, 11.6, 3270, 3790),
      ]),
      gen('rw', 'CR-V (5세대)', 2017, 2022, [
        v('g15t', '1.5 터보 가솔린', 'gasoline', 1498, 12.2, 3850, 4540),
        v('h20', '2.0 하이브리드', 'hybrid', 1993, 14.5, 4510, 4770, [2021, 2022]),
      ]),
      gen('rs', 'CR-V (6세대)', 2023, null, [
        v('g15t', '1.5 터보 가솔린', 'gasoline', 1498, 12.1, 4190, 4400),
        v('h20', '2.0 하이브리드', 'hybrid', 1993, 14.6, 5240, 5590),
      ]),
    ],
  },
  {
    id: 'honda-pilot',
    maker: 'honda',
    name: '파일럿',
    segment: 'large',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('yf4', '파일럿 (2세대)', 2012, 2015, [
        v('g35', '3.5 가솔린', 'gasoline', 3471, 8.2, 4890, 4950),
      ]),
      gen('yf6', '파일럿 (3세대)', 2016, 2022, [
        v('g35', '3.5 가솔린', 'gasoline', 3471, 8.6, 5390, 5950),
      ]),
      gen('yg1', '파일럿 (4세대)', 2023, null, [
        v('g35', '3.5 가솔린', 'gasoline', 3471, 8.4, 6940, 7090),
      ]),
    ],
  },
  {
    id: 'honda-odyssey',
    maker: 'honda',
    name: '오딧세이',
    segment: 'large',
    body: 'mpv',
    resale: 0.75,
    keywords: ['오디세이'],
    generations: [
      gen('rl5', '오딧세이 (4세대)', 2012, 2017, [
        v('g35', '3.5 가솔린', 'gasoline', 3471, 9.1, 4790, 5190),
      ]),
      gen('rl6', '오딧세이 (5세대)', 2018, null, [
        v('g35', '3.5 가솔린', 'gasoline', 3471, 9.0, 5790, 6290),
      ]),
    ],
  },
];

/** 닛산. 2020년에 한국 시장에서 철수했다. */
export const NISSAN: CarModel[] = [
  {
    id: 'nissan-cube',
    maker: 'nissan',
    name: '큐브',
    segment: 'small',
    body: 'hatchback',
    resale: 1.1,
    generations: [
      gen('z12', '큐브 (3세대)', 2011, 2014, [v('g18', '1.8 가솔린', 'gasoline', 1798, 12.0, 2190, 2490)]),
    ],
  },
  {
    id: 'nissan-leaf',
    maker: 'nissan',
    name: '리프',
    segment: 'compact',
    body: 'hatchback',
    resale: 1.1,
    generations: [
      gen('ze0', '리프 (1세대)', 2014, 2018, [v('ev', '전기', 'ev', 0, 5.2, 4590, 5480)]),
      gen('ze1', '리프 (2세대)', 2019, 2020, [v('ev', '전기', 'ev', 0, 5.1, 4190, 4830)]),
    ],
  },
  {
    id: 'nissan-altima',
    maker: 'nissan',
    name: '알티마',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('l32', '알티마 (4세대)', 2009, 2012, [
        v('g25', '2.5 가솔린', 'gasoline', 2488, 11.6, 3390, 3690),
        v('g35', '3.5 가솔린', 'gasoline', 3498, 9.7, 3690, 3980),
      ]),
      gen('l33', '알티마 (5세대)', 2012, 2018, [
        v('g25', '2.5 가솔린', 'gasoline', 2488, 13.0, 2990, 3480),
        v('g35', '3.5 가솔린', 'gasoline', 3498, 10.5, 3750, 3880),
      ]),
      gen('l34', '알티마 (6세대)', 2019, 2020, [
        v('g25', '2.5 가솔린', 'gasoline', 2488, 12.8, 2960, 3550),
        v('g20t', '2.0 터보 가솔린', 'gasoline', 1997, 12.2, 4140, 4140),
      ]),
    ],
  },
  {
    id: 'nissan-maxima',
    maker: 'nissan',
    name: '맥시마',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('a36', '맥시마 (8세대)', 2015, 2020, [
        v('g35', '3.5 가솔린', 'gasoline', 3498, 9.8, 4370, 4580),
      ]),
    ],
  },
  {
    id: 'nissan-juke',
    maker: 'nissan',
    name: '쥬크',
    segment: 'small',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('f15', '쥬크', 2013, 2018, [
        v('g16t', '1.6 터보 가솔린', 'gasoline', 1618, 12.1, 2690, 2890),
      ]),
    ],
  },
  {
    id: 'nissan-qashqai',
    maker: 'nissan',
    name: '캐시카이',
    segment: 'compact',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('j11', '캐시카이', 2014, 2016, [v('d16', '1.6 디젤', 'diesel', 1598, 15.3, 3050, 3790)]),
    ],
  },
  {
    id: 'nissan-rogue',
    maker: 'nissan',
    name: '로그',
    segment: 'compact',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('s35', '로그', 2008, 2013, [v('g25', '2.5 가솔린', 'gasoline', 2488, 11.0, 2990, 3590)]),
    ],
  },
  {
    id: 'nissan-xtrail',
    maker: 'nissan',
    name: '엑스트레일',
    segment: 'compact',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('t32', '엑스트레일', 2019, 2020, [
        v('g25', '2.5 가솔린', 'gasoline', 2488, 11.1, 3460, 4120),
      ]),
    ],
  },
  {
    id: 'nissan-murano',
    maker: 'nissan',
    name: '무라노',
    segment: 'midsize',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('z51', '무라노 (2세대)', 2008, 2015, [
        v('g35', '3.5 가솔린', 'gasoline', 3498, 9.3, 4890, 5190),
      ]),
      gen('z52', '무라노 (3세대)', 2016, 2019, [
        v('h25', '2.5 하이브리드', 'hybrid', 2488, 11.1, 5490, 5490),
      ]),
    ],
  },
  {
    id: 'nissan-pathfinder',
    maker: 'nissan',
    name: '패스파인더',
    segment: 'large',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('r52', '패스파인더 (4세대)', 2014, 2019, [
        v('g35', '3.5 가솔린', 'gasoline', 3498, 8.6, 5290, 5390),
      ]),
    ],
  },
];

/** 인피니티. 2020년에 한국 시장에서 철수했다. */
export const INFINITI: CarModel[] = [
  {
    id: 'infiniti-g',
    maker: 'infiniti',
    name: 'G25 · G35 · G37',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('v36', 'G 세단 (V36)', 2006, 2014, [
        v('g35', 'G35 (3.5 가솔린)', 'gasoline', 3498, 8.8, 4750, 4980, [2006, 2008]),
        v('g37', 'G37 (3.7 가솔린)', 'gasoline', 3696, 9.5, 4890, 6290, [2008, 2013]),
        v('g25', 'G25 (2.5 가솔린)', 'gasoline', 2495, 11.0, 4390, 4490, [2011, 2014]),
      ]),
    ],
  },
  {
    id: 'infiniti-q50',
    maker: 'infiniti',
    name: 'Q50',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('v37', 'Q50', 2014, 2020, [
        v('d22', '2.2d (디젤)', 'diesel', 2143, 15.1, 4350, 4890, [2014, 2018]),
        v('g20t', '2.0t (가솔린)', 'gasoline', 1991, 11.1, 4430, 5760, [2018, 2020]),
        v('h35', 'Q50S 하이브리드 (3.5)', 'hybrid', 3498, 12.6, 5690, 6760),
      ]),
    ],
  },
  {
    id: 'infiniti-q70',
    maker: 'infiniti',
    name: 'M · Q70',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('y51', 'M · Q70 (Y51)', 2010, 2019, [
        v('g37', 'M37 · Q70 3.7 (가솔린)', 'gasoline', 3696, 9.0, 5750, 6940),
        v('d30', 'M30d · Q70 3.0d (디젤)', 'diesel', 2993, 11.7, 6220, 6370, [2012, 2018]),
      ]),
    ],
  },
  {
    id: 'infiniti-qx50',
    maker: 'infiniti',
    name: 'QX50',
    segment: 'midsize',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('j55', 'QX50 (2세대)', 2019, 2020, [
        v('g20t', '2.0 VC-터보 (가솔린)', 'gasoline', 1997, 9.8, 5190, 6330),
      ]),
    ],
  },
  {
    id: 'infiniti-qx60',
    maker: 'infiniti',
    name: 'JX35 · QX60',
    segment: 'large',
    body: 'suv',
    generations: [
      gen('l50', 'JX35 · QX60', 2012, 2020, [
        v('g35', '3.5 가솔린', 'gasoline', 3498, 8.6, 6290, 6690),
        v('h25', '2.5 하이브리드', 'hybrid', 2488, 10.8, 7750, 7750, [2014, 2017]),
      ]),
    ],
  },
  {
    id: 'infiniti-qx70',
    maker: 'infiniti',
    name: 'FX · QX70',
    segment: 'large',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('s51', 'FX · QX70 (S51)', 2009, 2018, [
        v('g37', 'FX35 · FX37 · QX70 3.7 (가솔린)', 'gasoline', 3696, 8.0, 6160, 7300),
        v('d30', 'FX30d · QX70 3.0d (디젤)', 'diesel', 2993, 10.4, 6970, 8180, [2012, 2017]),
      ]),
    ],
  },
];
