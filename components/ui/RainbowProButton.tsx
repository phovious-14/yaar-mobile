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
                    paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#fff', 
                    borderRadius: 0, 
                    borderWidth: .5, borderColor: '#FF5733', 
                    alignItems: 'center', justifyContent: 'center',
                    shadowColor: '#FF5733',
                    shadowOffset: { width: 2, height: 2 },
                    shadowOpacity: 1,
                    shadowRadius: 0,
                }}
            >
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 10, textTransform: 'uppercase' }}>PRO</Text>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity onPress={onPress} style={{ width: 48, height: 28, borderRadius: 0, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#000' }}>
            {/* Rotating Gradient Background */}
            <Animated.View style={{ ...StyleSheet.absoluteFillObject, width: '200%', left: '-50%', top: '-50%', height: '200%', transform: [{ rotate: spin }] }}>
                <LinearGradient
                    colors={['#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ff0000']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{ flex: 1 }}
                />
            </Animated.View>

            {/* Inner Button Mask */}
            <View style={{ ...StyleSheet.absoluteFillObject, margin: 2, backgroundColor: '#fff', borderRadius: 0, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 10, textTransform: 'uppercase' }}>PRO</Text>
            </View>
        </TouchableOpacity>
    );
}
