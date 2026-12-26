import Ionicons from '@expo/vector-icons/Ionicons';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Fragment, useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { initAds } from '@/ads/adsState';
import { useAppStore } from '@/state/store';
import { colors, fonts } from '@/theme';

// 글꼴과 저장된 값을 다 읽을 때까지 시작 화면을 유지한다
SplashScreen.preventAutoHideAsync().catch(() => {});

// 다른 화면으로 바로 들어와도(딥링크) 뒤로 가면 탭 화면이 나오게 한다
export const unstable_settings = {
  anchor: '(tabs)',
};

// expo-router 는 웹에서 안전 영역을 늘 0 으로 준다. 휴대폰 홈 화면에 추가해 전체 화면으로 띄우면
// 아래쪽 홈 막대 자리를 비워야 하므로, 웹에서는 실제 값을 재는 공급자로 한 번 더 감싼다.
const WebSafeArea = Platform.OS === 'web' ? SafeAreaProvider : Fragment;

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
  // 굵기별로 글꼴 파일이 따로 있어서 fontWeight 는 모두 기본값으로 둔다
  fonts: {
    regular: { fontFamily: fonts.regular, fontWeight: '400' as const },
    medium: { fontFamily: fonts.medium, fontWeight: '400' as const },
    bold: { fontFamily: fonts.semibold, fontWeight: '400' as const },
    heavy: { fontFamily: fonts.bold, fontWeight: '400' as const },
  },
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [fonts.regular]: require('@/assets/fonts/Pretendard-Regular.otf'),
    [fonts.medium]: require('@/assets/fonts/Pretendard-Medium.otf'),
    [fonts.semibold]: require('@/assets/fonts/Pretendard-SemiBold.otf'),
    [fonts.bold]: require('@/assets/fonts/Pretendard-Bold.otf'),
    ...Ionicons.font,
  });
  const hydrated = useAppStore((state) => state.hydrated);

  // 글꼴을 못 읽어도 기본 글꼴로 계속 쓸 수 있게 한다
  const ready = (fontsLoaded || fontError !== null) && hydrated;

  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync().catch(() => {});
    initAds();
  }, [ready]);

  if (!ready) return null;

  return (
    <ThemeProvider value={navigationTheme}>
      <View style={styles.backdrop}>
        <View style={styles.frame}>
          <WebSafeArea>
            <Stack
              screenOptions={{
                headerStyle: { backgroundColor: colors.surface },
                headerTintColor: colors.text,
                headerTitleStyle: { fontFamily: fonts.semibold, fontSize: 17 },
                headerTitleAlign: 'center',
                headerShadowVisible: false,
                headerBackButtonDisplayMode: 'minimal',
                contentStyle: { backgroundColor: colors.background },
              }}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="select-car/index" options={{ title: '차량 선택' }} />
              <Stack.Screen name="select-car/[modelId]" options={{ title: '세부 선택' }} />
              <Stack.Screen name="compare" options={{ title: '차량 비교' }} />
              <Stack.Screen name="guide" options={{ title: '계산 기준' }} />
              <Stack.Screen name="photo-credits" options={{ title: '사진 출처' }} />
              <Stack.Screen name="+not-found" options={{ title: '화면을 찾을 수 없어요' }} />
            </Stack>
          </WebSafeArea>
        </View>
      </View>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#DDE2E8' : colors.background,
  },
  // 웹(넓은 화면)에서는 휴대폰 폭으로 가운데에 보여준다
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 480 : undefined,
    alignSelf: 'center',
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
});
