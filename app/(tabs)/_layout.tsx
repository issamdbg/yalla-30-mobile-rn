import React from 'react';
import { StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../../src/theme';
import { useSettings } from '../../src/context/SettingsContext';
import { AppHeader } from '../../src/components/AppHeader';

export default function TabsLayout() {
  const { t } = useSettings();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        header: () => <AppHeader />,
        headerShown: true,
        sceneStyle: { backgroundColor: colors.bg },
        tabBarActiveTintColor: colors.goldBright,
        tabBarInactiveTintColor: colors.textDim,
        tabBarStyle: [
          styles.tabBar,
          { height: 58 + insets.bottom, paddingBottom: 8 + insets.bottom },
        ],
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={tabColor(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          title: t('tabs.matches'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'football' : 'football-outline'} size={22} color={tabColor(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: t('tabs.explore'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'compass' : 'compass-outline'} size={23} color={tabColor(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="store"
        options={{
          title: t('tabs.store'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'bag-handle' : 'bag-handle-outline'} size={22} color={tabColor(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="guide"
        options={{
          title: t('tabs.guide'),
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'sparkles' : 'sparkles-outline'} size={22} color={tabColor(color)} />
          ),
        }}
      />
    </Tabs>
  );
}

/** The navigator passes a ColorValue (possibly null); icons accept string colors. */
function tabColor(color: unknown): string {
  return typeof color === 'string' ? color : colors.textMuted;
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#0B0E14',
    borderTopColor: 'rgba(255,255,255,0.08)',
    borderTopWidth: 1,
    paddingTop: 7,
    elevation: 0,
  },
  tabLabel: {
    fontFamily: fonts.bodySemi,
    fontSize: 9.5,
    letterSpacing: 0.3,
    marginTop: 2,
  },
  tabItem: {
    paddingVertical: 2,
  },
});
