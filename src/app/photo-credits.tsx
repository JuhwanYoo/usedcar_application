import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams } from 'expo-router';
import { FlatList, Linking, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CarPhoto } from '@/components/car/CarPhoto';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { findPhotoCredit, listPhotoCredits, listPhotoLicenses, type PhotoCredit } from '@/data/photos';
import { colors, CONTENT_MAX_WIDTH, radius, spacing } from '@/theme';

const CREDITS = listPhotoCredits();
const LICENSES = listPhotoLicenses();

function openUrl(url: string) {
  Linking.openURL(url).catch(() => {});
}

/** 차 이름 뒤에 사진을 보여주는 연식을 붙인다 (예: 'BMW 5시리즈 (G30) · 2021~2023년식') */
function creditTitle(credit: PhotoCredit): string {
  return credit.period ? `${credit.carName} · ${credit.period}` : credit.carName;
}

/** 사진 출처: 실린 차량 사진의 저작자·라이선스·원본 주소 */
export default function PhotoCreditsScreen() {
  const insets = useSafeAreaInsets();
  const { key } = useLocalSearchParams<{ key?: string }>();
  const focused = typeof key === 'string' ? findPhotoCredit(key) : null;

  const header = (
    <View style={styles.header}>
      <Card>
        <AppText variant="body" color="textSecondary">
          차량 사진은 위키미디어 공용(Wikimedia Commons)에 공개된 사진이에요. 크기를 줄이고 번호판과 배경에 찍힌
          사람을 흐리게 한 것 말고는 그대로 실었어요. 사진의 저작권은 각 저작자에게 있고, 사진마다 아래에 적힌
          라이선스를 따라요.
        </AppText>
        <AppText variant="body" color="textSecondary" style={styles.paragraph}>
          사진은 세대마다 싣고, 부분변경으로 겉모습이 달라진 차는 변경 전과 후를 따로 실었어요. 실제 매물과
          색상·트림이 다를 수 있고, 해외에서 판매된 모델의 사진일 수도 있어요. 사진이 바뀌는 연식은 부분변경
          모델이 국내에 나온 때를 기준으로 정했어요. 그해에는 변경 전과 후가 함께 팔려서, 그해 연식의 차는
          사진과 모습이 다를 수 있어요.
        </AppText>
      </Card>

      {focused ? (
        <Card title="보던 사진" description={creditTitle(focused)}>
          <CarPhoto photo={focused.photo} name={focused.carName} size="hero" />
          <View style={styles.focusedText}>
            <CreditLine label="저작자" value={focused.photo.author || '표시 없음'} />
            <CreditLine label="라이선스" value={focused.photo.license} />
            {focused.photo.note ? <CreditLine label="참고" value={focused.photo.note} /> : null}
          </View>
          <View style={styles.focusedButtons}>
            <Button
              label="원본 사진 보기"
              icon="open-outline"
              variant="secondary"
              size="sm"
              onPress={() => openUrl(focused.photo.sourceUrl)}
              testID="open-photo-source"
            />
            {focused.photo.licenseUrl ? (
              <Button
                label="라이선스 전문"
                icon="open-outline"
                variant="ghost"
                size="sm"
                onPress={() => openUrl(focused.photo.licenseUrl)}
              />
            ) : null}
          </View>
        </Card>
      ) : null}

      {LICENSES.length > 0 ? (
        <Card flush title="쓰인 라이선스" description="누르면 라이선스 전문이 브라우저에서 열려요">
          {LICENSES.map((license, index) => (
            <Pressable
              key={license.name}
              onPress={license.url ? () => openUrl(license.url) : undefined}
              disabled={!license.url}
              accessibilityRole={license.url ? 'link' : 'text'}
              accessibilityLabel={`${license.name}, 사진 ${license.count}장`}
              style={({ pressed }) => [styles.licenseRow, index > 0 ? styles.rowBorder : null, pressed ? styles.pressed : null]}>
              <AppText variant="body" weight="medium" style={styles.flex}>
                {license.name}
              </AppText>
              <AppText variant="label" weight="regular" color="textTertiary">
                {license.count}장
              </AppText>
              {license.url ? <Ionicons name="open-outline" size={16} color={colors.textTertiary} /> : null}
            </Pressable>
          ))}
        </Card>
      ) : null}

      <AppText variant="h3" accessibilityRole="header" style={styles.listTitle} testID="photo-count">
        사진 {CREDITS.length}장
      </AppText>
    </View>
  );

  return (
    <View style={styles.root} testID="photo-credits-screen">
      <FlatList
        data={CREDITS}
        keyExtractor={(credit) => credit.key}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <EmptyState icon="image-outline" title="실린 사진이 없어요" description="아직 차량 사진을 넣지 않았어요." />
        }
        renderItem={({ item, index }) => <CreditRow credit={item} first={index === 0} last={index === CREDITS.length - 1} />}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + spacing.xxxl }]}
        initialNumToRender={12}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

function CreditLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.creditLine}>
      <AppText variant="label" weight="regular" color="textTertiary" style={styles.creditLabel}>
        {label}
      </AppText>
      <AppText variant="label" weight="medium" style={styles.flex}>
        {value}
      </AppText>
    </View>
  );
}

function CreditRow({ credit, first, last }: { credit: PhotoCredit; first: boolean; last: boolean }) {
  const { photo } = credit;
  const title = creditTitle(credit);
  const detail = [photo.author, photo.license, photo.note].filter(Boolean).join(' · ');
  return (
    <Pressable
      onPress={() => openUrl(photo.sourceUrl)}
      accessibilityRole="link"
      accessibilityLabel={`${title}, ${detail}`}
      accessibilityHint="원본 사진이 브라우저에서 열립니다"
      style={({ pressed }) => [
        styles.creditRow,
        first ? styles.creditRowFirst : styles.rowBorder,
        last ? styles.creditRowLast : null,
        pressed ? styles.creditRowPressed : null,
      ]}>
      <CarPhoto photo={photo} name={credit.carName} size="thumb" />
      <View style={styles.creditRowText}>
        <AppText variant="label" weight="semibold" numberOfLines={2}>
          {title}
        </AppText>
        <AppText variant="caption" color="textTertiary" numberOfLines={2}>
          {detail}
        </AppText>
      </View>
      <Ionicons name="open-outline" size={16} color={colors.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH + spacing.lg * 2,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  header: {
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  paragraph: {
    marginTop: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  focusedText: {
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  focusedButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  creditLine: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  creditLabel: {
    width: 56,
  },
  licenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 48,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  rowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  pressed: {
    opacity: 0.6,
  },
  listTitle: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  creditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 64,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  creditRowFirst: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  creditRowLast: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  creditRowPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  creditRowText: {
    flex: 1,
    gap: 2,
  },
});
