import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

export const BENZ: CarModel[] = [
  {
    id: 'benz-a',
    maker: 'benz',
    name: 'A클래스',
    segment: 'compact',
    body: 'hatchback',
    resale: 1.05,
    generations: [
      gen('w176', 'A클래스 (W176)', 2013, 2018, [
        v('a200d', 'A200 CDI · A200d', 'diesel', 2143, 17.5, 3490, 4350),
      ]),
      gen('w177', 'A클래스 (W177)', 2019, null, [
        v('a220', 'A220 (해치백 · 세단)', 'gasoline', 1991, 12.3, 3830, 4680),
        v('a250', 'A250 4MATIC 세단', 'gasoline', 1991, 11.6, 4630, 5010, [2020, null]),
      ]),
    ],
  },
  {
    id: 'benz-cla',
    maker: 'benz',
    name: 'CLA',
    segment: 'compact',
    body: 'sedan',
    generations: [
      gen('c117', 'CLA (C117)', 2014, 2019, [
        v('200d', 'CLA200 CDI · CLA200d', 'diesel', 2143, 16.6, 4630, 4890),
        v('250', 'CLA250 4MATIC', 'gasoline', 1991, 11.0, 5320, 5650),
      ]),
      gen('c118', 'CLA (C118)', 2020, 2025, [
        v('250', 'CLA250 4MATIC', 'gasoline', 1991, 11.5, 5520, 6030),
      ]),
      gen(
        'c178-ev',
        '디 올-뉴 일렉트릭 CLA',
        2026,
        null,
        [
          v('200', 'CLA 200 일렉트릭', 'ev', 0, 5.6, 5290, 5890),
          v('250plus', 'CLA 250+ 일렉트릭', 'ev', 0, 5.6, 6370, 6770),
        ],
        0.85,
      ),
    ],
  },
  {
    id: 'benz-c',
    maker: 'benz',
    name: 'C클래스',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.05,
    generations: [
      gen('w204', 'C클래스 (W204)', 2007, 2014, [
        v('c200', 'C200 K · C200 CGI', 'gasoline', 1796, 11.2, 4690, 5340),
        v('c220', 'C220 CDI', 'diesel', 2143, 15.5, 5370, 5800),
      ]),
      gen('w205', 'C클래스 (W205)', 2014, 2021, [
        v('c200-20', 'C200 (2.0)', 'gasoline', 1991, 12.1, 4860, 5600, [2014, 2018]),
        v('c200-15', 'C200 (1.5 터보)', 'gasoline', 1497, 11.3, 5070, 5880, [2018, 2021]),
        v('c220d', 'C220d', 'diesel', 2143, 17.4, 5420, 6350),
      ]),
      gen('w206', 'C클래스 (W206)', 2022, null, [
        v('c200', 'C200', 'gasoline', 1496, 11.3, 6150, 6930),
        v('c300', 'C300', 'gasoline', 1999, 11.8, 6800, 7400),
      ]),
    ],
  },
  {
    id: 'benz-e',
    maker: 'benz',
    name: 'E클래스',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 0.92,
    generations: [
      gen('w212', 'E클래스 (W212)', 2009, 2016, [
        v('e220', 'E220 CDI · 블루텍', 'diesel', 2143, 16.3, 6190, 7100),
        v('e300', 'E300', 'gasoline', 3498, 10.3, 6780, 7500),
      ]),
      gen('w213', 'E클래스 (W213)', 2016, 2023, [
        v('e250', 'E200 · E250', 'gasoline', 1991, 11.5, 6090, 7100),
        v('e220d', 'E220d', 'diesel', 1950, 15.1, 6460, 7790),
        v('e300', 'E300', 'gasoline', 1991, 10.8, 7350, 8480),
        v('e450', 'E400 · E450 4MATIC', 'gasoline', 2999, 9.4, 9710, 10800),
      ]),
      gen('w214', 'E클래스 (W214)', 2024, null, [
        v('e200', 'E200', 'gasoline', 1999, 12.0, 7390, 7600),
        v('e220d', 'E220d 4MATIC', 'diesel', 1993, 15.0, 8290, 8640),
        v('e300', 'E300 4MATIC', 'gasoline', 1999, 11.6, 8990, 9390),
        v('e450', 'E450 4MATIC', 'gasoline', 2999, 11.4, 12300, 12300),
      ], 0.85),
    ],
  },
  {
    id: 'benz-cls',
    maker: 'benz',
    name: 'CLS',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.05,
    generations: [
      gen('c218', 'CLS (C218)', 2011, 2018, [
        v('250d', 'CLS250 CDI · CLS250d', 'diesel', 2143, 14.5, 8060, 8860),
        v('350', 'CLS350 · CLS400', 'gasoline', 3498, 9.6, 10090, 10860),
      ]),
      gen('c257', 'CLS (C257)', 2018, 2023, [
        v('300d', 'CLS300d', 'diesel', 1950, 13.7, 8910, 9150, [2020, 2023]),
        v('400d', 'CLS400d 4MATIC', 'diesel', 2925, 12.5, 9850, 10750, [2018, 2021]),
        v('450', 'CLS450 4MATIC', 'gasoline', 2999, 9.6, 10300, 11410),
      ]),
    ],
  },
  {
    id: 'benz-s',
    maker: 'benz',
    name: 'S클래스',
    segment: 'large',
    body: 'sedan',
    resale: 0.85,
    generations: [
      gen('w221', 'S클래스 (W221)', 2005, 2013, [
        v('s350', 'S350', 'gasoline', 3498, 8.3, 12500, 13990),
        v('s350d', 'S350 CDI · 블루텍', 'diesel', 2987, 11.8, 12340, 13500, [2010, 2013]),
        v('s500', 'S500', 'gasoline', 5461, 7.3, 16890, 19700),
      ]),
      gen('w222', 'S클래스 (W222)', 2013, 2020, [
        v('s350d', 'S350d', 'diesel', 2987, 12.5, 12990, 14800),
        v('s450', 'S400 · S450', 'gasoline', 2996, 9.3, 15000, 17500),
        v('s500', 'S500', 'gasoline', 4663, 8.1, 18500, 19700, [2013, 2017]),
        v('s560', 'S560 4MATIC', 'gasoline', 3982, 8.2, 19500, 20900, [2018, 2020]),
      ]),
      gen('w223', 'S클래스 (W223)', 2021, null, [
        v('s350d', 'S350d', 'diesel', 2925, 12.2, 14060, 15000),
        v('s450', 'S450 4MATIC', 'gasoline', 2999, 9.5, 16000, 17600),
        v('s500', 'S500 4MATIC', 'gasoline', 2999, 8.9, 18860, 20000),
        v('s580', 'S580 4MATIC', 'gasoline', 3982, 7.9, 21860, 23000),
      ]),
    ],
  },
  {
    id: 'benz-gla',
    maker: 'benz',
    name: 'GLA',
    segment: 'small',
    body: 'suv',
    generations: [
      gen('x156', 'GLA (X156)', 2014, 2019, [
        v('200d', 'GLA200 CDI · GLA200d', 'diesel', 2143, 16.2, 4860, 5110, [2014, 2018]),
        v('220', 'GLA220 · GLA250 4MATIC', 'gasoline', 1991, 11.5, 4620, 5330, [2016, 2019]),
      ]),
      gen('h247', 'GLA (H247)', 2020, null, [
        v('250', 'GLA250 4MATIC', 'gasoline', 1991, 10.5, 5910, 6900),
      ]),
    ],
  },
  {
    id: 'benz-glb',
    maker: 'benz',
    name: 'GLB',
    segment: 'compact',
    body: 'suv',
    resale: 0.95,
    generations: [
      gen('x247', 'GLB (X247)', 2020, null, [
        v('220', 'GLB220', 'gasoline', 1991, 11.5, 5420, 5770, [2020, 2022]),
        v('250', 'GLB250 4MATIC', 'gasoline', 1991, 10.5, 6110, 6840),
        v('200d', 'GLB200d', 'diesel', 1950, 14.7, 5650, 6340, [2022, null]),
      ]),
      gen(
        'x248-ev',
        '디 올-뉴 일렉트릭 GLB',
        2026,
        null,
        [v('250plus', 'GLB 250+ 일렉트릭', 'ev', 0, 4.9, 6990, 7400)],
        0.85,
      ),
    ],
  },
  {
    id: 'benz-glk',
    maker: 'benz',
    name: 'GLK',
    segment: 'compact',
    body: 'suv',
    resale: 1.05,
    generations: [
      gen('x204', 'GLK (X204)', 2009, 2015, [
        v('220', 'GLK220 CDI 4MATIC', 'diesel', 2143, 13.1, 5750, 6490),
      ]),
    ],
  },
  {
    id: 'benz-glc',
    maker: 'benz',
    name: 'GLC',
    segment: 'midsize',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('x253', 'GLC (X253)', 2016, 2022, [
        v('220d', 'GLC220d 4MATIC', 'diesel', 2143, 12.9, 6470, 7200),
        v('300', 'GLC300 4MATIC', 'gasoline', 1991, 9.7, 7150, 7950),
      ]),
      gen('x254', 'GLC (X254)', 2023, null, [
        v('220d', 'GLC220d 4MATIC', 'diesel', 1993, 14.1, 7680, 7900),
        v('300', 'GLC300 4MATIC', 'gasoline', 1999, 10.8, 8710, 9000),
      ]),
      gen(
        'x540-ev',
        '디 올-뉴 일렉트릭 GLC',
        2026,
        null,
        [v('300', 'GLC 300 4MATIC 일렉트릭', 'ev', 0, 4.6, 9000, 9480)],
        0.85,
      ),
    ],
  },
  {
    id: 'benz-gle',
    maker: 'benz',
    name: 'GLE',
    segment: 'large',
    body: 'suv',
    resale: 1,
    keywords: ['M클래스', 'ML'],
    generations: [
      gen('w166m', 'M클래스 (W166)', 2012, 2015, [
        v('250', 'ML250 블루텍 4MATIC', 'diesel', 2143, 11.9, 7990, 8200),
        v('350', 'ML350 블루텍 4MATIC', 'diesel', 2987, 10.1, 9240, 9750),
      ]),
      gen('w166', 'GLE (W166)', 2015, 2019, [
        v('250d', 'GLE250d 4MATIC', 'diesel', 2143, 11.8, 8430, 8580),
        v('350d', 'GLE350d 4MATIC', 'diesel', 2987, 10.7, 9580, 10700),
      ]),
      gen('v167', 'GLE (V167)', 2019, null, [
        v('300d', 'GLE300d 4MATIC', 'diesel', 1950, 10.9, 9150, 10300),
        v('450', 'GLE450 4MATIC', 'gasoline', 2999, 8.9, 11050, 13000),
        v('400d', 'GLE400d · GLE450d 4MATIC', 'diesel', 2925, 10.4, 11160, 12800),
      ]),
    ],
  },
  {
    id: 'benz-gls',
    maker: 'benz',
    name: 'GLS',
    segment: 'large',
    body: 'suv',
    resale: 0.9,
    keywords: ['GL클래스'],
    generations: [
      gen('x166', 'GL클래스 · GLS (X166)', 2013, 2019, [
        v('350d', 'GL350 블루텍 · GLS350d', 'diesel', 2987, 9.9, 12300, 13570),
        v('500', 'GLS500 4MATIC', 'gasoline', 4663, 7.0, 15100, 15800),
      ]),
      gen('x167', 'GLS (X167)', 2020, null, [
        v('400d', 'GLS400d · GLS450d 4MATIC', 'diesel', 2925, 10.0, 13860, 15800),
        v('580', 'GLS580 4MATIC', 'gasoline', 3982, 7.1, 16360, 17900),
      ]),
    ],
  },
  {
    id: 'benz-g',
    maker: 'benz',
    name: 'G클래스',
    segment: 'large',
    body: 'suv',
    resale: 0.4,
    keywords: ['지바겐', 'G바겐'],
    generations: [
      gen('w463', 'G클래스 (W463)', 2012, 2018, [
        v('g350d', 'G350 블루텍 · G350d', 'diesel', 2987, 8.2, 14800, 15200),
        v('g63', 'AMG G63', 'gasoline', 5461, 5.6, 20350, 21190),
      ]),
      gen('w463a', 'G클래스 (W463A)', 2019, null, [
        v('g400d', 'G400d · G450d', 'diesel', 2925, 8.5, 16060, 18500, [2021, null]),
        v('g63', 'AMG G63', 'gasoline', 3982, 5.9, 21190, 24900),
      ]),
    ],
  },
  {
    id: 'benz-eqa',
    maker: 'benz',
    name: 'EQA',
    segment: 'small',
    body: 'suv',
    resale: 0.9,
    generations: [gen('h243', 'EQA (H243)', 2021, null, [v('ev', 'EQA250', 'ev', 0, 4.1, 5990, 7360)])],
  },
  {
    id: 'benz-eqb',
    maker: 'benz',
    name: 'EQB',
    segment: 'compact',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('x243', 'EQB (X243)', 2022, null, [v('ev', 'EQB300 4MATIC', 'ev', 0, 4.1, 7600, 8500)]),
    ],
  },
  {
    id: 'benz-eqc',
    maker: 'benz',
    name: 'EQC',
    segment: 'midsize',
    body: 'suv',
    resale: 1,
    generations: [
      gen('n293', 'EQC (N293)', 2019, 2022, [v('ev', 'EQC400 4MATIC', 'ev', 0, 3.2, 9550, 10140)]),
    ],
  },
  {
    id: 'benz-eqe',
    maker: 'benz',
    name: 'EQE',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 0.85,
    generations: [
      gen('v295', 'EQE (V295)', 2022, null, [
        v('350', 'EQE350+ · EQE350 4MATIC', 'ev', 0, 4.3, 10160, 10990),
      ]),
    ],
  },
  {
    id: 'benz-eqe-suv',
    maker: 'benz',
    name: 'EQE SUV',
    segment: 'large',
    body: 'suv',
    resale: 0.85,
    generations: [
      gen('x294', 'EQE SUV (X294)', 2023, null, [
        v('350', 'EQE350 4MATIC SUV', 'ev', 0, 3.9, 10990, 11900),
        v('500', 'EQE500 4MATIC SUV', 'ev', 0, 3.7, 12850, 12850),
      ]),
    ],
  },
  {
    id: 'benz-eqs',
    maker: 'benz',
    name: 'EQS',
    segment: 'large',
    body: 'sedan',
    resale: 0.85,
    generations: [
      gen('v297', 'EQS (V297)', 2021, null, [
        v('350', 'EQS350', 'ev', 0, 3.9, 13890, 14400, [2022, null]),
        v('450', 'EQS450+ · EQS450 4MATIC', 'ev', 0, 3.8, 15700, 19000),
      ]),
    ],
  },
  {
    id: 'benz-eqs-suv',
    maker: 'benz',
    name: 'EQS SUV',
    segment: 'large',
    body: 'suv',
    resale: 0.85,
    generations: [
      gen('x296', 'EQS SUV (X296)', 2023, null, [
        v('450', 'EQS450 4MATIC SUV', 'ev', 0, 3.6, 15270, 16160),
        v('580', 'EQS580 4MATIC SUV', 'ev', 0, 3.4, 18540, 19000),
      ]),
    ],
  },
];
