import { getGenerationYears, getModel, getVariantsForYear, MAKERS, MODELS, resolveCar } from '@/data/catalog';
import { ENCAR_MAKERS, LISTING_RULES, type EncarQuery, type KcarQuery } from '@/data/listingSites';

import {
  buildEncarAction,
  buildKcarCondition,
  getListingLinks,
  getListingQueries,
  listingDeviceForUserAgent,
  type ListingDevice,
} from '../listings';
import { createDefaultSelection } from '../selection';
import type { FuelType, ResolvedCar } from '../types';

const NOW = new Date(2026, 11, 27);

/** 차종·세대·연식(필요하면 연료까지)을 지정해 고른 차 */
function pick(modelId: string, generationId: string, year: number, fuel?: FuelType): ResolvedCar {
  const model = getModel(modelId);
  if (!model) throw new Error(`카탈로그에 없는 차종: ${modelId}`);
  const generation = model.generations.find((g) => g.id === generationId);
  if (!generation) throw new Error(`${modelId} 에 없는 세대: ${generationId}`);
  const variant = getVariantsForYear(generation, year).find((v) => !fuel || v.fuel === fuel);
  if (!variant) throw new Error(`${modelId} ${generationId} ${year}년식에 없는 구성: ${fuel ?? '아무거나'}`);
  const car = resolveCar({
    ...createDefaultSelection(model, NOW),
    generationId,
    variantId: variant.id,
    year,
  });
  if (!car) throw new Error(`고를 수 없는 차: ${modelId} ${generationId} ${year}`);
  return car;
}

function linkOf(car: ResolvedCar, site: 'encar' | 'kcar', device: ListingDevice): URL {
  const link = getListingLinks(car, device).find((item) => item.site === site);
  if (!link) throw new Error(`${site} 주소가 없다`);
  return new URL(link.url);
}

function encarAction(car: ResolvedCar): string {
  const search = JSON.parse(linkOf(car, 'encar', 'phone').searchParams.get('search') ?? '{}');
  return search.action;
}

function kcarCondition(car: ResolvedCar, device: ListingDevice): Record<string, string> {
  return JSON.parse(linkOf(car, 'kcar', device).searchParams.get('searchCond') ?? '{}');
}

describe('매물 검색 표', () => {
  it('카탈로그의 모든 차종이 표에 있고, 표에는 카탈로그에 없는 차종이 없다', () => {
    const catalogIds = MODELS.map((m) => m.id).sort();
    expect(Object.keys(LISTING_RULES).sort()).toEqual(catalogIds);
  });

  it('모든 제조사의 엔카 표기가 있다', () => {
    for (const maker of MAKERS) {
      expect(ENCAR_MAKERS[maker.id].name.length).toBeGreaterThan(0);
      expect(ENCAR_MAKERS[maker.id].carType).toBe(maker.origin === 'domestic' ? 'Y' : 'N');
    }
  });

  it('조건이 빠짐없이 적혀 있다', () => {
    const checkEncar = (id: string, query: EncarQuery) => {
      expect(query.groups.length).toBeGreaterThan(0);
      for (const group of query.groups) {
        const names = typeof group === 'string' ? [group] : group;
        // [묶음, 세부 모델…] 이면 세부 모델이 하나 이상 있어야 한다
        if (typeof group !== 'string') expect(names.length).toBeGreaterThan(1);
        for (const name of names) expect(`${id}:${name.trim().length > 0}`).toBe(`${id}:true`);
      }
      if (query.maker) expect(ENCAR_MAKERS[query.maker]).toBeDefined();
    };
    const checkKcar = (id: string, query: KcarQuery) => {
      // 검색어는 '제조사 차종' 꼴이다
      expect(`${id}:${/^\S+ \S/.test(query.words)}`).toBe(`${id}:true`);
      for (const code of query.groups ?? []) expect(`${id}:${code}`).toMatch(/:\d{3},\d{3}$/);
      for (const code of query.models ?? []) expect(`${id}:${code}`).toMatch(/:\d{3},\d{3},\d{3}$/);
    };

    for (const [id, rule] of Object.entries(LISTING_RULES)) {
      checkEncar(id, rule.encar);
      checkKcar(id, rule.kcar);
      const generationIds = getModel(id)?.generations.map((g) => g.id) ?? [];
      for (const override of rule.when ?? []) {
        // 조건 없는 덮어쓰기는 기본값을 무의미하게 만든다
        const hasCondition =
          override.generations !== undefined ||
          override.fromYear !== undefined ||
          override.untilYear !== undefined ||
          override.fuels !== undefined;
        expect(`${id}:${hasCondition}`).toBe(`${id}:true`);
        for (const generationId of override.generations ?? []) {
          expect(`${id}:${generationIds.includes(generationId)}`).toBe(`${id}:true`);
        }
        if (override.encar) checkEncar(id, override.encar);
        if (override.kcar) checkKcar(id, override.kcar);
        if (override.kcarWords !== undefined) {
          expect(`${id}:${/^\S+ \S/.test(override.kcarWords)}`).toBe(`${id}:true`);
        }
      }
    }
  });
});

