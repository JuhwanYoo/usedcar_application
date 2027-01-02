import Ionicons from '@expo/vector-icons/Ionicons';
import { Linking, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EV_BUYING_CHECKLIST } from '@/data/batteryWarranty';
import type { ResolvedCar } from '@/domain/types';
import { colors, spacing } from '@/theme';

/**
 * 전기차를 골랐을 때 보여 주는, 사기 전에 확인할 것.
 * 전기차가 아니면 아무것도 그리지 않는다.
 */
export function EvChecklistCard({ car }: { car: ResolvedCar }) {
  if (car.variant.fuel !== 'ev') return null;

  return (
    <Card title="전기차를 사기 전에" description="계약하기 전에 확인해 보세요">
      <View style={styles.list} testID="ev-checklist">
        {EV_BUYING_CHECKLIST.map((item) => {
          const { link } = item;
          return (
            <View key={item.id} style={styles.item}>
              <Ionicons name="checkmark-circle-outline" size={18} color={colors.primary} style={styles.icon} />
              <View style={styles.text}>
                <AppText variant="body" weight="semibold">
                  {item.title}
                </AppText>
                <AppText variant="label" weight="regular" color="textSecondary" style={styles.body}>
                  {item.body}
                </AppText>
                {link ? (
                  <Button
                    label={link.label}
                    variant="ghost"
                    size="sm"
                    icon="open-outline"
                    iconAfter
                    onPress={() => {
                      Linking.openURL(link.url).catch(() => {});
                    }}
                    accessibilityHint={`브라우저에서 ${link.site} 누리집을 엽니다`}
                    style={styles.linkButton}
                    testID={`ev-check-link-${item.id}`}
                  />
                ) : null}
              </View>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.lg,
  },
  item: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  icon: {
    marginTop: 2,
  },
  text: {
    flex: 1,
  },
  body: {
    marginTop: 2,
    lineHeight: 19,
  },
  linkButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    // 글자만 있는 버튼의 안쪽 여백만큼 당겨서 본문과 왼쪽을 맞춘다
    marginLeft: -spacing.md,
  },
});
