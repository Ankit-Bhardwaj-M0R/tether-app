import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { View, StyleSheet, Platform } from 'react-native';
import { Link2, CheckSquare, Settings } from 'lucide-react-native';
import { colors } from '@/constants/design';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.brand.amber,
        tabBarInactiveTintColor: colors.text.tertiary,
        tabBarStyle: styles.tabBar,
        tabBarBackground: () =>
          Platform.OS === 'ios' ? (
            <BlurView tint="dark" intensity={80} style={StyleSheet.absoluteFill} />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg.elevated }]} />
          ),
      }}
    >
      <Tabs.Screen
        name="connection"
        options={{
          tabBarIcon: ({ color, size }) => <Link2 color={color} size={size} />,
          tabBarAccessibilityLabel: 'Connection',
        }}
      />
      <Tabs.Screen
        name="checklist"
        options={{
          tabBarIcon: ({ color, size }) => <CheckSquare color={color} size={size} />,
          tabBarAccessibilityLabel: 'Checklist',
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
          tabBarAccessibilityLabel: 'Settings',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: 0,
    elevation: 0,
    height: 70,
  },
});