describe('엔카 검색 주소', () => {
  // 아래 검색식들은 2026-12-27 에 엔카 검색 화면이 그대로 받아들이는 것을 확인한 형태다
  it('제조사 · 모델 묶음 · 연식을 싣는다', () => {
    const url = linkOf(pick('grandeur', 'gn7', 2023), 'encar', 'phone');
    expect(url.origin + url.pathname).toBe('https://car.encar.com/list/car');
    expect(url.searchParams.get('page')).toBe('1');
    expect(JSON.parse(url.searchParams.get('search') ?? '')).toEqual({
      type: 'car',
      action:
        '(And.Hidden.N._.(C.CarType.Y._.(C.Manufacturer.현대._.ModelGroup.그랜저.))_.Year.range(202300..202399).)',
      toggle: {},
      layer: '',
      sort: 'MobileModifiedDate',
    });
  });

  it('기기가 달라도 주소가 같다', () => {
    const car = pick('grandeur', 'gn7', 2023);
    expect(linkOf(car, 'encar', 'desktop').href).toBe(linkOf(car, 'encar', 'phone').href);
  });

  it('수입차는 수입 구분과 엔카가 쓰는 제조사 이름으로 찾는다', () => {
    expect(encarAction(pick('toyota-camry', 'xv70', 2021))).toBe(
      '(And.Hidden.N._.(C.CarType.N._.(C.Manufacturer.도요타._.ModelGroup.캠리.))_.Year.range(202100..202199).)',
    );
  });

  it('이름에 든 마침표와 닫는 괄호 앞에 밑줄을 붙인다', () => {
    expect(encarAction(pick('vw-id4', 'e2', 2023))).toContain('ModelGroup.ID_.4.');
    expect(encarAction(pick('spark', 'm400', 2019))).toContain('Manufacturer.쉐보레(GM대우_)._.ModelGroup.스파크.');
    expect(encarAction(pick('bmw-3gt', 'f34', 2018))).toContain(
      '(C.ModelGroup.그란투리스모 (GT_)._.Model.3시리즈 GT (F34_).)',
    );
  });

  it('묶음의 일부만 해당하면 세부 모델로 좁힌다', () => {
    expect(encarAction(pick('jeep-grand-cherokee', 'wl', 2022))).toBe(
      '(And.Hidden.N._.(C.CarType.N._.(C.Manufacturer.지프._.(C.ModelGroup.체로키._.(Or.Model.그랜드 체로키._.Model.그랜드 체로키(WL_).))))_.Year.range(202200..202299).)',
    );
  });

  it('이름이 바뀐 차는 두 이름의 묶음을 함께 찾는다', () => {
    expect(encarAction(pick('xm3', 'lj', 2024))).toBe(
      '(And.Hidden.N._.(C.CarType.Y._.(C.Manufacturer.르노코리아(삼성_)._.(Or.ModelGroup.XM3._.ModelGroup.아르카나.)))_.Year.range(202400..202499).)',
    );
  });

  it('여러 묶음에 걸친 세부 모델도 함께 찾는다', () => {
    expect(encarAction(pick('rexton-sports', 'q250', 2025))).toBe(
      '(And.Hidden.N._.(C.CarType.Y._.(C.Manufacturer.KG모빌리티(쌍용_)._.(Or.(C.ModelGroup.렉스턴._.(Or.Model.렉스턴 스포츠._.Model.렉스턴 스포츠 칸._.Model.더 뉴 렉스턴 스포츠._.Model.더 뉴 렉스턴 스포츠 칸.))_.(C.ModelGroup.무쏘._.(Or.Model.무쏘 스포츠 (Q260_)._.Model.무쏘 스포츠 칸 (Q261_).)))))_.Year.range(202500..202599).)',
    );
  });

  it('엔진차와 한 묶음인 전기차는 전기차만 찾는다', () => {
    expect(encarAction(pick('kona-electric', 'os-ev', 2020))).toBe(
      '(And.Hidden.N._.(C.CarType.Y._.(C.Manufacturer.현대._.ModelGroup.코나.))_.FuelType.전기._.Year.range(202000..202099).)',
    );
    // 엔진차 쪽은 묶음 전체를 본다
    expect(encarAction(pick('kona', 'os', 2020))).not.toContain('FuelType');
  });

  it('엔진차와 한 차종인 전기차를 고르면 전기차만 찾고, 전기차뿐인 차종에는 조건을 붙이지 않는다', () => {
    expect(encarAction(pick('g80', 'rg3', 2023, 'ev'))).toBe(
      '(And.Hidden.N._.(C.CarType.Y._.(C.Manufacturer.제네시스._.ModelGroup.G80.))_.FuelType.전기._.Year.range(202300..202399).)',
    );
    expect(encarAction(pick('g80', 'rg3', 2023, 'gasoline'))).not.toContain('FuelType');
    expect(encarAction(pick('peugeot-208', 'p21', 2022, 'ev'))).toContain('_.FuelType.전기._.');
    expect(encarAction(pick('ioniq5', 'ne', 2023))).not.toContain('FuelType');
    expect(encarAction(pick('tesla-3', 'm3', 2022))).not.toContain('FuelType');
  });

  it('제네시스 BH·DH 는 현대 아래의 제네시스에서, G80 은 제네시스 브랜드에서 찾는다', () => {
    expect(encarAction(pick('g80', 'bh', 2012))).toContain(
      '(C.CarType.Y._.(C.Manufacturer.현대._.(C.ModelGroup.제네시스._.Model.제네시스.)))',
    );
    expect(encarAction(pick('g80', 'dh', 2015))).toContain(
      '(C.Manufacturer.현대._.(C.ModelGroup.제네시스._.Model.제네시스 DH.))',
    );
    expect(encarAction(pick('g80', 'rg3', 2022))).toContain('(C.Manufacturer.제네시스._.ModelGroup.G80.)');
    expect(encarAction(pick('g90', 'hi', 2017))).toContain('(C.Manufacturer.제네시스._.ModelGroup.EQ900.)');
  });

  it('검색식 조립: 조건 하나짜리는 Or 로 감싸지 않는다', () => {
    expect(buildEncarAction({ groups: [['마칸', '마칸 EV']] }, 'porsche', 2025)).toBe(
      '(And.Hidden.N._.(C.CarType.N._.(C.Manufacturer.포르쉐._.(C.ModelGroup.마칸._.Model.마칸 EV.)))_.Year.range(202500..202599).)',
    );
    expect(buildEncarAction({ groups: [['XC40', 'XC40 리차지'], 'EX40'] }, 'volvo', 2024)).toBe(
      '(And.Hidden.N._.(C.CarType.N._.(C.Manufacturer.볼보._.(Or.(C.ModelGroup.XC40._.Model.XC40 리차지.)_.ModelGroup.EX40.)))_.Year.range(202400..202499).)',
    );
  });
});

