import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

export const BMW: CarModel[] = [
  {
    id: 'bmw-3',
    maker: 'bmw',
    name: '3시리즈',
    segment: 'midsize',
    body: 'sedan',
    generations: [
      gen('f30', '3시리즈 (F30)', 2012, 2019, [
        v('320d', '320d', 'diesel', 1995, 16.0, 4650, 5600),
        v('320i', '320i', 'gasoline', 1998, 12.8, 4540, 5100),
      ]),
      gen('g20', '3시리즈 (G20)', 2019, null, [
        v('320i', '320i', 'gasoline', 1998, 12.2, 5180, 6340),
        v('320d', '320d', 'diesel', 1995, 14.3, 5320, 6580),
      ]),
    ],
  },
  {
    id: 'bmw-5',
    maker: 'bmw',
    name: '5시리즈',
    segment: 'semiLarge',
    body: 'sedan',
    generations: [
      gen('f10', '5시리즈 (F10)', 2010, 2017, [
        v('520d', '520d', 'diesel', 1995, 16.1, 6150, 7180),
        v('528i', '528i', 'gasoline', 1997, 11.7, 6620, 7500),
      ]),
      gen('g30', '5시리즈 (G30)', 2017, 2023, [
        v('520i', '520i', 'gasoline', 1998, 12.0, 6330, 7160),
        v('520d', '520d', 'diesel', 1995, 14.0, 6630, 7380),
        v('530i', '530i', 'gasoline', 1998, 11.2, 6990, 8050),
      ]),
      gen('g60', '5시리즈 (G60)', 2023, null, [
        v('520i', '520i', 'gasoline', 1998, 12.1, 6880, 7490),
        v('523d', '523d', 'diesel', 1995, 14.8, 7580, 8330),
        v('530i', '530i xDrive', 'gasoline', 1998, 11.1, 8420, 8870),
      ]),
    ],
  },
  {
    id: 'bmw-x3',
    maker: 'bmw',
    name: 'X3',
    segment: 'midsize',
    body: 'suv',
    resale: 0.95,
    generations: [
      gen('g01', 'X3 (G01)', 2017, 2024, [
        v('20d', 'xDrive20d', 'diesel', 1995, 12.1, 6260, 7190),
        v('20i', 'xDrive20i', 'gasoline', 1998, 10.4, 6340, 7000),
      ]),
    ],
  },
  {
    id: 'bmw-x5',
    maker: 'bmw',
    name: 'X5',
    segment: 'large',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('f15', 'X5 (F15)', 2013, 2018, [
        v('30d', 'xDrive30d', 'diesel', 2993, 12.3, 9330, 10500),
      ]),
      gen('g05', 'X5 (G05)', 2019, null, [
        v('30d', 'xDrive30d', 'diesel', 2993, 10.8, 10160, 12000),
        v('40i', 'xDrive40i', 'gasoline', 2998, 9.0, 10550, 12500),
      ]),
    ],
  },
];

