
import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

export function SkeletonDropDetail() {
    const opacity = useSharedValue(0.3);

    useEffect(() => {
        opacity.value = withRepeat(
            withSequence(
                withTiming(0.7, { duration: 1000 }),
                withTiming(0.3, { duration: 1000 })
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
            <View style={{ height: 50, marginBottom: 10 }} />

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
        backgroundColor: '#000',
    },
    heroImage: {
        height: 200,
        marginHorizontal: 20,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.05)',
        marginBottom: 20,
    },
    content: {
        paddingHorizontal: 20,
    },
    badge: {
        width: 80,
        height: 24,
        borderRadius: 6,
        backgroundColor: 'rgba(255,255,255,0.08)',
        marginBottom: 16,
    },
    title: {
        width: '100%',
        height: 28,
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.1)',
        marginBottom: 8,
    },
    textRow: {
        width: 150,
        height: 16,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.08)',
        marginTop: 8,
        marginBottom: 24,
    },
    bountyCard: {
        height: 120,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.05)',
        marginBottom: 24,
    },
    desc: {
        width: '100%',
        height: 14,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.08)',
        marginBottom: 8,
    }
});