describe('케이카 검색 주소', () => {
  // PC 화면은 검색어와 연도만, 휴대폰 화면은 연월과 코드를 받는다 (2026-12-27 확인)
  it('PC 화면에는 검색어와 연도를 싣는다', () => {
    const url = linkOf(pick('grandeur', 'gn7', 2023), 'kcar', 'desktop');
    expect(url.origin + url.pathname).toBe('https://www.kcar.com/bc/search');
    expect(JSON.parse(url.searchParams.get('searchCond') ?? '')).toEqual({
      wr_txt_idx: '현대 그랜저',
      wr_gt_mfg_dt: '2023',
      wr_lt_mfg_dt: '2023',
    });
  });

  it('휴대폰 화면에는 연월과 묶음 코드를 싣는다', () => {
    const url = linkOf(pick('grandeur', 'gn7', 2023), 'kcar', 'phone');
    expect(url.origin + url.pathname).toBe('https://m.kcar.com/bc/search/CarList');
    expect(JSON.parse(url.searchParams.get('searchCond') ?? '')).toEqual({
      wr_gt_mfg_dt: '202301',
      wr_lt_mfg_dt: '202312',
      wr_in_multi_mnuftr_modelGrp: '001,004',
    });
  });

  it('묶음의 일부만 해당하면 휴대폰 화면에서는 세부 모델 코드로 좁힌다', () => {
    // 케이카는 아이오닉 5·6·9 를 '아이오닉' 한 묶음에 둔다
    expect(kcarCondition(pick('ioniq5', 'ne', 2023), 'phone')).toEqual({
      wr_gt_mfg_dt: '202301',
      wr_lt_mfg_dt: '202312',
      wr_in_multi_mnuftr_modelGrp_model: '001,053,186|001,053,216|001,053,210',
    });
    expect(kcarCondition(pick('ioniq5', 'ne', 2023), 'desktop').wr_txt_idx).toBe('현대 아이오닉 5');
  });

  it('이름이 바뀐 차는 휴대폰 화면에서 두 묶음을 함께, PC 화면에서는 그 연식의 이름으로 찾는다', () => {
    expect(kcarCondition(pick('xm3', 'lj', 2023), 'phone').wr_in_multi_mnuftr_modelGrp).toBe(
      '005,015|005,018',
    );
    expect(kcarCondition(pick('xm3', 'lj', 2023), 'desktop').wr_txt_idx).toBe('르노코리아 XM3');
    expect(kcarCondition(pick('xm3', 'lj', 2024), 'desktop').wr_txt_idx).toBe('르노코리아 아르카나');
  });

  it('묶음 전체와 세부 모델을 함께 실을 수 있다', () => {
    const condition = kcarCondition(pick('volvo-xc40-ev', 'cma-ev', 2024), 'phone');
    expect(condition.wr_in_multi_mnuftr_modelGrp).toBe('017,026');
    expect(condition.wr_in_multi_mnuftr_modelGrp_model).toBe('017,023,031');
  });

  it('세대에 따라 다른 브랜드·이름으로 찾는다', () => {
    expect(kcarCondition(pick('g80', 'bh', 2012), 'phone').wr_in_multi_mnuftr_modelGrp_model).toBe(
      '001,025,088',
    );
    expect(kcarCondition(pick('g80', 'bh', 2012), 'desktop').wr_txt_idx).toBe('현대 제네시스');
    expect(kcarCondition(pick('g80', 'rg3', 2022), 'phone').wr_in_multi_mnuftr_modelGrp).toBe('007,002');
    expect(kcarCondition(pick('benz-gls', 'x166', 2014), 'desktop').wr_txt_idx).toBe('벤츠 GL-클래스');
    expect(kcarCondition(pick('benz-gls', 'x166', 2017), 'desktop').wr_txt_idx).toBe('벤츠 GLS');
    expect(kcarCondition(pick('benz-gls', 'x166', 2017), 'phone').wr_in_multi_mnuftr_modelGrp).toBe(
      '013,022|013,037',
    );
    expect(kcarCondition(pick('benz-gls', 'x167', 2021), 'phone').wr_in_multi_mnuftr_modelGrp).toBe('013,037');
  });

  it('전기차 이름이 따로 있는 차종은 전기차를 골랐을 때 그 이름으로 찾는다', () => {
    // 케이카는 전기차 GV70 을 eGV70 이라고 적어서 검색어 GV70 에는 잡히지 않는다
    expect(kcarCondition(pick('gv70', 'jk1', 2023, 'ev'), 'desktop').wr_txt_idx).toBe('제네시스 eGV70');
    expect(kcarCondition(pick('gv70', 'jk1', 2023, 'ev'), 'phone')).toEqual({
      wr_gt_mfg_dt: '202301',
      wr_lt_mfg_dt: '202312',
      wr_in_multi_mnuftr_modelGrp_model: '007,006,013',
    });
    expect(kcarCondition(pick('gv70', 'jk1', 2023, 'gasoline'), 'desktop').wr_txt_idx).toBe('제네시스 GV70');
    expect(kcarCondition(pick('gv70', 'jk1', 2023, 'gasoline'), 'phone').wr_in_multi_mnuftr_modelGrp).toBe(
      '007,006',
    );
    expect(kcarCondition(pick('g80', 'rg3', 2023, 'ev'), 'desktop').wr_txt_idx).toBe(
      '제네시스 G80 일렉트리파이드',
    );
    expect(kcarCondition(pick('ioniq', 'ae', 2019, 'ev'), 'phone').wr_in_multi_mnuftr_modelGrp_model).toBe(
      '001,053,139|001,053,172',
    );
    expect(kcarCondition(pick('ioniq', 'ae', 2019, 'hybrid'), 'desktop').wr_txt_idx).toBe('현대 아이오닉 하이브리드');
  });

  it('세대마다 이름이 다른 차종은 뒤에 적힌 조건이 앞의 조건을 덮어쓴다', () => {
    // 렉스턴: 검색어 '렉스턴' 은 렉스턴 스포츠까지 잡아서 세대 이름으로 찾는다
    expect(kcarCondition(pick('rexton', 'y400', 2019), 'desktop').wr_txt_idx).toBe('KGM G4 렉스턴');
    expect(kcarCondition(pick('rexton', 'y450', 2021), 'desktop').wr_txt_idx).toBe('KGM 올 뉴 렉스턴');
    expect(kcarCondition(pick('rexton', 'y450', 2024), 'desktop').wr_txt_idx).toBe('KGM 렉스턴 뉴 아레나');
    // 검색어만 바뀌고 휴대폰 화면의 코드 조건은 그대로다
    expect(kcarCondition(pick('rexton', 'y450', 2024), 'phone').wr_in_multi_mnuftr_modelGrp_model).toBe(
      '004,003,103|004,003,111|004,003,117|004,003,122',
    );
  });

  it('코드를 모르는 차는 휴대폰 화면에서도 검색어로 찾는다', () => {
    expect(buildKcarCondition({ words: '미니 에이스맨' }, 2025, 'phone')).toEqual({
      wr_gt_mfg_dt: '202501',
      wr_lt_mfg_dt: '202512',
      wr_txt_idx: '미니 에이스맨',
    });
  });
});

