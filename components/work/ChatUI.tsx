import { ArrowLeft, Paperclip, Send } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, StyleSheet, View, ViewStyle } from 'react-native';
import { Text, TextInput } from '@/components/ui/Typography';
import Animated, {
    cancelAnimation,
    interpolateColor,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';

import Theme from '../../constants/Theme';
import { MotionPressable, MotionView } from '../ui/Motion';
import { BrandLogo } from './BrandLogo';

export function ChatHeader({
    title,
    subtitle,
    onBack,
    right,
}: {
    title: string;
    subtitle?: string;
    onBack?: () => void;
    right?: React.ReactNode;
}) {
    return (
        <View style={styles.header}>
            {onBack ? (
                <MotionPressable accessibilityLabel="Go back" onPress={onBack} style={styles.headerButton}>
                    <ArrowLeft size={22} color={Theme.colors.text.primary} />
                </MotionPressable>
            ) : null}
            <BrandLogo size={42} style={{ borderRadius: 21 }} />
            <View style={styles.headerCopy}>
                <Text numberOfLines={1} style={styles.headerTitle}>{title}</Text>
                {subtitle ? <Text numberOfLines={1} style={styles.headerSubtitle}>{subtitle}</Text> : null}
            </View>
            {right ? <View style={styles.headerRight}>{right}</View> : null}
        </View>
    );
}

export function ChatBubble({
    side = 'assistant',
    children,
    meta,
    style,
}: {
    side?: 'assistant' | 'user';
    children: React.ReactNode;
    meta?: string;
    style?: ViewStyle;
}) {
    const assistant = side === 'assistant';
    return (
        <MotionView style={[styles.bubbleRow, assistant ? styles.bubbleRowAssistant : styles.bubbleRowUser]}>
            {assistant ? <BrandLogo size={34} style={{ borderRadius: 17, marginTop: 4 }} /> : null}
            <View style={[styles.bubble, assistant ? styles.assistantBubble : styles.userBubble, style]}>
                {children}
                {meta ? <Text style={[styles.bubbleMeta, !assistant && styles.bubbleMetaUser]}>{meta}</Text> : null}
            </View>
        </MotionView>
    );
}

export function ChatPanel({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
    return <MotionView style={[styles.panel, style]}>{children}</MotionView>;
}

export function ChatProgress({
    steps,
}: {
    steps: { label: string; complete?: boolean; active?: boolean }[];
}) {
    return (
        <MotionView style={styles.progress}>
            {steps.map((step, index) => {
                const color = step.complete
                    ? Theme.colors.success
                    : step.active
                        ? Theme.colors.primary
                        : Theme.colors.border.medium;
                return (
                    <React.Fragment key={step.label}>
                        <View style={styles.progressStep}>
                            <View style={[styles.progressDot, { backgroundColor: step.complete || step.active ? color : Theme.colors.card, borderColor: color }]}>
                                {step.complete ? <Text style={styles.progressCheck}>✓</Text> : <Text style={[styles.progressNumber, { color }]}>{index + 1}</Text>}
                            </View>
                            <Text numberOfLines={2} style={[styles.progressLabel, (step.complete || step.active) && styles.progressLabelActive]}>{step.label}</Text>
                        </View>
                        {index < steps.length - 1 ? <View style={[styles.progressLine, { backgroundColor: step.complete ? Theme.colors.success : Theme.colors.border.default }]} /> : null}
                    </React.Fragment>
                );
            })}
        </MotionView>
    );
}

function ThinkingDot({ delay }: { delay: number }) {
    const opacity = useSharedValue(0.3);
    const reduceMotion = useReducedMotion();
    const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ translateY: opacity.value > 0.7 ? -2 : 0 }] }));

    React.useEffect(() => {
        opacity.value = reduceMotion
            ? 0.7
            : withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: 280 }), withTiming(0.3, { duration: 360 })), -1));
        return () => cancelAnimation(opacity);
    }, [delay, opacity, reduceMotion]);

    return <Animated.View style={[styles.thinkingDot, animatedStyle]} />;
}

export function ChatThinkingIndicator({ label = 'Checking the details' }: { label?: string }) {
    return (
        <MotionView style={[styles.bubbleRow, styles.bubbleRowAssistant]} accessibilityLiveRegion="polite">
            <BrandLogo size={34} style={{ borderRadius: 17, marginTop: 4 }} />
            <View style={[styles.bubble, styles.assistantBubble, styles.thinkingBubble]}>
                <Text style={styles.thinkingLabel}>{label}</Text>
                <View style={styles.thinkingDots}><ThinkingDot delay={0} /><ThinkingDot delay={110} /><ThinkingDot delay={220} /></View>
            </View>
        </MotionView>
    );
}

