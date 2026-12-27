import type { CarModel } from '@/domain/types';

import { gen, v } from './helpers';

export const AUDI: CarModel[] = [
  {
    id: 'audi-a3',
    maker: 'audi',
    name: 'A3',
    segment: 'compact',
    body: 'sedan',
    resale: 1.05,
    generations: [
      gen('8v', 'A3 (8V)', 2014, 2020, [
        v('tdi', '35 TDI (2.0 디젤)', 'diesel', 1968, 16.7, 3750, 4290, [2014, 2017]),
        v('tfsi', '40 TFSI (2.0 가솔린)', 'gasoline', 1984, 11.7, 3895, 4350, [2018, 2020]),
      ]),
      gen('8y', 'A3 (8Y)', 2022, null, [
        v('tfsi', '40 TFSI (2.0 가솔린)', 'gasoline', 1984, 13.0, 3985, 4490),
      ]),
    ],
  },
  {
    id: 'audi-a4',
    maker: 'audi',
    name: 'A4',
    segment: 'midsize',
    body: 'sedan',
    resale: 1.05,
    generations: [
      gen('b8', 'A4 (B8)', 2008, 2015, [
        v('tfsi', '2.0 TFSI (가솔린)', 'gasoline', 1984, 10.0, 4650, 5690),
        v('tdi', '2.0 TDI (디젤)', 'diesel', 1968, 16.4, 4430, 4950, [2011, 2015]),
      ]),
      gen('b9', 'A4 (B9)', 2016, 2025, [
        v('tfsi', '40 TFSI (2.0 가솔린)', 'gasoline', 1984, 12.4, 4750, 5800),
        v('tdi', '35 · 40 TDI (2.0 디젤)', 'diesel', 1968, 15.5, 4950, 5900),
      ]),
    ],
  },
  {
    id: 'audi-a5',
    maker: 'audi',
    name: 'A5',
    segment: 'midsize',
    body: 'sedan',
    generations: [
      gen('8t', 'A5 (8T)', 2010, 2016, [
        v('tfsi', '2.0 TFSI 콰트로 (가솔린)', 'gasoline', 1984, 10.5, 5840, 6290),
        v('tdi', '2.0 TDI 콰트로 (디젤)', 'diesel', 1968, 15.0, 5650, 6290, [2012, 2016]),
      ]),
      gen('f5', 'A5 (F5)', 2019, 2025, [
        v('tfsi', '45 TFSI 콰트로 (2.0 가솔린)', 'gasoline', 1984, 10.6, 5990, 6770),
        v('tdi', '40 TDI 콰트로 (2.0 디젤)', 'diesel', 1968, 14.3, 5900, 6460, [2020, 2025]),
      ]),
      gen('b10', '더 뉴 A5 (B10)', 2025, null, [
        v('tfsi', '40 · 45 TFSI 콰트로 (2.0 가솔린)', 'gasoline', 1984, 11.5, 5789, 7100),
        v('tdi', '40 TDI 콰트로 (2.0 디젤)', 'diesel', 1968, 14.5, 6180, 6900),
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
        v('tdi30', '45 · 50 TDI 콰트로 (3.0 디젤)', 'diesel', 2967, 13.1, 7150, 8260),
      ]),
      gen('c8', 'A6 (C8)', 2019, 2026, [
        v('tfsi', '45 TFSI (2.0 가솔린)', 'gasoline', 1984, 11.4, 6679, 7500),
        v('tdi', '40 TDI (2.0 디젤)', 'diesel', 1968, 15.8, 6532, 7400),
        v('tdi30', '45 · 50 TDI 콰트로 (3.0 디젤)', 'diesel', 2967, 12.5, 7820, 8790),
      ]),
      gen('c9', '더 뉴 A6 (C9)', 2026, null, [
        v('tfsi40', '40 TFSI (2.0 가솔린)', 'gasoline', 1984, 12.0, 6519, 7206),
        v('tfsi45', '45 TFSI 콰트로 (2.0 가솔린)', 'gasoline', 1984, 11.0, 8541, 8541),
        v('tdi', '40 TDI 콰트로 (2.0 디젤)', 'diesel', 1968, 14.5, 8178, 8178),
        v('tfsi55', '55 TFSI 콰트로 (3.0 가솔린)', 'gasoline', 2995, 9.5, 9718, 9718),
      ]),
    ],
  },
  {
    id: 'audi-a7',
    maker: 'audi',
    name: 'A7',
    segment: 'semiLarge',
    body: 'sedan',
    generations: [
      gen('4g', 'A7 (4G)', 2011, 2018, [
        v('tdi', '3.0 TDI 콰트로 (디젤)', 'diesel', 2967, 12.7, 8560, 9640),
        v('tfsi', '3.0 TFSI 콰트로 (가솔린)', 'gasoline', 2995, 9.4, 8510, 10530),
      ]),
      gen('4k', 'A7 (4K)', 2019, null, [
        v('tfsi', '55 TFSI 콰트로 (3.0 가솔린)', 'gasoline', 2995, 9.5, 9550, 10400),
        v('tdi', '45 · 50 TDI 콰트로 (3.0 디젤)', 'diesel', 2967, 12.3, 8550, 9900, [2020, null]),
      ]),
    ],
  },
  {
    id: 'audi-a8',
    maker: 'audi',
    name: 'A8',
    segment: 'large',
    body: 'sedan',
    resale: 1.1,
    generations: [
      gen('d4', 'A8 (D4)', 2010, 2017, [
        v('tdi', '3.0 TDI 콰트로 (디젤)', 'diesel', 2967, 12.2, 11600, 13800),
        v('tfsi', '3.0 TFSI 콰트로 (가솔린)', 'gasoline', 2995, 8.9, 11400, 12900),
      ]),
      gen('d5', 'A8 (D5)', 2019, null, [
        v('tfsi', 'L 55 TFSI 콰트로 (3.0 가솔린)', 'gasoline', 2995, 8.8, 15000, 16500),
        v('tdi', '50 TDI 콰트로 (3.0 디젤)', 'diesel', 2967, 11.8, 13400, 14800, [2020, null]),
      ]),
    ],
  },
  {
    id: 'audi-q2',
    maker: 'audi',
    name: 'Q2',
    segment: 'small',
    body: 'suv',
    resale: 1.1,
    generations: [
      gen('ga', 'Q2 (GA)', 2020, 2024, [v('tdi', '35 TDI (2.0 디젤)', 'diesel', 1968, 15.1, 3850, 4240)]),
    ],
  },
  {
    id: 'audi-q3',
    maker: 'audi',
    name: 'Q3',
    segment: 'small',
    body: 'suv',
    resale: 1.05,
    generations: [
      gen('8u', 'Q3 (8U)', 2012, 2018, [
        v('tdi', '2.0 TDI · 35 TDI (디젤)', 'diesel', 1968, 14.1, 4890, 5470),
      ]),
      gen('f3', 'Q3 (F3)', 2020, null, [
        v('tdi', '35 TDI (2.0 디젤)', 'diesel', 1968, 14.8, 4552, 5090),
        v('tfsi', '40 TFSI 콰트로 (2.0 가솔린)', 'gasoline', 1984, 10.8, 5100, 5600, [2022, null]),
      ]),
    ],
  },
  {
    id: 'audi-q4',
    maker: 'audi',
    name: 'Q4 e-tron',
    segment: 'compact',
    body: 'suv',
    resale: 0.85,
    generations: [
      gen('fz', 'Q4 e-tron', 2022, null, [v('ev', '40 · 45 e-tron', 'ev', 0, 4.5, 5970, 7070)]),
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
      gen('8r', 'Q5 (8R)', 2009, 2016, [
        v('tdi', '2.0 TDI 콰트로 (디젤)', 'diesel', 1968, 13.2, 5870, 6650),
        v('tdi30', '3.0 TDI 콰트로 (디젤)', 'diesel', 2967, 11.5, 7010, 7500),
      ]),
      gen('fy', 'Q5 (FY)', 2019, 2025, [
        v('tdi', '40 TDI 콰트로', 'diesel', 1968, 13.0, 6200, 7100),
        v('tfsi', '45 TFSI 콰트로', 'gasoline', 1984, 10.3, 6300, 7300),
      ], 1.2),
      gen('gu', '더 뉴 Q5 (3세대)', 2025, null, [
        v('tdi', '40 TDI 콰트로', 'diesel', 1968, 13.2, 6968, 7950),
      ]),
    ],
  },
  {
    id: 'audi-q6',
    maker: 'audi',
    name: 'Q6 e-tron',
    segment: 'midsize',
    body: 'suv',
    resale: 0.9,
    generations: [
      gen('gf', 'Q6 e-tron', 2025, null, [v('ev', '퍼포먼스 · 콰트로', 'ev', 0, 4.3, 8290, 10690)]),
    ],
  },
  {
    id: 'audi-q7',
    maker: 'audi',
    name: 'Q7',
    segment: 'large',
    body: 'suv',
    generations: [
      gen('4l', 'Q7 (4L)', 2006, 2015, [
        v('tdi', '3.0 TDI 콰트로 (디젤)', 'diesel', 2967, 10.5, 8460, 9960),
      ]),
      gen('4m', 'Q7 (4M)', 2016, null, [
        v('tdi', '35 · 45 · 50 TDI 콰트로 (3.0 디젤)', 'diesel', 2967, 11.4, 8580, 11230),
        v('tfsi', '55 TFSI 콰트로 (3.0 가솔린)', 'gasoline', 2995, 8.3, 9580, 10650, [2020, null]),
      ]),
    ],
  },
  {
    id: 'audi-q8',
    maker: 'audi',
    name: 'Q8',
    segment: 'large',
    body: 'suv',
    resale: 0.95,
    generations: [
      gen('4m8', 'Q8 (4M)', 2020, null, [
        v('tdi', '45 · 50 TDI 콰트로 (3.0 디젤)', 'diesel', 2967, 10.7, 10250, 12430),
        v('tfsi', '55 TFSI 콰트로 (3.0 가솔린)', 'gasoline', 2995, 8.2, 12060, 13560),
      ]),
    ],
  },
  {
    id: 'audi-etron',
    maker: 'audi',
    name: 'e-tron · Q8 e-tron',
    segment: 'large',
    body: 'suv',
    resale: 0.8,
    generations: [
      gen('ge', 'e-tron', 2020, 2023, [
        v('50', '50 콰트로', 'ev', 0, 2.9, 9805, 10198),
        v('55', '55 콰트로', 'ev', 0, 3.0, 11492, 12192),
      ], 0.9),
      gen('ge-fl', 'Q8 e-tron', 2024, null, [
        v('50', '50 e-tron 콰트로', 'ev', 0, 3.0, 10860, 11460),
        v('55', '55 e-tron 콰트로', 'ev', 0, 3.0, 12060, 13160),
      ]),
    ],
  },
];
