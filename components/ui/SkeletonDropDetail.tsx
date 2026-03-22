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
            <View style={{ height: 60, marginBottom: 10, borderBottomWidth: 4, borderBottomColor: '#000' }} />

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
        backgroundColor: '#fff',
    },
    heroImage: {
        height: 220,
        marginHorizontal: 0,
        borderRadius: 0,
        backgroundColor: '#eee',
        marginBottom: 24,
        borderWidth: 2,
        borderColor: '#000',
        marginHorizontal: 20,
    },
    content: {
        paddingHorizontal: 20,
    },
    badge: {
        width: 80,
        height: 24,
        borderRadius: 0,
        backgroundColor: '#ddd',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#000',
    },
    title: {
        width: '100%',
        height: 28,
        borderRadius: 0,
        backgroundColor: '#eee',
        marginBottom: 8,
    },
    textRow: {
        width: 150,
        height: 16,
        borderRadius: 0,
        backgroundColor: '#f5f5f5',
        marginTop: 8,
        marginBottom: 32,
        borderLeftWidth: 3,
        borderLeftColor: '#000',
    },
    bountyCard: {
        height: 140,
        borderRadius: 0,
        backgroundColor: '#fff',
        marginBottom: 32,
        borderWidth: 3,
        borderColor: '#000',
    },
    desc: {
        width: '100%',
        height: 14,
        borderRadius: 0,
        backgroundColor: '#f0f0f0',
        marginBottom: 10,
    }
});
