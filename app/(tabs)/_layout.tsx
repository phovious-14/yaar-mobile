import { Tabs } from 'expo-router';
import { Compass, Gift, House, LayoutDashboard, Settings } from 'lucide-react-native';
import React from 'react';
import { View } from 'react-native';
import { ProfessionalTabBar } from '../../components/ui/ProfessionalTabBar';
import { CreateFAB } from '../../components/ui/CreateFAB';

export default function TabLayout() {

  return (
    <View style={{ flex: 1 }}>
        <Tabs
        tabBar={(props) => <ProfessionalTabBar {...props} />}
        screenOptions={{
            headerShown: false,
            sceneStyle: { backgroundColor: 'white' },
        }}>
        <Tabs.Screen
            name="index"
            options={{
                tabBarIcon: ({ color, size }) => <House size={size} color={color} />,
            }}
        />
        <Tabs.Screen
            name="map"
            options={{
                tabBarIcon: ({ color, size }) => <Compass size={size} color={color} />,
            }}
        />
        <Tabs.Screen
            name="hub"
            options={{
                tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} />,
            }}
        />
        <Tabs.Screen
            name="referrals"
            options={{
                tabBarIcon: ({ color, size }) => <Gift size={size} color={color} />,
            }}
        />
        <Tabs.Screen
            name="settings"
            options={{
                tabBarIcon: ({ color, size }) => <Settings size={size} color={color} />,
            }}
        />
        </Tabs>
        <CreateFAB />
    </View>
  );
}


