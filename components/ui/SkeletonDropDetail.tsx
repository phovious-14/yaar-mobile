import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming
} from 'react-native-reanimated';

export function SkeletonDropDetail() {
    const opacity = useSharedValue(0.4);

    useEffect(() => {
        opacity.value = withRepeat(
            withSequence(
                withTiming(0.8, { duration: 800 }),
                withTiming(0.4, { duration: 800 })
            ),
            -1,
            true
        );
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
    }));

    return (
        <View style={styles.container}>
            {/* Top Bar Placeholder */}
            <View style={{ height: 64, marginBottom: 20 }} />

            {/* Hero Image */}
            <Animated.View style={[styles.heroImage, animatedStyle]} />

            <View style={styles.content}>
                {/* Type Badge */}
                <Animated.View style={[styles.badge, animatedStyle]} />

                {/* Title */}
                <Animated.View style={[styles.title, animatedStyle]} />
                <Animated.View style={[styles.title, { width: '60%' }, animatedStyle]} />

                {/* Location */}
                <Animated.View style={[styles.textRow, animatedStyle]} />

                {/* Bounty Card */}
                <Animated.View style={[styles.bountyCard, animatedStyle]} />

                {/* Description */}
                <Animated.View style={[styles.desc, animatedStyle]} />
                <Animated.View style={[styles.desc, animatedStyle]} />
                <Animated.View style={[styles.desc, { width: '80%' }, animatedStyle]} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    heroImage: {
        height: 240,
        borderRadius: 24,
        backgroundColor: '#F3F4F6',
        marginBottom: 32,
        marginHorizontal: 0,
    },
    content: {
        paddingHorizontal: 0,
    },
    badge: {
        width: 80,
        height: 24,
        borderRadius: 8,
        backgroundColor: '#F3F4F6',
        marginBottom: 16,
    },
    title: {
        width: '100%',
        height: 32,
        borderRadius: 8,
        backgroundColor: '#F3F4F6',
        marginBottom: 12,
    },
    textRow: {
        width: 150,
        height: 16,
        borderRadius: 4,
        backgroundColor: '#F3F4F6',
        marginTop: 8,
        marginBottom: 40,
    },
    bountyCard: {
        height: 160,
        borderRadius: 32,
        backgroundColor: '#fff',
        marginBottom: 40,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
        elevation: 5,
    },
    desc: {
        width: '100%',
        height: 14,
        borderRadius: 4,
        backgroundColor: '#F3F4F6',
        marginBottom: 10,
    }
});