export function ChatPromptChips({ prompts, onSelect }: { prompts: string[]; onSelect: (prompt: string) => void }) {
    return (
        <MotionView style={styles.promptChips}>
            {prompts.map(prompt => (
                <MotionPressable key={prompt} onPress={() => onSelect(prompt)} style={styles.promptChip}>
                    <Text numberOfLines={2} style={styles.promptChipText}>{prompt}</Text>
                </MotionPressable>
            ))}
        </MotionView>
    );
}

export function ConversationSkeleton({ label = 'Opening conversation' }: { label?: string }) {
    const opacity = useSharedValue(0.45);
    const reduceMotion = useReducedMotion();
    const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

    React.useEffect(() => {
        opacity.value = reduceMotion ? 0.65 : withRepeat(withSequence(withTiming(0.9, { duration: 650 }), withTiming(0.4, { duration: 650 })), -1);
        return () => cancelAnimation(opacity);
    }, [opacity, reduceMotion]);

    return (
        <View style={styles.skeletonWrap} accessibilityLabel={label} accessibilityLiveRegion="polite">
            <Text style={styles.skeletonLabel}>{label}</Text>
            <Animated.View style={animatedStyle}>
                <View style={[styles.skeletonBubble, styles.skeletonBubbleUser]} />
                <View style={[styles.skeletonBubble, styles.skeletonBubbleAssistant]} />
                <View style={[styles.skeletonPanel]} />
            </Animated.View>
        </View>
    );
}

export function ChatComposer({
    value,
    onChangeText,
    placeholder,
    onSend,
    onAttach,
    onFocus,
    disabled,
    sendDisabled,
    loading,
}: {
    value: string;
    onChangeText: (value: string) => void;
    placeholder: string;
    onSend: () => void;
    onAttach?: () => void;
    onFocus?: () => void;
    disabled?: boolean;
    sendDisabled?: boolean;
    loading?: boolean;
}) {
    const cannotSend = disabled || sendDisabled || loading;
    const focus = useSharedValue(0);
    const reduceMotion = useReducedMotion();
    const inputAnimatedStyle = useAnimatedStyle(() => ({
        borderColor: interpolateColor(focus.value, [0, 1], [Theme.colors.border.default, Theme.colors.primary]),
        backgroundColor: interpolateColor(focus.value, [0, 1], [Theme.colors.card, Theme.colors.primarySoft]),
    }));

    return (
        <View style={styles.composer}>
            {onAttach ? (
                <MotionPressable accessibilityLabel="Add attachment" onPress={onAttach} style={styles.composerIcon}>
                    <Paperclip size={20} color={Theme.colors.text.secondary} />
                </MotionPressable>
            ) : null}
            <Animated.View style={[styles.composerInputWrap, inputAnimatedStyle]}>
                <TextInput
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={Theme.colors.text.dim}
                    cursorColor={Theme.colors.actionPrimary}
                    selectionColor={Theme.colors.primarySoft}
                    editable={!disabled && !loading}
                    multiline
                    scrollEnabled={value.length > 120}
                    returnKeyType="default"
                    onFocus={() => {
                        focus.value = reduceMotion ? 1 : withTiming(1, { duration: 160 });
                        onFocus?.();
                    }}
                    onBlur={() => { focus.value = reduceMotion ? 0 : withTiming(0, { duration: 140 }); }}
                    style={styles.composerInput}
                />
                {loading ? <Text style={styles.composerState}>Sending</Text> : null}
            </Animated.View>
            <MotionPressable
                accessibilityLabel="Send"
                disabled={cannotSend}
                onPress={onSend}
                style={[styles.sendButton, cannotSend && styles.sendButtonDisabled]}
            >
                {loading ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Send size={19} color="#FFFFFF" />}
            </MotionPressable>
        </View>
    );
}

