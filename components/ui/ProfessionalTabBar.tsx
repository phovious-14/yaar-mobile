import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Compass, Gift, House, LayoutDashboard, PlusCircle } from 'lucide-react-native';
import React from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TAB_HEIGHT = 60;

const TabIcon = ({ name, color, focused }: { name: string; color: string; focused: boolean }) => {
    const size = 24;
    const strokeWidth = focused ? 2.5 : 2;

    switch (name) {
        case 'index':
            return <House size={size} color={color} strokeWidth={strokeWidth} />;
        case 'map':
            return <Compass size={size} color={color} strokeWidth={strokeWidth} />;
        case 'create':
            return (
                <View style={{
                    backgroundColor: '#FF5733',
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    alignItems: 'center',
                    justifyContent: 'center',
                    shadowColor: '#FF5733',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                    elevation: 4,
                    marginBottom: 4, // Slight lift but still attached
                }}>
                    <PlusCircle size={28} color="#FFF" />
                </View>
            );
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
            backgroundColor: '#000',
            borderTopWidth: 1,
            borderTopColor: '#1A1A1A',
            paddingBottom: insets.bottom || 12,
            height: TAB_HEIGHT + (insets.bottom || 12),
            flexDirection: 'row',
            alignItems: 'center',
        }}>
            <BlurView
                intensity={Platform.OS === 'ios' ? 20 : 0}
                tint="dark"
                style={{
                    flexDirection: 'row',
                    flex: 1,
                    height: '100%',
                    paddingHorizontal: 8,
                }}
            >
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

                    const color = isFocused ? '#FF5733' : '#666';

                    return (
                        <TouchableOpacity
                            key={route.key}
                            onPress={onPress}
                            style={{
                                flex: 1,
                                alignItems: 'center',
                                justifyContent: 'center',
                                paddingTop: 8,
                            }}
                        >
                            <TabIcon name={route.name} color={color} focused={isFocused} />
                            {route.name !== 'create' && (
                                <Text style={{
                                    fontSize: 10,
                                    color,
                                    marginTop: 4,
                                    fontFamily: isFocused ? 'SpaceGrotesk-Bold' : 'SpaceGrotesk-Regular',
                                }}>
                                    {label}
                                </Text>
                            )}
                        </TouchableOpacity>
                    );
                })}
            </BlurView>
        </View>
    );
}
