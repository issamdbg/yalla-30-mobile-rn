import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import {
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from '@expo-google-fonts/inter';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '../src/theme';
import { SettingsProvider } from '../src/context/SettingsContext';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { StoreProvider, useStore } from '../src/context/StoreContext';

void SplashScreen.preventAutoHideAsync().catch(() => {});

function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
  const { hydrated: storeHydrated } = useStore();
  const { hydrated: authHydrated } = useAuth();
  const ready = fontsReady && storeHydrated && authHydrated;

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready]);

  if (!ready) return null;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: 'slide_from_right',
        statusBarStyle: 'light',
      }}
    >
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="match/[id]" />
      <Stack.Screen name="tourism/[id]" />
      <Stack.Screen name="product/[id]" />
      <Stack.Screen name="cart" />
      <Stack.Screen name="checkout" />
      <Stack.Screen name="order-confirmation" options={{ animation: 'fade' }} />
      <Stack.Screen name="order/[id]" />
      <Stack.Screen name="account" />
      <Stack.Screen name="admin" />
      <Stack.Screen name="proximity" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  const fontsReady = fontsLoaded || Boolean(fontError);

  if (fontError) {
    console.warn('Font loading error, falling back to system fonts', fontError);
  }

  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <AuthProvider>
          <StoreProvider>
            <StatusBar style="light" />
            <RootNavigator fontsReady={fontsReady} />
          </StoreProvider>
        </AuthProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
