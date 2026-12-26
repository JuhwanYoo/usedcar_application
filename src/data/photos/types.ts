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
  /** 고른 세대와 조금 다른 모습일 때 덧붙이는 설명 (예: '부분변경 전 모습') */
  note?: string;
}

/** 사진 출처 목록의 한 줄 */
export interface PhotoCredit {
  /** `${modelId}/${generationId}` */
  key: string;
  /** 제조사·세대 이름 (예: 'BMW X7 (G07)') */
  carName: string;
  photo: CarPhotoInfo;
}
