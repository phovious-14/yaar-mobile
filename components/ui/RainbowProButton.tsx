import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface RainbowProButtonProps {
    isPro: boolean;
    onPress: () => void;
}

export function RainbowProButton({ isPro, onPress }: RainbowProButtonProps) {
    const spinValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (isPro) {
            Animated.loop(
                Animated.timing(spinValue, {
                    toValue: 1,
                    duration: 3000,
                    easing: Easing.linear,
                    useNativeDriver: true,
                })
            ).start();
        } else {
            spinValue.stopAnimation();
        }
    }, [isPro, spinValue]);

    const spin = spinValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg']
    });

    if (!isPro) {
        return (
            <TouchableOpacity
                onPress={onPress}
                style={{
                    paddingHorizontal: 8, paddingVertical: 5, backgroundColor: 'rgba(245, 158, 11, 0.1)', borderRadius: 8,
                    borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.2)', alignItems: 'center', justifyContent: 'center'
                }}
            >
                <Text style={{ fontFamily: 'Syne-Bold', color: '#f59e0b', fontSize: 10 }}>PRO</Text>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity onPress={onPress} style={{ width: 42, height: 26, borderRadius: 8, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
            {/* Rotating Gradient Background (Absolute over edges) */}
            <Animated.View style={{ ...StyleSheet.absoluteFillObject, width: '200%', left: '-50%', top: '-50%', height: '200%', transform: [{ rotate: spin }] }}>
                <LinearGradient
                    colors={['#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ff0000']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{ flex: 1 }}
                />
            </Animated.View>

            {/* Inner Button Mask */}
            <View style={{ ...StyleSheet.absoluteFillObject, margin: 1.5, backgroundColor: '#0D0D0D', borderRadius: 6, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: 'Syne-Bold', color: '#f59e0b', fontSize: 10 }}>PRO</Text>
            </View>
        </TouchableOpacity>
    );
}
