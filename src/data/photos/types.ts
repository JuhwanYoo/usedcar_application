import type { ImageSourcePropType } from 'react-native';

/**
 * 차량 사진 한 장의 정보.
 *
 * 사진은 위키미디어 공용(Wikimedia Commons)에 올라온 것 가운데 상업적 이용과 수정이 허용되는
 * 라이선스(CC BY, CC BY-SA, CC0, 공개 도메인)만 싣는다. 저작자와 라이선스는 화면에 표시해야 한다.
 */
export interface CarPhotoInfo {
  /** 앱에 함께 들어 있는 이미지 파일 */
  source: ImageSourcePropType;
  /** 가로 ÷ 세로 */
  aspectRatio: number;
  /** 저작자. 공개 도메인·CC0 사진은 비어 있을 수 있다 */
  author: string;
  /** 라이선스 이름 (예: 'CC BY-SA 4.0') */
  license: string;
  /** 라이선스 전문 주소. 공개 도메인이면 비어 있을 수 있다 */
  licenseUrl: string;
  /** 원본 사진이 있는 위키미디어 공용 문서 주소 */
  sourceUrl: string;
  /** 고른 연식과 조금 다른 모습일 때 덧붙이는 설명 (예: '부분변경 전 모습') */
  note?: string;
}

/**
 * 한 세대 안에서 겉모습이 같은 기간에 보여주는 사진.
 * 부분변경으로 앞뒤 모습이 달라진 세대는 변경 전과 후의 사진을 따로 둔다.
 */
export interface PhotoLook {
  /** 세대의 첫 모습은 `${modelId}/${generationId}`, 그 뒤 모습은 끝에 `@시작 연식`이 붙는다 (예: 'bmw-5/g30@2021') */
  key: string;
  /** 이 사진을 보여주기 시작하는 연식. 세대의 첫 모습이면 null */
  fromYear: number | null;
  photo: CarPhotoInfo;
}

/** 사진 출처 목록의 한 줄 */
export interface PhotoCredit {
  /** 사진 키 (PhotoLook 의 key) */
  key: string;
  /** 제조사·세대 이름 (예: 'BMW X7 (G07)') */
  carName: string;
  /** 한 세대에 사진이 여러 장일 때, 이 사진을 보여주는 연식 (예: '2021~2023년식'). 한 장뿐이면 null */
  period: string | null;
  photo: CarPhotoInfo;
}
