import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { Compass, Gift, House, LayoutDashboard, Settings as SettingsIcon } from 'lucide-react-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TAB_HEIGHT = 60;

const TabIcon = ({ name, color, focused }: { name: string; color: string; focused: boolean }) => {
    const size = 22;
    const strokeWidth = focused ? 2.5 : 2;

    switch (name) {
        case 'index':
            return <House size={size} color={color} strokeWidth={strokeWidth} />;
        case 'map':
            return <Compass size={size} color={color} strokeWidth={strokeWidth} />;
        case 'hub':
            return <LayoutDashboard size={size} color={color} strokeWidth={strokeWidth} />;
        case 'referrals':
            return <Gift size={size} color={color} strokeWidth={strokeWidth} />;
        case 'settings':
            return <SettingsIcon size={size} color={color} strokeWidth={strokeWidth} />;
        default:
            return null;
    }
};

export function ProfessionalTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const insets = useSafeAreaInsets();

    return (
        <View style={{
            position: 'absolute',
            bottom: insets.bottom || 16,
            left: 16,
            right: 16,
            backgroundColor: '#FFF',
            borderRadius: 28,
            height: TAB_HEIGHT,
            flexDirection: 'row',
            alignItems: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.1,
            shadowRadius: 16,
            elevation: 10,
            paddingHorizontal: 8,
        }}>
            {state.routes.filter(r => descriptors[r.key].options.tabBarIcon !== undefined).map((route) => {
                const { options } = descriptors[route.key];
                const isFocused = state.index === state.routes.findIndex(r => r.key === route.key);
                const label = options.title !== undefined ? options.title : route.name;

                const onPress = () => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!isFocused && !event.defaultPrevented) {
                        navigation.navigate(route.name, route.params);
                    }
                };

                const color = isFocused ? '#111' : '#9CA3AF';

                return (
                    <TouchableOpacity
                        key={route.key}
                        onPress={onPress}
                        activeOpacity={0.7}
                        style={{
                            flex: 1,
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: '100%',
                        }}
                    >
                        <TabIcon name={route.name} color={color} focused={isFocused} />
                        
                        {/* Active Dot Indicator */}
                        {isFocused && (
                            <View style={{
                                position: 'absolute',
                                bottom: 8,
                                width: 4,
                                height: 4,
                                borderRadius: 2,
                                backgroundColor: '#FF5733',
                            }} />
                        )}
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}


