import React, { useEffect } from 'react';
import { Pressable, PressableProps, StyleProp, View, ViewProps, ViewStyle } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function MotionView({ children, style, ...props }: ViewProps) {
    return <View style={style} {...props}>{children}</View>;
}

export function MotionPressable({
    children,
    style,
    disabled,
    onPressIn,
    onPressOut,
    ...props
}: PressableProps & { style?: StyleProp<ViewStyle> }) {
    const scale = useSharedValue(1);
    const reduceMotion = useReducedMotion();
    const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

    useEffect(() => {
        if (disabled) scale.value = withTiming(1, { duration: 80 });
    }, [disabled, scale]);

    return (
        <AnimatedPressable
            accessibilityRole="button"
            disabled={disabled}
            onPressIn={event => {
                scale.value = reduceMotion ? 1 : withTiming(0.975, { duration: 90 });
                onPressIn?.(event);
            }}
            onPressOut={event => {
                scale.value = reduceMotion ? 1 : withSpring(1, { damping: 18, stiffness: 280, mass: 0.55 });
                onPressOut?.(event);
            }}
            style={[style, animatedStyle]}
            {...props}
        >
            {children}
        </AnimatedPressable>
    );
}
