import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

export const BMW: CarModel[] = [
  {
    id: 'bmw-1',
    maker: 'bmw',
    name: '1시리즈',
    segment: 'compact',
    body: 'hatchback',
    generations: [
      gen('f20', '1시리즈 (F20)', 2012, 2019, [
        v('118d', '118d', 'diesel', 1995, 17.4, 3390, 4190),
        v('120d', '120d', 'diesel', 1995, 16.6, 4350, 4750, [2012, 2016]),
      ]),
      gen('f40', '1시리즈 (F40)', 2020, 2025, [
        v('118d', '118d', 'diesel', 1995, 14.3, 4030, 4640, [2020, 2023]),
        v('120i', '120i', 'gasoline', 1998, 12.4, 4420, 5080, [2021, 2025]),
        v('m135i', 'M135i xDrive', 'gasoline', 1998, 10.0, 5940, 6290),
      ]),
      gen('f70', '뉴 1시리즈 (F70)', 2025, null, [
        v('120', '120', 'gasoline', 1998, 12.6, 4840, 5280),
        v('m135', 'M135 xDrive', 'gasoline', 1998, 10.5, 6180, 6180),
      ]),
    ],
  },
  {
    id: 'bmw-2gc',
    maker: 'bmw',
    name: '2시리즈 그란쿠페',
    segment: 'compact',
    body: 'sedan',
    generations: [
      gen('f44', '2시리즈 그란쿠페 (F44)', 2020, 2025, [
        v('218d', '218d', 'diesel', 1995, 14.2, 4490, 4990, [2020, 2023]),
        v('220i', '220i', 'gasoline', 1998, 12.4, 4590, 5150, [2021, 2025]),
        v('m235i', 'M235i xDrive', 'gasoline', 1998, 10.3, 6030, 6240),
      ]),
      gen('f74', '뉴 2시리즈 그란쿠페 (F74)', 2025, null, [
        v('220', '220', 'gasoline', 1998, 12.6, 5080, 5480),
        v('m235', 'M235 xDrive', 'gasoline', 1998, 10.4, 6240, 6240),
      ]),
    ],
  },
  {
    id: 'bmw-2at',
    maker: 'bmw',
    name: '2시리즈 액티브 투어러',
    segment: 'compact',
    body: 'mpv',
    resale: 1.1,
    generations: [
      gen('f45', '2시리즈 액티브 투어러 (F45)', 2015, 2021, [
        v('218d', '218d', 'diesel', 1995, 16.0, 4190, 4590),
      ]),
    ],
  },
  {
    id: 'bmw-3',
    maker: 'bmw',
    name: '3시리즈',
    segment: 'midsize',
    body: 'sedan',
    resale: 0.95,
    generations: [
      gen('e90', '3시리즈 (E90)', 2005, 2012, [
        v('320i', '320i', 'gasoline', 1995, 11.2, 4520, 5000),
        v('320d', '320d', 'diesel', 1995, 16.5, 4890, 5300, [2009, 2012]),
        v('328i', '328i (3.0)', 'gasoline', 2996, 10.3, 5790, 6390),
      ]),
      gen('f30', '3시리즈 (F30)', 2012, 2019, [
        v('320d', '320d', 'diesel', 1995, 16.0, 4650, 5600),
        v('320i', '320i', 'gasoline', 1998, 12.8, 4540, 5100),
        v('328i', '328i · 330i', 'gasoline', 1998, 11.6, 5450, 6260),
      ]),
      gen('g20', '3시리즈 (G20)', 2019, null, [
        v('320i', '320i', 'gasoline', 1998, 12.2, 5180, 6340),
        v('320d', '320d', 'diesel', 1995, 14.3, 5320, 6580),
        v('330i', '330i', 'gasoline', 1998, 11.1, 6020, 6850),
        v('m340i', 'M340i', 'gasoline', 2998, 9.9, 7590, 8540),
      ]),
    ],
  },
  {
    id: 'bmw-3gt',
    maker: 'bmw',
    name: '3시리즈 GT',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.05,
    generations: [
      gen('f34', '3시리즈 GT (F34)', 2013, 2020, [
        v('320d', '320d GT', 'diesel', 1995, 14.6, 5430, 6260),
      ]),
    ],
  },
  {
    id: 'bmw-4',
    maker: 'bmw',
    name: '4시리즈',
    segment: 'midsize',
    body: 'coupe',
    resale: 0.95,
    generations: [
      gen('f32', '4시리즈 (F32 · F36)', 2013, 2020, [
        v('420d', '420d', 'diesel', 1995, 15.0, 5530, 6110),
        v('420i', '420i', 'gasoline', 1998, 11.3, 5400, 5900),
        v('430i', '428i · 430i', 'gasoline', 1998, 11.3, 6420, 6960),
      ]),
      gen('g22', '4시리즈 (G22 · G26)', 2021, null, [
        v('420i', '420i', 'gasoline', 1998, 11.5, 5940, 7000),
        v('m440i', 'M440i xDrive', 'gasoline', 2998, 10.2, 8190, 9000),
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
      gen('e60', '5시리즈 (E60)', 2005, 2010, [
        v('525i', '523i · 525i (2.5)', 'gasoline', 2497, 10.6, 5990, 6650),
        v('530i', '528i · 530i (3.0)', 'gasoline', 2996, 10.2, 6750, 8650),
        v('520d', '520d', 'diesel', 1995, 15.9, 6240, 6390, [2008, 2010]),
      ]),
      gen('f10', '5시리즈 (F10)', 2010, 2017, [
        v('520d', '520d', 'diesel', 1995, 16.1, 6150, 7180),
        v('528i', '528i', 'gasoline', 1997, 11.7, 6620, 7500),
        v('525d', '525d', 'diesel', 1995, 15.0, 6790, 7790, [2012, 2017]),
        v('530d', '530d', 'diesel', 2993, 13.5, 8390, 9200),
      ]),
      gen('g30', '5시리즈 (G30)', 2017, 2023, [
        v('520i', '520i', 'gasoline', 1998, 12.0, 6330, 7160),
        v('520d', '520d', 'diesel', 1995, 14.0, 6630, 7380),
        v('530i', '530i', 'gasoline', 1998, 11.2, 6990, 8050),
        v('540i', '540i xDrive', 'gasoline', 2998, 10.2, 9750, 10400),
      ], 0.82),
      gen('g60', '5시리즈 (G60)', 2023, null, [
        v('520i', '520i', 'gasoline', 1998, 12.1, 6880, 7490),
        v('523d', '523d', 'diesel', 1995, 14.8, 7580, 8330),
        v('530i', '530i xDrive', 'gasoline', 1998, 11.1, 8420, 8870),
      ], 0.9),
    ],
  },
  {
    id: 'bmw-5gt',
    maker: 'bmw',
    name: '5시리즈 GT',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.15,
    generations: [
      gen('f07', '5시리즈 GT (F07)', 2010, 2017, [
        v('20d', 'GT 20d', 'diesel', 1995, 14.5, 6990, 7860, [2012, 2017]),
        v('30d', 'GT 30d', 'diesel', 2993, 12.8, 7950, 8530),
        v('35i', 'GT 35i', 'gasoline', 2979, 9.4, 7850, 8910, [2010, 2014]),
      ]),
    ],
  },
  {
    id: 'bmw-6gt',
    maker: 'bmw',
    name: '6시리즈 GT',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 1.05,
    generations: [
      gen('g32', '6시리즈 GT (G32)', 2018, 2023, [
        v('620d', '620d', 'diesel', 1995, 13.4, 7860, 8290, [2019, 2023]),
        v('630d', '630d xDrive', 'diesel', 2993, 12.2, 9290, 10150, [2018, 2020]),
        v('630i', '630i xDrive', 'gasoline', 1998, 10.7, 8920, 9220, [2020, 2023]),
        v('640i', '640i xDrive', 'gasoline', 2998, 10.0, 9750, 10350),
      ]),
    ],
  },
  {
    id: 'bmw-7',
    maker: 'bmw',
    name: '7시리즈',
    segment: 'large',
    body: 'sedan',
    resale: 1.15,
    generations: [
      gen('f01', '7시리즈 (F01 · F02)', 2009, 2015, [
        v('730d', '730d · 730Ld', 'diesel', 2993, 13.8, 11810, 13470),
        v('740i', '740i · 740Li', 'gasoline', 2979, 8.9, 13000, 14750),
        v('750li', '750Li', 'gasoline', 4395, 7.5, 17580, 19290),
      ]),
      gen('g11', '7시리즈 (G11 · G12)', 2015, 2022, [
        v('730d', '730d · 730Ld xDrive', 'diesel', 2993, 12.2, 13130, 14160),
        v('740i', '740i · 740Li', 'gasoline', 2998, 10.2, 14440, 16200),
        v('750li', '750Li xDrive', 'gasoline', 4395, 7.9, 18990, 19860),
      ]),
      gen('g70', '7시리즈 (G70)', 2022, null, [
        v('740i', '740i sDrive', 'gasoline', 2998, 10.0, 17300, 17630),
        v('740d', '740d xDrive', 'diesel', 2993, 12.5, 14990, 16860, [2023, null]),
      ]),
    ],
  },
  {
    id: 'bmw-z4',
    maker: 'bmw',
    name: 'Z4',
    segment: 'compact',
    body: 'coupe',
    resale: 0.8,
    generations: [
      gen('g29', 'Z4 (G29)', 2019, null, [
        v('20i', 'sDrive20i', 'gasoline', 1998, 10.7, 6520, 7010),
        v('m40i', 'M40i', 'gasoline', 2998, 10.2, 9070, 9590),
      ]),
    ],
  },
  {
    id: 'bmw-x1',
    maker: 'bmw',
    name: 'X1',
    segment: 'small',
    body: 'suv',
    resale: 0.95,
    generations: [
      gen('e84', 'X1 (E84)', 2010, 2015, [
        v('18d', 'sDrive18d · xDrive18d', 'diesel', 1995, 15.8, 4370, 4810),
        v('20d', 'xDrive20d', 'diesel', 1995, 15.5, 5090, 5670),
      ]),
      gen('f48', 'X1 (F48)', 2016, 2022, [
        v('20d', 'sDrive18d · xDrive20d', 'diesel', 1995, 14.0, 4600, 5810),
        v('20i', 'sDrive20i · xDrive20i', 'gasoline', 1998, 11.3, 4870, 5430, [2020, 2022]),
      ]),
      gen('u11', 'X1 (U11)', 2023, null, [
        v('20i', 'sDrive20i · xDrive20i', 'gasoline', 1998, 11.4, 5710, 6340),
        v('18d', 'sDrive18d', 'diesel', 1995, 15.6, 5600, 5980, [2023, 2024]),
      ]),
    ],
  },
  {
    id: 'bmw-x2',
    maker: 'bmw',
    name: 'X2',
    segment: 'small',
    body: 'suv',
    generations: [
      gen('f39', 'X2 (F39)', 2018, 2023, [
        v('20d', 'xDrive20d', 'diesel', 1995, 14.2, 6190, 6460, [2018, 2020]),
        v('20i', 'sDrive20i · xDrive20i', 'gasoline', 1998, 11.3, 5230, 5830, [2019, 2023]),
      ]),
      gen('u10', 'X2 (U10)', 2024, null, [
        v('20i', 'xDrive20i', 'gasoline', 1998, 11.5, 6830, 7100),
        v('m35i', 'M35i xDrive', 'gasoline', 1998, 10.0, 8090, 8090),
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
      gen('f25', 'X3 (F25)', 2011, 2017, [
        v('20d', 'xDrive20d', 'diesel', 1995, 14.1, 5990, 6940),
        v('30d', 'xDrive30d', 'diesel', 2993, 12.3, 7590, 8390),
      ]),
      gen('g01', 'X3 (G01)', 2017, 2024, [
        v('20d', 'xDrive20d', 'diesel', 1995, 12.1, 6260, 7190),
        v('20i', 'xDrive20i', 'gasoline', 1998, 10.4, 6340, 7000),
        v('m40i', 'M40i', 'gasoline', 2998, 9.4, 8580, 9120),
      ]),
      gen('g45', '뉴 X3 (G45)', 2024, null, [
        v('20', '20 xDrive', 'gasoline', 1998, 10.9, 6890, 7990),
        v('20d', '20d xDrive', 'diesel', 1995, 13.9, 7270, 7890),
        v('m50', 'M50 xDrive', 'gasoline', 2998, 9.6, 9990, 9990),
      ]),
    ],
  },
  {
    id: 'bmw-x4',
    maker: 'bmw',
    name: 'X4',
    segment: 'midsize',
    body: 'suv',
    resale: 0.95,
    generations: [
      gen('f26', 'X4 (F26)', 2014, 2018, [
        v('20d', 'xDrive20d', 'diesel', 1995, 14.0, 7020, 7350),
        v('30d', 'xDrive30d', 'diesel', 2993, 12.2, 8690, 8690),
      ]),
      gen('g02', 'X4 (G02)', 2018, 2025, [
        v('20i', 'xDrive20i', 'gasoline', 1998, 10.6, 6490, 7210),
        v('20d', 'xDrive20d', 'diesel', 1995, 12.7, 6860, 7580, [2018, 2023]),
        v('m40i', 'M40i', 'gasoline', 2998, 9.3, 8900, 9530),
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
      gen('e70', 'X5 (E70)', 2007, 2013, [
        v('30d', 'xDrive30d', 'diesel', 2993, 10.8, 8990, 9770),
        v('35i', '3.0si · xDrive35i', 'gasoline', 2979, 7.8, 8890, 10390),
      ]),
      gen('f15', 'X5 (F15)', 2013, 2018, [
        v('30d', 'xDrive30d', 'diesel', 2993, 12.3, 9330, 10500),
        v('40d', 'xDrive40d', 'diesel', 2993, 11.8, 11580, 11850),
      ]),
      gen('g05', 'X5 (G05)', 2019, null, [
        v('30d', 'xDrive30d', 'diesel', 2993, 10.8, 10160, 12000),
        v('40i', 'xDrive40i', 'gasoline', 2998, 9.0, 10550, 12500),
        v('m60i', 'M50i · M60i', 'gasoline', 4395, 6.9, 13890, 15300),
      ], 0.8),
    ],
  },
  {
    id: 'bmw-x6',
    maker: 'bmw',
    name: 'X6',
    segment: 'large',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('e71', 'X6 (E71)', 2008, 2014, [
        v('30d', 'xDrive30d', 'diesel', 2993, 11.0, 9150, 9950),
        v('35i', 'xDrive35i', 'gasoline', 2979, 7.7, 9570, 10470),
      ]),
      gen('f16', 'X6 (F16)', 2014, 2019, [
        v('30d', 'xDrive30d', 'diesel', 2993, 12.3, 9990, 11340),
        v('40d', 'xDrive40d', 'diesel', 2993, 11.8, 11690, 12140),
        v('m50d', 'M50d', 'diesel', 2993, 11.0, 14300, 14600),
      ]),
      gen('g06', 'X6 (G06)', 2020, null, [
        v('30d', 'xDrive30d', 'diesel', 2993, 10.2, 10550, 11570, [2020, 2022]),
        v('40i', 'xDrive40i', 'gasoline', 2998, 9.0, 11190, 12880),
        v('40d', 'xDrive40d', 'diesel', 2993, 10.7, 12410, 13170, [2021, null]),
        v('m60i', 'M50i · M60i', 'gasoline', 4395, 6.9, 15430, 16550),
      ]),
    ],
  },
  {
    id: 'bmw-x7',
    maker: 'bmw',
    name: 'X7',
    segment: 'large',
    body: 'suv',
    resale: 0.9,
    keywords: ['X7 LCI'],
    generations: [
      // 부분변경(LCI)도 같은 세대다. 연식을 고르면 그해에 팔리던 구성과 사진이 나온다
      gen('g07', 'X7 (G07)', 2019, null, [
        v('30d', 'xDrive30d', 'diesel', 2993, 9.5, 12290, 12780, [2019, 2020]),
        v('40d', 'xDrive40d', 'diesel', 2993, 10.3, 13180, 13880, [2021, 2022]),
        v('40i', 'xDrive40i', 'gasoline', 2998, 8.2, 12480, 13190, [2020, 2022]),
        v('m50d', 'M50d', 'diesel', 2993, 9.0, 16240, 16240, [2019, 2020]),
        v('m50i', 'M50i', 'gasoline', 4395, 6.7, 16560, 16960, [2020, 2022]),
        // 2023년식부터 부분변경 모델 (2022년 12월 출시)
        v('40i-lci', 'xDrive40i', 'gasoline', 2998, 7.8, 14580, 15030, [2023, null]),
        v('40d-lci', 'xDrive40d', 'diesel', 2993, 10.2, 14680, 15130, [2023, null]),
        v('m60i', 'M60i xDrive', 'gasoline', 4395, 6.9, 17960, 18210, [2023, null]),
      ]),
    ],
  },
  {
    id: 'bmw-i3',
    maker: 'bmw',
    name: 'i3',
    segment: 'small',
    body: 'hatchback',
    generations: [gen('i01', 'i3 (I01)', 2014, 2021, [v('ev', 'i3 · i3s', 'ev', 0, 5.6, 5650, 6900)])],
  },
  {
    id: 'bmw-i4',
    maker: 'bmw',
    name: 'i4',
    segment: 'midsize',
    body: 'sedan',
    resale: 0.85,
    generations: [
      gen('g26', 'i4 (G26)', 2022, null, [
        v('e40', 'eDrive40', 'ev', 0, 4.6, 6650, 7730),
        v('m50', 'M50', 'ev', 0, 4.1, 8490, 8790),
      ]),
    ],
  },
  {
    id: 'bmw-i5',
    maker: 'bmw',
    name: 'i5',
    segment: 'semiLarge',
    body: 'sedan',
    resale: 0.95,
    generations: [
      gen('g60', 'i5 (G60)', 2023, null, [
        v('e40', 'eDrive40', 'ev', 0, 4.4, 9390, 10170),
        v('m60', 'M60 xDrive', 'ev', 0, 3.8, 13890, 13890),
      ]),
    ],
  },
  {
    id: 'bmw-i7',
    maker: 'bmw',
    name: 'i7',
    segment: 'large',
    body: 'sedan',
    resale: 0.9,
    generations: [
      gen('g70', 'i7 (G70)', 2022, null, [
        v('x60', 'xDrive60', 'ev', 0, 3.7, 21570, 21870),
        v('e50', 'eDrive50', 'ev', 0, 3.9, 17140, 17640, [2023, null]),
      ]),
    ],
  },
  {
    id: 'bmw-ix1',
    maker: 'bmw',
    name: 'iX1',
    segment: 'small',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('u11', 'iX1 (U11)', 2023, null, [
        v('x30', 'xDrive30', 'ev', 0, 4.2, 6600, 6950),
        v('e20', 'eDrive20', 'ev', 0, 4.8, 6160, 6390, [2024, null]),
      ]),
    ],
  },
  {
    id: 'bmw-ix3',
    maker: 'bmw',
    name: 'iX3',
    segment: 'midsize',
    body: 'suv',
    resale: 0.85,
    generations: [
      gen('g08', 'iX3 (G08)', 2021, 2025, [v('ev', 'M 스포츠', 'ev', 0, 4.1, 7590, 8260)]),
      gen('na5', '더 뉴 iX3 (노이어 클라쎄)', 2026, null, [
        v('50', '50 xDrive', 'ev', 0, 4.8, 7990, 9190),
      ]),
    ],
  },
  {
    id: 'bmw-ix',
    maker: 'bmw',
    name: 'iX',
    segment: 'large',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('i20', 'iX (I20)', 2021, null, [
        v('x40', 'xDrive40 · xDrive45', 'ev', 0, 3.7, 12260, 12790),
        v('x50', 'xDrive50 · xDrive60', 'ev', 0, 3.9, 14630, 15640),
        v('m60', 'M60 · M70', 'ev', 0, 3.5, 16440, 17770, [2022, null]),
      ]),
    ],
  },
];

export const MINI: CarModel[] = [
  {
    id: 'mini-cooper',
    maker: 'mini',
    name: '쿠퍼',
    segment: 'small',
    body: 'hatchback',
    resale: 0.85,
    generations: [
      gen('r56', '쿠퍼 (R56)', 2007, 2014, [
        v('cooper', '쿠퍼 (1.6)', 'gasoline', 1598, 13.7, 2590, 3500),
        v('cooper-s', '쿠퍼 S (1.6 터보)', 'gasoline', 1598, 12.1, 3970, 4500),
        v('cooper-d', '쿠퍼 D · SD (2.0 디젤)', 'diesel', 1995, 16.2, 3290, 4160, [2011, 2014]),
      ]),
      gen('f56', '쿠퍼 (F56)', 2014, 2024, [
        v('cooper', '쿠퍼 (1.5 터보)', 'gasoline', 1499, 12.5, 2990, 4060),
        v('cooper-s', '쿠퍼 S (2.0 터보)', 'gasoline', 1998, 12.0, 4240, 4970),
        v('cooper-d', '쿠퍼 D (1.5 디젤)', 'diesel', 1496, 17.1, 3240, 3970, [2014, 2018]),
      ]),
      gen('f66', '뉴 쿠퍼 (F66)', 2024, null, [
        v('cooper-c', '쿠퍼 C (1.5 터보)', 'gasoline', 1499, 12.7, 3810, 4350),
        v('cooper-s', '쿠퍼 S (2.0 터보)', 'gasoline', 1998, 12.7, 4810, 5200),
      ]),
    ],
  },
  {
    id: 'mini-electric',
    maker: 'mini',
    name: '쿠퍼 일렉트릭',
    segment: 'small',
    body: 'hatchback',
    resale: 0.9,
    generations: [
      gen('f56-se', '미니 일렉트릭 (F56)', 2022, 2024, [
        v('ev', '쿠퍼 SE', 'ev', 0, 4.5, 4560, 4990),
      ]),
      gen('j01', '쿠퍼 일렉트릭 (J01)', 2025, null, [v('ev', '쿠퍼 SE', 'ev', 0, 5.0, 5250, 5610)]),
    ],
  },
  {
    id: 'mini-clubman',
    maker: 'mini',
    name: '클럽맨',
    segment: 'small',
    body: 'hatchback',
    resale: 0.9,
    generations: [
      gen('f54', '클럽맨 (F54)', 2015, 2024, [
        v('cooper', '쿠퍼 (1.5 터보)', 'gasoline', 1499, 11.5, 3590, 4190),
        v('cooper-s', '쿠퍼 S (2.0 터보)', 'gasoline', 1998, 11.7, 4670, 4980),
        v('cooper-d', '쿠퍼 D (2.0 디젤)', 'diesel', 1995, 14.7, 3930, 4460, [2016, 2019]),
      ]),
    ],
  },
  {
    id: 'mini-countryman',
    maker: 'mini',
    name: '컨트리맨',
    segment: 'small',
    body: 'suv',
    resale: 0.85,
    generations: [
      gen('r60', '컨트리맨 (R60)', 2011, 2017, [
        v('cooper-d', '쿠퍼 D · SD (2.0 디젤)', 'diesel', 1995, 14.6, 3850, 5260),
        v('cooper', '쿠퍼 · 쿠퍼 S (1.6 가솔린)', 'gasoline', 1598, 12.2, 3550, 4640, [2011, 2014]),
      ]),
      gen('f60', '컨트리맨 (F60)', 2017, 2023, [
        v('cooper-d', '쿠퍼 D · SD (2.0 디젤)', 'diesel', 1995, 14.0, 4340, 5540, [2017, 2020]),
        v('cooper', '쿠퍼 (1.5 터보)', 'gasoline', 1499, 11.6, 3960, 4610, [2019, 2023]),
        v('cooper-s', '쿠퍼 S (2.0 터보)', 'gasoline', 1998, 11.0, 4830, 5340, [2019, 2023]),
      ]),
      gen('u25', '뉴 컨트리맨 (U25)', 2024, null, [
        v('s', 'S ALL4 (2.0 터보)', 'gasoline', 1998, 10.8, 4990, 5700),
        v('ev', '일렉트릭 (E · SE ALL4)', 'ev', 0, 4.6, 5670, 6310),
      ]),
    ],
  },
  {
    id: 'mini-aceman',
    maker: 'mini',
    name: '에이스맨',
    segment: 'small',
    body: 'suv',
    resale: 0.9,
    generations: [gen('j05', '에이스맨 (J05)', 2025, null, [v('ev', 'E · SE', 'ev', 0, 5.0, 4970, 5800)])],
  },
];
