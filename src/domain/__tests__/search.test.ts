import { MODELS } from '@/data/catalog';
import { normalizeSearchText, searchModels } from '@/data/catalog/search';

function ids(query: string): string[] {
  return searchModels(query).map((model) => model.id);
}

describe('차종 검색', () => {
  it('공백·기호·대소문자를 무시한다', () => {
    expect(normalizeSearchText(' CR-V ')).toBe('crv');
    expect(normalizeSearchText('ID.4')).toBe('id4');
    expect(normalizeSearchText('911 (991 · 991.2)')).toBe('9119919912');
    expect(normalizeSearchText('렉스턴 스포츠 · 칸')).toBe('렉스턴스포츠칸');
  });

  it('빈 검색어는 결과가 없다', () => {
    expect(searchModels('')).toEqual([]);
    expect(searchModels('   ')).toEqual([]);
  });

  it('BMW X7 을 여러 방식으로 찾는다', () => {
    expect(ids('x7')[0]).toBe('bmw-x7');
    expect(ids('X7')[0]).toBe('bmw-x7');
    expect(ids('bmw x7')).toEqual(['bmw-x7']);
    expect(ids('bmwx7')).toEqual(['bmw-x7']);
    expect(ids('비엠더블유 x7')).toEqual(['bmw-x7']);
    expect(ids('x7 비엠')).toEqual(['bmw-x7']);
  });

  it('한 세대로 합친 부분변경 모델도 그 이름으로 찾는다', () => {
    expect(ids('x7 lci')).toEqual(['bmw-x7']);
    expect(ids('g07 lci')).toEqual(['bmw-x7']);
    expect(ids('더 뉴 랭글러')).toEqual(['jeep-wrangler']);
    expect(ids('991.2')).toEqual(['porsche-911']);
    // 부분변경 뒤에만 있던 구성으로도 찾는다
    expect(ids('x7 m60i')).toEqual(['bmw-x7']);
  });

  it('제조사의 다른 이름으로 찾는다', () => {
    expect(ids('메르세데스 e클래스')).toEqual(['benz-e']);
    expect(ids('쌍용 티볼리')).toEqual(['tivoli']);
    expect(ids('르노삼성 sm6')).toEqual(['sm6']);
    expect(ids('도요타 캠리')).toEqual(['toyota-camry']);
    expect(ids('비야디')).toEqual(expect.arrayContaining(['byd-atto3', 'byd-seal']));
  });

  it('차종의 다른 이름·옛 이름으로 찾는다', () => {
    expect(ids('지바겐')).toEqual(['benz-g']);
    expect(ids('무쏘 칸')).toContain('rexton-sports');
    expect(ids('박스터')).toEqual(['porsche-718']);
    expect(ids('코란도 이모션')).toContain('korando-ev');
  });

  it('기호가 들어간 이름은 기호 없이도 찾는다', () => {
    expect(ids('crv')).toEqual(['honda-crv']);
    expect(ids('id4')).toEqual(['vw-id4']);
    expect(ids('etron')).toEqual(expect.arrayContaining(['audi-q4', 'audi-etron']));
    expect(ids('gv 80')).toEqual(['gv80']);
  });

  it('세대·엔진 이름으로도 찾되, 이름이 맞는 차종을 먼저 보여준다', () => {
    expect(ids('320d')).toContain('bmw-3');
    expect(ids('cn7')).toEqual(['avante']);
    expect(ids('e300')).toContain('benz-e');
    // 'x5' 는 싼타페 세대 이름(MX5)에도 들어 있지만 BMW X5 가 먼저다
    const x5 = ids('x5');
    expect(x5[0]).toBe('bmw-x5');
    expect(x5).toContain('santafe');
  });

  it('연식을 함께 쓰면 그 연식이 있는 차종만 남긴다', () => {
    expect(ids('아반떼 2020')).toEqual(['avante']);
    expect(ids('2020년식 아반떼')).toEqual(['avante']);
    // X7 은 2019년에 나왔다
    expect(ids('x7 2018')).not.toContain('bmw-x7');
    expect(ids('x7 2019')[0]).toBe('bmw-x7');
    expect(ids('bmw x7 2018년식')).toEqual([]);
    // 단종된 차는 단종 뒤 연식으로 찾으면 나오지 않는다
    expect(ids('sm5 2015')).toEqual(['sm5']);
    expect(ids('sm5 2022')).toEqual([]);
  });

  it('이름이 똑같은 차종을 이름 일부만 겹치는 차종보다 먼저 보여준다', () => {
    // 'x7' 은 인피니티 QX70 에도 들어 있다
    expect(ids('x7')).toEqual(['bmw-x7', 'infiniti-qx70']);
    expect(ids('k5')[0]).toBe('k5');
    expect(ids('모닝')[0]).toBe('morning');
  });

  it('숫자가 곧 이름인 차는 연식으로 오해하지 않는다', () => {
    expect(ids('2008')[0]).toBe('peugeot-2008');
    expect(ids('푸조 2008')).toEqual(['peugeot-2008']);
    // 연식이라고 분명히 쓰면 연식으로만 본다
    expect(ids('푸조 2008년식')).toEqual([]);
  });

  it('없는 차는 결과가 없다', () => {
    expect(ids('없는차이름')).toEqual([]);
  });

  it('모든 차종을 자기 이름으로 찾을 수 있다', () => {
    for (const model of MODELS) {
      expect(ids(model.name)).toContain(model.id);
    }
  });
});
