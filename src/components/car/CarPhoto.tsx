import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Image, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { formatPhotoCredit, type CarPhotoInfo } from '@/data/photos';
import { colors, radius, spacing } from '@/theme';

/**
 * thumb: 목록 한 줄에 들어가는 작은 사진
 * card: 카드 안에 들어가는 조금 큰 사진
 * hero: 카드 폭을 다 쓰는 큰 사진
 */
export type CarPhotoSize = 'thumb' | 'card' | 'hero';

interface CarPhotoProps {
  /** 없으면 자동차 아이콘이 들어간 빈 자리를 보여준다 */
  photo: CarPhotoInfo | null;
  /** 차 이름 (예: 'BMW X7 (G07)'). 화면 낭독기가 '○○ 사진'으로 읽는다 */
  name: string;
  size: CarPhotoSize;
  style?: StyleProp<ViewStyle>;
}

const PLACEHOLDER_ICON_SIZE: Record<CarPhotoSize, number> = {
  thumb: 22,
  card: 28,
  hero: 44,
};

/** 차량 사진. 사진이 없는 차는 같은 크기의 빈 자리로 채워서 줄이 흐트러지지 않게 한다 */
export function CarPhoto({ photo, name, size, style }: CarPhotoProps) {
  return (
    <View style={[styles.frame, styles[size], style]}>
      {photo ? (
        <Image
          source={photo.source}
          resizeMode="cover"
          style={styles.image}
          accessibilityLabel={`${name} 사진`}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <Ionicons
          name="car-sport-outline"
          size={PLACEHOLDER_ICON_SIZE[size]}
          color={colors.borderStrong}
          accessibilityElementsHidden
          importantForAccessibility="no"
        />
      )}
    </View>
  );
}

interface CarPhotoCreditProps {
  /** `${modelId}/${generationId}` — 사진 출처 화면에서 이 사진을 맨 위에 보여준다 */
  photoKey: string;
  photo: CarPhotoInfo;
}

/** 큰 사진 아래에 붙이는 저작자·라이선스 표시. 누르면 사진 출처 화면으로 간다 */
export function CarPhotoCredit({ photoKey, photo }: CarPhotoCreditProps) {
  const router = useRouter();
  const text = formatPhotoCredit(photo);
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/photo-credits', params: { key: photoKey } })}
      accessibilityRole="link"
      accessibilityLabel={`${text}. 사진 출처 보기`}
      hitSlop={8}
      style={({ pressed }) => [styles.credit, pressed ? styles.pressed : null]}
      testID="photo-credit">
      <AppText variant="caption" color="textTertiary" numberOfLines={1} style={styles.creditText}>
        {text}
      </AppText>
      <Ionicons name="chevron-forward" size={12} color={colors.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
  },
  // 사진은 대부분 가로 3:2 안팎이라 작은 사진은 3:2, 큰 사진은 위아래를 조금 잘라 16:9 로 보여준다
  thumb: {
    width: 72,
    height: 48,
    borderRadius: radius.sm,
  },
  card: {
    width: 96,
    height: 64,
    borderRadius: radius.sm,
  },
  hero: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radius.md,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  credit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: spacing.xs,
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  creditText: {
    flexShrink: 1,
  },
  pressed: {
    opacity: 0.6,
  },
});
