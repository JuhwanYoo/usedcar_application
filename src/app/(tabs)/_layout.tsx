import Ionicons from '@expo/vector-icons/Ionicons';
import { BottomTabBar, Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';
import { View } from 'react-native';

import { AdBanner } from '@/ads/AdBanner';
import { colors, fonts } from '@/theme';

type IconName = keyof typeof Ionicons.glyphMap;

function tabIcon(active: IconName, inactive: IconName) {
  function TabIcon({ focused, color, size }: { focused: boolean; color: ColorValue; size: number }) {
    return <Ionicons name={focused ? active : inactive} size={size} color={color as string} />;
  }
  return TabIcon;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarHideOnKeyboard: true,
        sceneStyle: { backgroundColor: colors.background },
      }}
      // 배너 광고를 탭 바 바로 위에 고정한다
      tabBar={(props) => (
        <View>
          <AdBanner placement="anchor" />
          <BottomTabBar {...props} />
        </View>
      )}>
      <Tabs.Screen
        name="index"
        options={{ title: '시세', tabBarIcon: tabIcon('pricetag', 'pricetag-outline') }}
      />
      <Tabs.Screen
        name="cost"
        options={{ title: '유지비', tabBarIcon: tabIcon('calculator', 'calculator-outline') }}
      />
      <Tabs.Screen
        name="budget"
        options={{ title: '예산', tabBarIcon: tabIcon('wallet', 'wallet-outline') }}
      />
      <Tabs.Screen
        name="more"
        options={{ title: '더보기', tabBarIcon: tabIcon('menu', 'menu-outline') }}
      />
    </Tabs>
  );
}
