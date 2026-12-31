import { Baloo2_700Bold } from '@expo-google-fonts/baloo-2/700Bold';
import { Baloo2_800ExtraBold } from '@expo-google-fonts/baloo-2/800ExtraBold';
import { useFonts } from 'expo-font';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Celebration } from '@/components/celebration';
import { GardenNews } from '@/components/garden-news';
import { Sheets } from '@/components/sheets';
import { TabButton, tabs } from '@/components/tab-button';
import { StoreProvider } from '@/state';
import { colors } from '@/theme';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Baloo2_700Bold, Baloo2_800ExtraBold });
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const onDesktop = Platform.OS === 'web' && width > 500;

  if (!fontsLoaded && !fontError) return null;

  return (
    <View style={[styles.root, onDesktop && styles.desktop]}>
      <StatusBar style="dark" />
      <StoreProvider>
        <View style={onDesktop ? styles.phoneFrame : styles.phone}>
          <Tabs style={styles.phone}>
            <TabSlot style={styles.slot} />
            <TabList style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
              {tabs.map((tab) => (
                <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
                  <TabButton tab={tab} />
                </TabTrigger>
              ))}
            </TabList>
          </Tabs>
          <Sheets />
          <GardenNews />
          <Celebration />
        </View>
      </StoreProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.screen },
  desktop: { backgroundColor: colors.outside, alignItems: 'center', justifyContent: 'center' },
  phone: { flex: 1 },
  // minHeight lets the page scroll on short screens instead of pushing the tab bar out of view.
  slot: { flex: 1, minHeight: 0 },
  phoneFrame: { width: 390, height: '100%', maxHeight: 844, borderRadius: 28, overflow: 'hidden' },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 6,
    paddingHorizontal: 8,
    backgroundColor: colors.screen,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    boxShadow: '0 -2px 8px rgba(20, 40, 20, 0.07)',
  },
});