export const BENZ: CarModel[] = [
  {
    id: 'benz-c',
    maker: 'benz',
    name: 'C클래스',
    segment: 'midsize',
    body: 'sedan',
    resale: 0.95,
    generations: [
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
      ]),
      gen('w214', 'E클래스 (W214)', 2024, null, [
        v('e200', 'E200', 'gasoline', 1999, 12.0, 7390, 7600),
        v('e220d', 'E220d 4MATIC', 'diesel', 1993, 15.0, 8290, 8640),
        v('e300', 'E300 4MATIC', 'gasoline', 1999, 11.6, 8990, 9390),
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
      gen('w222', 'S클래스 (W222)', 2013, 2020, [
        v('s350d', 'S350d', 'diesel', 2987, 12.5, 12990, 14800),
        v('s450', 'S400 · S450', 'gasoline', 2996, 9.3, 15000, 17500),
      ]),
      gen('w223', 'S클래스 (W223)', 2021, null, [
        v('s350d', 'S350d', 'diesel', 2925, 12.2, 14060, 15000),
        v('s450', 'S450 4MATIC', 'gasoline', 2999, 9.5, 16000, 17600),
        v('s500', 'S500 4MATIC', 'gasoline', 2999, 8.9, 18860, 20000),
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
    ],
  },
];

export const AUDI: CarModel[] = [
  {
    id: 'audi-a4',
    maker: 'audi',
    name: 'A4',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.05,
    generations: [
      gen('b9', 'A4 (B9)', 2016, null, [
        v('tfsi', '40 TFSI (2.0 가솔린)', 'gasoline', 1984, 12.4, 4750, 5800),
        v('tdi', '35 · 40 TDI (2.0 디젤)', 'diesel', 1968, 15.5, 4950, 5900),
      ]),
    ],
  },
  {
    id: 'audi-a6',
    maker: 'audi',
    name: 'A6',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.05,
    generations: [
      gen('c7', 'A6 (C7)', 2011, 2018, [
        v('tdi', '35 TDI (2.0 디젤)', 'diesel', 1968, 14.9, 5930, 6870),
        v('tfsi', '40 TFSI (2.0 가솔린)', 'gasoline', 1984, 11.5, 5880, 7200),
      ]),
      gen('c8', 'A6 (C8)', 2019, null, [
        v('tfsi', '45 TFSI (2.0 가솔린)', 'gasoline', 1984, 11.4, 6679, 7500),
        v('tdi', '40 TDI (2.0 디젤)', 'diesel', 1968, 15.8, 6532, 7400),
      ]),
    ],
  },
  {
    id: 'audi-q5',
    maker: 'audi',
    name: 'Q5',
    segment: 'midsize',
    body: 'suv',
    resale: 1.05,
    generations: [
      gen('fy', 'Q5 (FY)', 2017, null, [
        v('tdi', '40 TDI 콰트로', 'diesel', 1968, 13.0, 6200, 7100),
        v('tfsi', '45 TFSI 콰트로', 'gasoline', 1984, 10.3, 6300, 7300),
      ]),
    ],
  },
];

export const VOLKSWAGEN: CarModel[] = [
  {
    id: 'vw-golf',
    maker: 'volkswagen',
    name: '골프',
    segment: 'compact',
    body: 'hatchback',
    resale: 0.9,
    generations: [
      gen('mk7', '골프 (7세대)', 2013, 2016, [
        v('tdi', '2.0 TDI', 'diesel', 1968, 16.7, 3040, 3880),
        v('tsi', '1.4 TSI', 'gasoline', 1395, 13.5, 3050, 3480),
      ]),
      gen('mk8', '골프 (8세대)', 2022, null, [v('tdi', '2.0 TDI', 'diesel', 1968, 17.8, 3625, 4140)]),
    ],
  },
  {
    id: 'vw-jetta',
    maker: 'volkswagen',
    name: '제타',
    segment: 'compact',
    body: 'sedan',
    generations: [
      gen('a7', '제타 (7세대)', 2020, null, [
        v('tsi14', '1.4 TSI', 'gasoline', 1395, 13.4, 2715, 2990, [2020, 2022]),
        v('tsi15', '1.5 TSI', 'gasoline', 1498, 14.1, 3232, 3810, [2022, null]),
      ]),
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
      gen('ad', '티구안 (2세대)', 2018, null, [v('tdi', '2.0 TDI', 'diesel', 1968, 15.0, 3860, 4790)]),
    ],
  },
];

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
      ]),
      gen('m3-fl', '모델 3 (하이랜드)', 2024, null, [
        v('rwd', 'RWD', 'ev', 0, 5.7, 5199, 5300),
        v('lr', '롱레인지', 'ev', 0, 5.4, 5999, 6100),
      ]),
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
      ]),
      gen('my-fl', '모델 Y (주니퍼)', 2025, null, [
        v('rwd', 'RWD', 'ev', 0, 5.6, 5299, 5300),
        v('lr', '롱레인지', 'ev', 0, 5.4, 6314, 6400),
      ]),
    ],
  },
];

export const JAPAN_AND_OTHERS: CarModel[] = [
  {
    id: 'lexus-es',
    maker: 'lexus',
    name: 'ES',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 0.72,
    generations: [
      gen('xv60', 'ES300h (6세대)', 2012, 2018, [
        v('h25', '2.5 하이브리드', 'hybrid', 2494, 16.4, 4990, 6470),
      ]),
      gen('xv70', 'ES300h (7세대)', 2018, null, [
        v('h25', '2.5 하이브리드', 'hybrid', 2487, 17.2, 5710, 7188),
      ]),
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
      gen('xv70', '캠리 (8세대)', 2017, 2024, [
        v('h25', '2.5 하이브리드', 'hybrid', 2487, 16.7, 3762, 4800),
        v('g25', '2.5 가솔린', 'gasoline', 2487, 12.3, 3590, 3900, [2017, 2020]),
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
      gen('xa50', '라브4 (5세대)', 2019, null, [
        v('h25', '2.5 하이브리드', 'hybrid', 2487, 15.5, 3930, 5120),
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
      gen('cv', '어코드 (10세대)', 2018, 2023, [
        v('g15t', '1.5 터보 가솔린', 'gasoline', 1498, 13.9, 3640, 3790),
        v('h20', '2.0 하이브리드', 'hybrid', 1993, 18.9, 4240, 4650),
      ]),
    ],
  },
  {
    id: 'mini-cooper',
    maker: 'mini',
    name: '쿠퍼',
    segment: 'small',
    body: 'hatchback',
    resale: 0.8,
    generations: [
      gen('f56', '쿠퍼 (F56)', 2014, 2024, [
        v('cooper', '쿠퍼 (1.5 터보)', 'gasoline', 1499, 12.5, 2990, 4060),
        v('cooper-s', '쿠퍼 S (2.0 터보)', 'gasoline', 1998, 12.0, 4240, 4970),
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
    id: 'volvo-xc60',
    maker: 'volvo',
    name: 'XC60',
    segment: 'midsize',
    body: 'suv',
    resale: 0.75,
    generations: [
      gen('spa', 'XC60 (2세대)', 2017, null, [
        v('b5', 'T5 · B5 (2.0 가솔린)', 'gasoline', 1969, 10.0, 6190, 7400),
        v('d5', 'D4 · D5 (2.0 디젤)', 'diesel', 1969, 13.0, 6090, 7540, [2017, 2020]),
      ]),
    ],
  },
];
