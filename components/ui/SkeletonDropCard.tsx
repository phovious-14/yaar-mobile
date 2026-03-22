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
        borderRadius: 0,
        overflow: 'hidden',
        marginBottom: 20,
        borderWidth: 3,
        borderColor: '#000',
        shadowColor: '#000',
        shadowOffset: { width: 6, height: 6 },
        shadowOpacity: 1,
        shadowRadius: 0,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 0,
        backgroundColor: '#ddd',
        borderWidth: 1,
        borderColor: '#000',
    },
    text: {
        backgroundColor: '#eee',
        borderRadius: 0,
    },
    badge: {
        width: 60,
        height: 24,
        borderRadius: 0,
        backgroundColor: '#eee',
        borderWidth: 1,
        borderColor: '#000',
    },
    image: {
        width: '100%',
        height: 200,
        backgroundColor: '#f5f5f5',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    content: {
        padding: 16,
    },
    title: {
        width: '80%',
        height: 20,
        backgroundColor: '#ddd',
        marginBottom: 10,
        borderRadius: 0,
    },
    desc: {
        width: '100%',
        height: 12,
        backgroundColor: '#eee',
        marginBottom: 6,
        borderRadius: 0,
    },
    tag: {
        width: 50,
        height: 20,
        borderRadius: 0,
        backgroundColor: '#f0f0f0',
        marginRight: 6,
        borderWidth: 1,
        borderColor: '#ccc',
    }
});
