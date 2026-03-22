import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Compass, Gift, House, LayoutDashboard, Plus } from 'lucide-react-native';
import React from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TAB_HEIGHT = 64;

const TabIcon = ({ name, color, focused }: { name: string; color: string; focused: boolean }) => {
    const size = 26;
    const strokeWidth = focused ? 2.5 : 1.5;

    switch (name) {
        case 'index':
            return <House size={size} color={color} strokeWidth={strokeWidth} />;
        case 'map':
            return <Compass size={size} color={color} strokeWidth={strokeWidth} />;
        case 'create':
            return <Plus size={32} color={color} strokeWidth={3} />;
        case 'hub':
            return <LayoutDashboard size={size} color={color} strokeWidth={strokeWidth} />;
        case 'referrals':
            return <Gift size={size} color={color} strokeWidth={strokeWidth} />;
        default:
            return null;
    }
};

export function ProfessionalTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const insets = useSafeAreaInsets();

    return (
        <View style={{
            backgroundColor: '#FFF',
            borderTopWidth: 1,
            borderTopColor: '#000', // Refined Hard Border
            paddingBottom: insets.bottom || 12,
            height: TAB_HEIGHT + (insets.bottom || 12),
            flexDirection: 'row',
            alignItems: 'center',
        }}>
            {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];
                const isFocused = state.index === index;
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

                const color = isFocused ? '#000' : '#888';

                return (
                    <TouchableOpacity
                        key={route.key}
                        onPress={onPress}
                        style={{
                            flex: 1,
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: '100%',
                        }}
                    >
                        {/* Active Indicator Line */}
                        {isFocused && (
                            <View style={{
                                position: 'absolute',
                                top: -1,
                                width: '60%',
                                height: 1,
                                backgroundColor: '#FF5733',
                                zIndex: 10,
                            }} />
                        )}

                        <TabIcon name={route.name} color={color} focused={isFocused} />
                        {route.name !== 'create' && (
                            <Text style={{
                                fontSize: 10,
                                color,
                                marginTop: 4,
                                textTransform: 'uppercase',
                                fontFamily: isFocused ? 'SpaceGrotesk-Bold' : 'SpaceGrotesk-Regular',
                            }}>
                                {label}
                            </Text>
                        )}
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}
