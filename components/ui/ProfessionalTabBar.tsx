import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import Theme from '../../constants/Theme';
import { Bell, BookOpen, CircleDollarSign, Home, ListTodo, Network, PackageSearch, PlusSquare, Settings as SettingsIcon } from 'lucide-react-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TAB_HEIGHT = 66;

const TabIcon = ({ name, color, focused }: { name: string; color: string; focused: boolean }) => {
    const size = 22;
    const strokeWidth = focused ? 2.5 : 2;
    switch (name) {
        case 'index': return <Home size={size} color={color} strokeWidth={strokeWidth} />;
        case 'home': return <Home size={size} color={color} strokeWidth={strokeWidth} />;
        case 'requests': return <ListTodo size={size} color={color} strokeWidth={strokeWidth} />;
        case 'inbox': return <Bell size={size} color={color} strokeWidth={strokeWidth} />;
        case 'leads': return <PackageSearch size={size} color={color} strokeWidth={strokeWidth} />;
        case 'catalog': return <BookOpen size={size} color={color} strokeWidth={strokeWidth} />;
        case 'earnings': return <CircleDollarSign size={size} color={color} strokeWidth={strokeWidth} />;
        case 'account': return <SettingsIcon size={size} color={color} strokeWidth={strokeWidth} />;
        case 'hub': return null;
        case 'new': return <PlusSquare size={size} color={color} strokeWidth={strokeWidth} />;
        case 'network': return <Network size={size} color={color} strokeWidth={strokeWidth} />;
        case 'money': return <CircleDollarSign size={size} color={color} strokeWidth={strokeWidth} />;
        case 'settings': return <SettingsIcon size={size} color={color} strokeWidth={strokeWidth} />;
        default: return null;
    }
};

export function ProfessionalTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const insets = useSafeAreaInsets();
    return (
        <View style={{ backgroundColor: Theme.colors.canvas, height: TAB_HEIGHT + insets.bottom, paddingBottom: insets.bottom, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle }}>
            {state.routes.filter(route => descriptors[route.key].options.tabBarIcon !== undefined).map(route => {
                const { options } = descriptors[route.key];
                const isFocused = state.index === state.routes.findIndex(item => item.key === route.key);
                const label = options.title !== undefined ? options.title : route.name;
                const onPress = () => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                    if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
                };
                const color = isFocused ? Theme.colors.primary : Theme.colors.text.muted;
                return (
                    <TouchableOpacity key={route.key} onPress={onPress} activeOpacity={0.72} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', height: 58, borderRadius: 8, backgroundColor: isFocused ? Theme.colors.primarySoft : 'transparent' }}>
                        <TabIcon name={route.name} color={color} focused={isFocused} />
                        <Text style={{ fontFamily: 'System', fontWeight: '800', color, fontSize: 10, marginTop: 4 }}>{String(label)}</Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}
