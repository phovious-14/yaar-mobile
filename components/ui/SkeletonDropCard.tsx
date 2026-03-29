import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming
} from 'react-native-reanimated';

export function SkeletonDropCard() {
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
        backgroundColor: '#fff',
        borderRadius: 24,
        overflow: 'hidden',
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    avatar: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: '#F3F4F6',
    },
    text: {
        backgroundColor: '#F3F4F6',
        borderRadius: 4,
    },
    badge: {
        width: 60,
        height: 24,
        borderRadius: 8,
        backgroundColor: '#F3F4F6',
    },
    image: {
        width: '100%',
        height: 200,
        backgroundColor: '#F9FAFB',
    },
    content: {
        padding: 16,
    },
    title: {
        width: '80%',
        height: 20,
        backgroundColor: '#F3F4F6',
        marginBottom: 10,
        borderRadius: 6,
    },
    desc: {
        width: '100%',
        height: 12,
        backgroundColor: '#F3F4F6',
        marginBottom: 6,
        borderRadius: 4,
    },
    tag: {
        width: 50,
        height: 20,
        borderRadius: 8,
        backgroundColor: '#F9FAFB',
        marginRight: 6,
    }
});
