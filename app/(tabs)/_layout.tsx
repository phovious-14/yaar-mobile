import { Tabs } from 'expo-router';
import { Compass, Gift, House, LayoutDashboard, PlusCircle } from 'lucide-react-native';
import React from 'react';
import { ProfessionalTabBar } from '../../components/ui/ProfessionalTabBar';

export default function TabLayout() {

  return (
    <Tabs
      tabBar={(props) => <ProfessionalTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: 'white' },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <House size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Map',
          tabBarIcon: ({ color, size }) => <Compass size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Create',
          tabBarIcon: ({ color }) => <PlusCircle size={32} color="black" />,
        }}
      />
      <Tabs.Screen
        name="hub"
        options={{
          title: 'Hub',
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="referrals"
        options={{
          title: 'Referrals',
          tabBarIcon: ({ color, size }) => <Gift size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
