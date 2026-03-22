import { X } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Dimensions, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const MAX_TRANSLATE_Y = -SCREEN_HEIGHT + 50;

interface BottomSheetProps {
    isVisible: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
}

export function BottomSheet({ isVisible, onClose, title, children }: BottomSheetProps) {
    const translateY = useSharedValue(0);
    const active = useSharedValue(false);

    const scrollTo = (destination: number) => {
        'worklet';
        active.value = destination !== 0;
        translateY.value = withSpring(destination, { damping: 50 });
    };

    const context = useSharedValue({ y: 0 });
    const gesture = Gesture.Pan()
        .onStart(() => {
            context.value = { y: translateY.value };
        })
        .onUpdate((event) => {
            translateY.value = event.translationY + context.value.y;
            translateY.value = Math.max(translateY.value, MAX_TRANSLATE_Y);
        })
        .onEnd(() => {
            if (translateY.value > -SCREEN_HEIGHT / 3) {
                runOnJS(onClose)();
            } else {
                scrollTo(MAX_TRANSLATE_Y);
            }
        });

    useEffect(() => {
        if (isVisible) {
            scrollTo(MAX_TRANSLATE_Y);
        } else {
            scrollTo(0);
        }
    }, [isVisible]);

    const rBottomSheetStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateY: translateY.value }],
        };
    });

    if (!isVisible) return null;

    return (
        <Modal transparent visible={isVisible} animationType="fade">
            <View style={styles.overlay}>
                <TouchableOpacity style={styles.backdrop} onPress={onClose} />
                <GestureDetector gesture={gesture}>
                    <Animated.View style={[styles.bottomSheetContainer, rBottomSheetStyle]}>
                        <View style={styles.line} />
                        {title && (
                            <View style={styles.header}>
                                <Text style={styles.title}>{title}</Text>
                                <TouchableOpacity onPress={onClose}>
                                    <X size={24} color="#000" />
                                </TouchableOpacity>
                            </View>
                        )}
                        <View style={styles.content}>
                            {children}
                        </View>
                    </Animated.View>
                </GestureDetector>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'flex-end',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
    },
    bottomSheetContainer: {
        height: SCREEN_HEIGHT,
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: 0,
        borderTopWidth: 6,
        borderTopColor: '#000',
        position: 'absolute',
        top: SCREEN_HEIGHT,
        zIndex: 1000,
    },
    line: {
        width: 60,
        height: 4,
        backgroundColor: '#000',
        alignSelf: 'center',
        marginTop: 12,
        marginBottom: 24,
        borderRadius: 0,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        marginBottom: 24,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.1)',
        paddingBottom: 16,
    },
    title: {
        fontFamily: 'Syne-Bold',
        color: '#000',
        fontSize: 20,
        textTransform: 'uppercase',
        fontStyle: 'italic',
    },
    content: {
        paddingHorizontal: 24,
        flex: 1,
    }
});
