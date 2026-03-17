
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

export function SkeletonDropCard() {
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
        <View style={styles.card}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.row}>
                    <Animated.View style={[styles.avatar, animatedStyle]} />
                    <View style={{ gap: 4 }}>
                        <Animated.View style={[styles.text, { width: 80, height: 12 }, animatedStyle]} />
                        <Animated.View style={[styles.text, { width: 50, height: 8 }, animatedStyle]} />
                    </View>
                </View>
                <Animated.View style={[styles.badge, animatedStyle]} />
            </View>

            {/* Image Skeleton */}
            <Animated.View style={[styles.image, animatedStyle]} />

            {/* Content */}
            <View style={styles.content}>
                <Animated.View style={[styles.title, animatedStyle]} />
                <Animated.View style={[styles.desc, animatedStyle]} />
                <Animated.View style={[styles.desc, { width: '60%' }, animatedStyle]} />

                <View style={[styles.row, { marginTop: 12 }]}>
                    <Animated.View style={[styles.tag, animatedStyle]} />
                    <Animated.View style={[styles.tag, animatedStyle]} />
                    <Animated.View style={[styles.tag, animatedStyle]} />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#0D0D0D',
        borderRadius: 24,
        overflow: 'hidden',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.1)',
    },
    text: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 4,
    },
    badge: {
        width: 60,
        height: 24,
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.1)',
    },
    image: {
        width: '100%',
        height: 200,
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    content: {
        padding: 16,
    },
    title: {
        width: '80%',
        height: 20,
        backgroundColor: 'rgba(255,255,255,0.1)',
        marginBottom: 10,
        borderRadius: 4,
    },
    desc: {
        width: '100%',
        height: 12,
        backgroundColor: 'rgba(255,255,255,0.08)',
        marginBottom: 6,
        borderRadius: 4,
    },
    tag: {
        width: 50,
        height: 20,
        borderRadius: 6,
        backgroundColor: 'rgba(255,255,255,0.08)',
        marginRight: 6,
    }
});
