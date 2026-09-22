import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import Theme from '../../constants/Theme';
import { Bell, BookOpen, CircleDollarSign, Home, ListTodo, Network, PackageSearch, PlusSquare, Settings as SettingsIcon } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Keyboard, Platform, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import Animated, { interpolateColor, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotionPressable } from './Motion';

const TAB_HEIGHT = 66;

function TabButton({ name, label, focused, onPress, onLongPress }: { name: string; label: string; focused: boolean; onPress: () => void; onLongPress: () => void }) {
    const progress = useSharedValue(focused ? 1 : 0);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        progress.value = reduceMotion
            ? (focused ? 1 : 0)
            : withTiming(focused ? 1 : 0, { duration: 170 });
    }, [focused, progress, reduceMotion]);

    const animatedStyle = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(progress.value, [0, 1], ['rgba(244,81,30,0)', Theme.colors.primarySoft]),
        transform: [{ translateY: -progress.value }],
    }));
    const color = focused ? Theme.colors.primary : Theme.colors.text.muted;

    return (
        <MotionPressable accessibilityRole="tab" accessibilityState={{ selected: focused }} onPress={onPress} onLongPress={onLongPress} style={styles.tab}>
            <Animated.View style={[styles.tabSurface, animatedStyle]}>
                <TabIcon name={name} color={color} focused={focused} />
                <Text style={[styles.label, { color }]}>{label}</Text>
                <Animated.View style={[styles.indicator, { opacity: progress }]} />
            </Animated.View>
        </MotionPressable>
    );
}

const TabIcon = ({ name, color, focused }: { name: string; color: string; focused: boolean }) => {
    const size = 22;
    const strokeWidth = focused ? 2.5 : 2;
    switch (name) {
        case 'index': return <PackageSearch size={size} color={color} strokeWidth={strokeWidth} />;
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
    const [keyboardVisible, setKeyboardVisible] = useState(false);

    useEffect(() => {
        const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
        const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
        const showSubscription = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
        const hideSubscription = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
        return () => {
            showSubscription.remove();
            hideSubscription.remove();
        };
    }, []);

    if (keyboardVisible) return null;

    return (
        <View style={{ flexShrink: 0, backgroundColor: Theme.colors.canvas, height: TAB_HEIGHT + insets.bottom, paddingBottom: insets.bottom, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle }}>
            {state.routes.filter(route => descriptors[route.key].options.tabBarIcon !== undefined).map(route => {
                const { options } = descriptors[route.key];
                const isFocused = state.index === state.routes.findIndex(item => item.key === route.key);
                const label = options.title !== undefined ? options.title : route.name;
                const onPress = () => {
                    const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                    if (!isFocused && !event.defaultPrevented) {
                        void Haptics.selectionAsync();
                        navigation.navigate(route.name, route.params);
                    }
                };
                const onLongPress = () => navigation.emit({ type: 'tabLongPress', target: route.key });
                return (
                    <TabButton key={route.key} name={route.name} label={String(label)} focused={isFocused} onPress={onPress} onLongPress={onLongPress} />
                );
            })}
        </View>
    );
}

const styles = {
    tab: { flex: 1, height: 58 },
    tabSurface: { flex: 1, borderRadius: 8, alignItems: 'center' as const, justifyContent: 'center' as const, overflow: 'hidden' as const },
    label: { fontFamily: 'System', fontWeight: '800' as const, fontSize: 10, marginTop: 4 },
    indicator: { position: 'absolute' as const, bottom: 2, width: 18, height: 3, borderRadius: 2, backgroundColor: Theme.colors.primary },
};
