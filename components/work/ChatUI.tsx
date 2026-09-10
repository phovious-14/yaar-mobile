import { ArrowLeft, Mic, Paperclip, Send } from 'lucide-react-native';
import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';

import Theme from '../../constants/Theme';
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
                <TouchableOpacity accessibilityLabel="Go back" onPress={onBack} style={styles.headerButton}>
                    <ArrowLeft size={22} color={Theme.colors.text.primary} />
                </TouchableOpacity>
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
        <View style={[styles.bubbleRow, assistant ? styles.bubbleRowAssistant : styles.bubbleRowUser]}>
            {assistant ? <BrandLogo size={34} style={{ borderRadius: 17, marginTop: 4 }} /> : null}
            <View style={[styles.bubble, assistant ? styles.assistantBubble : styles.userBubble, style]}>
                {children}
                {meta ? <Text style={[styles.bubbleMeta, !assistant && styles.bubbleMetaUser]}>{meta}</Text> : null}
            </View>
        </View>
    );
}

export function ChatPanel({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
    return <View style={[styles.panel, style]}>{children}</View>;
}

export function ChatProgress({
    steps,
}: {
    steps: { label: string; complete?: boolean; active?: boolean }[];
}) {
    return (
        <View style={styles.progress}>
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
        </View>
    );
}

export function ChatComposer({
    value,
    onChangeText,
    placeholder,
    onSend,
    onAttach,
    disabled,
    loading,
}: {
    value: string;
    onChangeText: (value: string) => void;
    placeholder: string;
    onSend: () => void;
    onAttach?: () => void;
    disabled?: boolean;
    loading?: boolean;
}) {
    return (
        <View style={styles.composer}>
            {onAttach ? (
                <TouchableOpacity accessibilityLabel="Add attachment" onPress={onAttach} style={styles.composerIcon}>
                    <Paperclip size={20} color={Theme.colors.text.secondary} />
                </TouchableOpacity>
            ) : null}
            <View style={styles.composerInputWrap}>
                <TextInput
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={Theme.colors.text.dim}
                    editable={!disabled && !loading}
                    multiline
                    style={styles.composerInput}
                />
                {!value.trim() ? <Mic size={19} color={Theme.colors.text.dim} /> : null}
            </View>
            <TouchableOpacity
                accessibilityLabel="Send"
                disabled={disabled || loading}
                onPress={onSend}
                style={[styles.sendButton, (disabled || loading) && styles.sendButtonDisabled]}
            >
                {loading ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Send size={19} color="#FFFFFF" />}
            </TouchableOpacity>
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
                <TouchableOpacity disabled={loading} onPress={onPress} style={styles.dockAction}>
                    {loading ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.dockActionText}>{actionLabel}</Text>}
                </TouchableOpacity>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        minHeight: 72,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: Theme.colors.border.subtle,
        backgroundColor: Theme.colors.canvas,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    headerButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
    headerCopy: { flex: 1, minWidth: 0 },
    headerTitle: { color: Theme.colors.text.primary, fontSize: 17, lineHeight: 22, fontWeight: '800' },
    headerSubtitle: { color: Theme.colors.text.muted, fontSize: 11, lineHeight: 16, marginTop: 1, fontWeight: '600' },
    headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    bubbleRow: { width: '100%', flexDirection: 'row', alignItems: 'flex-start', gap: 9, marginBottom: 14 },
    bubbleRowAssistant: { justifyContent: 'flex-start' },
    bubbleRowUser: { justifyContent: 'flex-end', paddingLeft: 44 },
    bubble: { maxWidth: '84%', borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12 },
    assistantBubble: { backgroundColor: Theme.colors.card, borderColor: Theme.colors.border.subtle, borderRadius: 8 },
    userBubble: { backgroundColor: Theme.colors.primarySoft, borderColor: 'rgba(244,81,30,0.16)', borderRadius: 8 },
    bubbleMeta: { color: Theme.colors.text.dim, fontSize: 10, marginTop: 8, fontWeight: '500' },
    bubbleMetaUser: { textAlign: 'right' },
    panel: { backgroundColor: Theme.colors.card, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, overflow: 'hidden', marginBottom: 16 },
    progress: { flexDirection: 'row', alignItems: 'flex-start', marginHorizontal: 4, marginBottom: 20 },
    progressStep: { width: 54, alignItems: 'center' },
    progressDot: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
    progressCheck: { color: '#FFFFFF', fontWeight: '900', fontSize: 12 },
    progressNumber: { fontWeight: '800', fontSize: 10 },
    progressLabel: { color: Theme.colors.text.dim, fontSize: 9, lineHeight: 12, textAlign: 'center', marginTop: 6, fontWeight: '700' },
    progressLabelActive: { color: Theme.colors.text.primary },
    progressLine: { flex: 1, height: 2, marginTop: 13 },
    composer: { paddingHorizontal: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle, backgroundColor: Theme.colors.canvas, flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
    composerIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: Theme.colors.elevated, alignItems: 'center', justifyContent: 'center' },
    composerInputWrap: { flex: 1, minHeight: 44, maxHeight: 104, paddingHorizontal: 14, borderWidth: 1, borderColor: Theme.colors.border.default, borderRadius: 22, backgroundColor: Theme.colors.card, flexDirection: 'row', alignItems: 'center', gap: 8 },
    composerInput: { flex: 1, minHeight: 42, maxHeight: 98, color: Theme.colors.text.primary, fontSize: 14, lineHeight: 19, paddingVertical: 10, textAlignVertical: 'center' },
    sendButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: Theme.colors.primary, alignItems: 'center', justifyContent: 'center' },
    sendButtonDisabled: { backgroundColor: Theme.colors.border.medium },
    dock: { paddingHorizontal: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle, backgroundColor: Theme.colors.canvas, flexDirection: 'row', alignItems: 'center', gap: 10 },
    dockCopy: { flex: 1, minHeight: 44, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 9 },
    dockLabel: { flex: 1, color: Theme.colors.text.secondary, fontSize: 11, lineHeight: 15, fontWeight: '700' },
    dockAction: { minHeight: 44, borderRadius: 8, paddingHorizontal: 15, backgroundColor: Theme.colors.primary, alignItems: 'center', justifyContent: 'center' },
    dockActionText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
});
