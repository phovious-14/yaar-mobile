import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { Bell, BookOpen, CircleDollarSign, Home, ListTodo, Network, PackageSearch, PlusSquare, Settings as SettingsIcon } from 'lucide-react-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TAB_HEIGHT = 64;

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
        <View style={{ backgroundColor: '#FFFFFF', height: TAB_HEIGHT + insets.bottom, paddingBottom: insets.bottom, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#E1E4E8' }}>
            {state.routes.filter(route => descriptors[route.key].options.tabBarIcon !== undefined).map(route => {
                const { options } = descriptors[route.key];
                const isFocused = state.index === state.routes.findIndex(item => item.key === route.key);
                const label = options.title !== undefined ? options.title : route.name;
                const onPress = () => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                    if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
                };
                const color = isFocused ? '#F4511E' : '#68717D';
                return (
                    <TouchableOpacity key={route.key} onPress={onPress} activeOpacity={0.7} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                        <TabIcon name={route.name} color={color} focused={isFocused} />
                        <Text style={{ fontFamily: 'System', fontWeight: '700', color, fontSize: 10, marginTop: 4 }}>{String(label)}</Text>
                        {isFocused && <View style={{ position: 'absolute', top: 0, width: 28, height: 3, borderRadius: 2, backgroundColor: '#F4511E' }} />}
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}