export function ChatDock({
    label,
    actionLabel,
    onPress,
    loading,
}: {
    label: string;
    actionLabel?: string;
    onPress?: () => void;
    loading?: boolean;
}) {
    return (
        <View style={styles.dock}>
            <View style={styles.dockCopy}>
                <BrandLogo size={30} style={{ borderRadius: 15 }} />
                <Text numberOfLines={2} style={styles.dockLabel}>{label}</Text>
            </View>
            {actionLabel && onPress ? (
                <MotionPressable disabled={loading} onPress={onPress} style={styles.dockAction}>
                    {loading ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.dockActionText}>{actionLabel}</Text>}
                </MotionPressable>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        minHeight: 68,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: Theme.colors.border.subtle,
        backgroundColor: Theme.colors.canvas,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    headerButton: { width: 36, height: 42, alignItems: 'flex-start', justifyContent: 'center' },
    headerCopy: { flex: 1, minWidth: 0 },
    headerTitle: { color: Theme.colors.text.primary, fontSize: 18, lineHeight: 23, fontWeight: '800', includeFontPadding: false },
    headerSubtitle: { color: Theme.colors.text.muted, fontSize: 12, lineHeight: 17, marginTop: 2, fontWeight: '600', includeFontPadding: false },
    headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    bubbleRow: { width: '100%', flexDirection: 'row', alignItems: 'flex-start', gap: 9, marginBottom: 12 },
    bubbleRowAssistant: { justifyContent: 'flex-start' },
    bubbleRowUser: { justifyContent: 'flex-end', paddingLeft: 44 },
    bubble: { maxWidth: '84%', borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
    assistantBubble: { backgroundColor: Theme.colors.card, borderColor: Theme.colors.border.subtle, borderRadius: 8 },
    userBubble: { backgroundColor: Theme.colors.primarySoft, borderColor: 'rgba(244,81,30,0.16)', borderRadius: 8 },
    bubbleMeta: { color: Theme.colors.text.dim, fontSize: 10, marginTop: 8, fontWeight: '500' },
    bubbleMetaUser: { textAlign: 'right' },
    panel: { backgroundColor: Theme.colors.card, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, overflow: 'hidden', marginBottom: 16 },
    progress: { flexDirection: 'row', alignItems: 'flex-start', marginHorizontal: 4, marginBottom: 20 },
    progressStep: { width: 70, alignItems: 'center' },
    progressDot: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
    progressCheck: { color: '#FFFFFF', fontWeight: '900', fontSize: 12 },
    progressNumber: { fontWeight: '800', fontSize: 10 },
    progressLabel: { color: Theme.colors.text.dim, fontSize: 11, lineHeight: 14, textAlign: 'center', marginTop: 6, fontWeight: '700' },
    progressLabelActive: { color: Theme.colors.text.primary },
    progressLine: { flex: 1, height: 2, marginTop: 13 },
    thinkingBubble: { minWidth: 150, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14 },
    thinkingLabel: { color: Theme.colors.text.secondary, fontSize: 12, fontWeight: '700' },
    thinkingDots: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    thinkingDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: Theme.colors.primary },
    promptChips: { marginLeft: 43, marginTop: -4, marginBottom: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    promptChip: { flexGrow: 1, flexBasis: '46%', minHeight: 48, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, paddingHorizontal: 11, paddingVertical: 9, justifyContent: 'center' },
    promptChipText: { color: Theme.colors.text.secondary, fontSize: 11, lineHeight: 15, fontWeight: '700' },
    skeletonWrap: { flex: 1, paddingHorizontal: 16, paddingTop: 22 },
    skeletonLabel: { color: Theme.colors.text.muted, fontSize: 12, fontWeight: '700', marginBottom: 18 },
    skeletonBubble: { height: 86, borderRadius: 8, backgroundColor: Theme.colors.elevated, marginBottom: 14 },
    skeletonBubbleUser: { width: '72%', alignSelf: 'flex-end' },
    skeletonBubbleAssistant: { width: '82%', alignSelf: 'flex-start' },
    skeletonPanel: { height: 188, borderRadius: 8, backgroundColor: Theme.colors.elevated, marginLeft: 43 },
    composer: { flexShrink: 0, paddingHorizontal: 12, paddingTop: 8, paddingBottom: 10, borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle, backgroundColor: Theme.colors.canvas, flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
    composerIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: Theme.colors.elevated, alignItems: 'center', justifyContent: 'center' },
    composerInputWrap: { flex: 1, minHeight: 48, maxHeight: 96, paddingHorizontal: 16, borderWidth: 1, borderColor: Theme.colors.border.default, borderRadius: 24, backgroundColor: Theme.colors.card, flexDirection: 'row', alignItems: 'center', gap: 8 },
    composerInput: { flex: 1, minHeight: 46, maxHeight: 90, color: Theme.colors.text.primary, fontSize: 14, lineHeight: 19, paddingTop: 12, paddingBottom: 9, textAlignVertical: 'top', includeFontPadding: false },
    composerState: { color: Theme.colors.primary, fontSize: 9, fontWeight: '800', textTransform: 'uppercase' },
    sendButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: Theme.colors.actionPrimary, alignItems: 'center', justifyContent: 'center' },
    sendButtonDisabled: { backgroundColor: Theme.colors.border.medium },
    dock: { paddingHorizontal: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle, backgroundColor: Theme.colors.canvas, flexDirection: 'row', alignItems: 'center', gap: 10 },
    dockCopy: { flex: 1, minHeight: 44, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 9 },
    dockLabel: { flex: 1, color: Theme.colors.text.secondary, fontSize: 11, lineHeight: 15, fontWeight: '700' },
    dockAction: { minHeight: 44, borderRadius: 8, paddingHorizontal: 15, backgroundColor: Theme.colors.actionPrimary, alignItems: 'center', justifyContent: 'center' },
    dockActionText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
});