describe('모든 차종 · 세대 · 연식', () => {
  it('두 서비스의 주소가 만들어지고 고른 연식이 실린다', () => {
    let count = 0;
    for (const model of MODELS) {
      for (const generation of model.generations) {
        for (const year of getGenerationYears(generation)) {
          const fuels = [...new Set(getVariantsForYear(generation, year).map((v) => v.fuel))];
          for (const fuel of fuels) {
            const car = pick(model.id, generation.id, year, fuel);
            const label = `${model.id}/${generation.id}/${year}/${fuel}`;
            expect(`${label}:${getListingQueries(car) !== null}`).toBe(`${label}:true`);

            const action = encarAction(car);
            expect(`${label}:${action.startsWith('(And.Hidden.N._.(C.CarType.')}`).toBe(`${label}:true`);
            expect(`${label}:${action.endsWith(`_.Year.range(${year}00..${year}99).)`)}`).toBe(`${label}:true`);
            // 전기차 조건은 전기차를 골랐을 때만 붙는다
            if (fuel !== 'ev') expect(`${label}:${action.includes('FuelType')}`).toBe(`${label}:false`);

            const desktop = kcarCondition(car, 'desktop');
            expect(`${label}:${desktop.wr_gt_mfg_dt}-${desktop.wr_lt_mfg_dt}`).toBe(`${label}:${year}-${year}`);
            expect(`${label}:${desktop.wr_txt_idx.length > 0}`).toBe(`${label}:true`);

            const phone = kcarCondition(car, 'phone');
            expect(`${label}:${phone.wr_gt_mfg_dt}-${phone.wr_lt_mfg_dt}`).toBe(`${label}:${year}01-${year}12`);
            const narrowed =
              phone.wr_in_multi_mnuftr_modelGrp ?? phone.wr_in_multi_mnuftr_modelGrp_model ?? phone.wr_txt_idx;
            expect(`${label}:${typeof narrowed}`).toBe(`${label}:string`);
            count += 1;
          }
        }
      }
    }
    expect(count).toBeGreaterThan(2000);
  });
});

describe('기기 구분', () => {
  it('휴대폰·태블릿 브라우저는 phone, 그 밖은 desktop', () => {
    expect(
      listingDeviceForUserAgent(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
      ),
    ).toBe('phone');
    expect(
      listingDeviceForUserAgent(
        'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
      ),
    ).toBe('phone');
    expect(
      listingDeviceForUserAgent(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      ),
    ).toBe('desktop');
    expect(listingDeviceForUserAgent(undefined)).toBe('desktop');
  });
});
