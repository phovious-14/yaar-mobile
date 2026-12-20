import * as Haptics from 'expo-haptics';
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { File } from 'expo-file-system';
import { Mic, Square } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import Animated, {
    cancelAnimation,
    useAnimatedStyle,
    useReducedMotion,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';

import theme from '../../constants/Theme';
import { transcribeInquiryAudio, type VoiceTranscription } from '../../lib/api/inquiries';
import { logYaarEvent } from '../../lib/observability';
import { useToast } from '../providers/ToastProvider';
import { MotionPressable } from '../ui/Motion';

type RecorderState = {
    recording: boolean;
    transcribing: boolean;
};

const MIN_RECORDING_DURATION_MS = 1_200;
const MIN_RECORDING_BYTES = 8_000;

function WaveBar({ level, index, processing }: { level: number; index: number; processing: boolean }) {
    const height = useSharedValue(7);
    const reduceMotion = useReducedMotion();
    const shape = 0.3 + 0.7 * Math.abs(Math.sin(index * 1.13));
    const style = useAnimatedStyle(() => ({ height: height.value }));

    useEffect(() => {
        cancelAnimation(height);
        if (processing) {
            const low = 7 + (index % 3) * 3;
            const high = 19 + shape * 25;
            height.value = reduceMotion
                ? 14
                : withRepeat(
                    withSequence(
                        withTiming(high, { duration: 360 + (index % 4) * 55 }),
                        withTiming(low, { duration: 360 + ((index + 2) % 4) * 55 }),
                    ),
                    -1,
                    true,
                );
            return () => cancelAnimation(height);
        }
        height.value = withTiming(7 + level * shape * 55, { duration: reduceMotion ? 0 : 110 });
        return () => cancelAnimation(height);
    }, [height, index, level, processing, reduceMotion, shape]);

    return <Animated.View style={[styles.waveBar, style]} />;
}

function PulseRing({ active }: { active: boolean }) {
    const scale = useSharedValue(0.9);
    const opacity = useSharedValue(0.38);
    const reduceMotion = useReducedMotion();
    const style = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ scale: scale.value }] }));

    useEffect(() => {
        if (!active || reduceMotion) return;
        scale.value = withRepeat(withTiming(1.45, { duration: 950 }), -1, false);
        opacity.value = withRepeat(withTiming(0, { duration: 950 }), -1, false);
        return () => {
            cancelAnimation(scale);
            cancelAnimation(opacity);
        };
    }, [active, opacity, reduceMotion, scale]);

    return <Animated.View pointerEvents="none" style={[styles.pulseRing, style]} />;
}

async function waitForFinalizedRecording(uri: string): Promise<number> {
    let previousSize = -1;
    for (const delay of [0, 100, 250, 500]) {
        if (delay) await new Promise(resolve => setTimeout(resolve, delay));
        const size = new File(uri).size;
        if (size > 0 && size === previousSize) return size;
        previousSize = size;
    }
    return Math.max(previousSize, 0);
}

export default function VoiceRequestRecorder({
    disabled,
    active,
    autoStart = false,
    showAction = true,
    onClose,
    onResult,
    onStateChange,
}: {
    disabled?: boolean;
    active?: boolean;
    autoStart?: boolean;
    showAction?: boolean;
    onClose?: () => void;
    onResult: (result: VoiceTranscription) => void;
    onStateChange: (state: RecorderState) => void;
}) {
    const { showToast } = useToast();
    const recordingResultUri = useRef<string | null>(null);
    const recordingStartedAt = useRef<number | null>(null);
    const audioRecorder = useAudioRecorder(
        { ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true },
        status => {
            if (status.url) recordingResultUri.current = status.url;
        },
    );
    const recordingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const finishing = useRef(false);
    const [preparing, setPreparing] = useState(false);
    const [recording, setRecording] = useState(false);
    const [transcribing, setTranscribing] = useState(false);
    const [durationMillis, setDurationMillis] = useState(0);
    const [metering, setMetering] = useState<number | undefined>();

    useEffect(() => {
        onStateChange({ recording, transcribing });
    }, [onStateChange, recording, transcribing]);

    useEffect(() => () => {
        if (recordingTimer.current) clearTimeout(recordingTimer.current);
    }, []);

    useEffect(() => {
        if (!recording) return;
        const readStatus = () => {
            try {
                const status = audioRecorder.getStatus();
                setDurationMillis(status.durationMillis);
                setMetering(status.metering);
            } catch {
                // The SDK 54 recorder can briefly release its shared object during transitions.
            }
        };
        readStatus();
        const statusTimer = setInterval(readStatus, 120);
        return () => clearInterval(statusTimer);
    }, [audioRecorder, recording]);

    const finishRecording = useCallback(async () => {
        if (finishing.current) return;
        finishing.current = true;
        if (recordingTimer.current) {
            clearTimeout(recordingTimer.current);
            recordingTimer.current = null;
        }
        try {
            const finalDurationMillis = Math.max(durationMillis, recordingStartedAt.current ? Date.now() - recordingStartedAt.current : 0);
            await audioRecorder.stop();
            setRecording(false);
            await new Promise(resolve => setTimeout(resolve, 80));
            let uri = recordingResultUri.current;
            if (!uri) {
                try {
                    uri = audioRecorder.uri;
                } catch {
                    uri = null;
                }
            }
            if (!uri) {
                showToast({ message: 'Hold for a moment and describe what you need.', type: 'info' });
                return;
            }
            if (finalDurationMillis < MIN_RECORDING_DURATION_MS) {
                showToast({ message: 'Record for at least 2 seconds so the voice note is clear.', type: 'info' });
                return;
            }
            const sizeBytes = await waitForFinalizedRecording(uri);
            if (sizeBytes < MIN_RECORDING_BYTES) {
                logYaarEvent('voice_rfq_recording_invalid', { duration_ms: finalDurationMillis, size_bytes: sizeBytes });
                showToast({ message: 'The recording was too short or empty. Please record it again.', type: 'error' });
                return;
            }
            setTranscribing(true);
            const result = await transcribeInquiryAudio(uri, { durationMillis: finalDurationMillis, sizeBytes });
            onResult(result);
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
            showToast({ message: 'Voice note is ready. Review the text before sending.', type: 'success' });
        } catch (error: any) {
            setRecording(false);
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
            showToast({ message: error?.message || 'Could not understand this voice note.', type: 'error' });
        } finally {
            setTranscribing(false);
            await setAudioModeAsync({ allowsRecording: false }).catch(() => undefined);
            finishing.current = false;
            onClose?.();
        }
    }, [audioRecorder, durationMillis, onClose, onResult, showToast]);

    const startRecording = useCallback(async () => {
        setPreparing(true);
        try {
            const permission = await AudioModule.requestRecordingPermissionsAsync();
            if (!permission.granted) {
                setPreparing(false);
                showToast({ message: 'Microphone access is needed to record a voice request.', type: 'error' });
                onClose?.();
                return;
            }
            await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
            recordingResultUri.current = null;
            recordingStartedAt.current = null;
            setDurationMillis(0);
            setMetering(undefined);
            await audioRecorder.prepareToRecordAsync();
            audioRecorder.record();
            recordingStartedAt.current = Date.now();
            setRecording(true);
            setPreparing(false);
            recordingTimer.current = setTimeout(() => void finishRecording(), 30_000);
            void Haptics.selectionAsync().catch(() => undefined);
            logYaarEvent('voice_rfq_recording_started');
        } catch (error: any) {
            setPreparing(false);
            setRecording(false);
            await setAudioModeAsync({ allowsRecording: false }).catch(() => undefined);
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
            showToast({ message: error?.message || 'Could not start voice recording.', type: 'error' });
            onClose?.();
        }
    }, [audioRecorder, finishRecording, onClose, showToast]);

    const autoStarted = useRef(false);
    useEffect(() => {
        if (!autoStart || autoStarted.current) return;
        autoStarted.current = true;
        void startRecording();
    }, [autoStart, startRecording]);

    const isActive = recording || transcribing || active;
    const audioLevel = typeof metering === 'number'
        ? Math.max(0.08, Math.min(1, (metering + 55) / 55))
        : 0.08;
    return (
        <>
            {showAction ? (
                <MotionPressable disabled={disabled || preparing || transcribing} onPress={recording ? finishRecording : startRecording} style={[styles.action, isActive && styles.actionActive]}>
                    <View style={[styles.icon, isActive && styles.iconActive]}>
                        {recording ? <Square size={19} color={theme.colors.accent} /> : <Mic size={19} color={isActive ? theme.colors.accent : theme.colors.text.primary} />}
                    </View>
                    <Text numberOfLines={1} style={styles.label}>{transcribing ? 'Processing' : preparing ? 'Starting' : recording ? 'Recording' : 'Voice'}</Text>
                </MotionPressable>
            ) : null}
            <Modal transparent animationType="fade" statusBarTranslucent visible={preparing || recording || transcribing} onRequestClose={() => { if (recording) void finishRecording(); else onClose?.(); }}>
                <View style={styles.overlay}>
                    <View style={styles.recordingPanel} accessibilityViewIsModal accessibilityLiveRegion="polite">
                        <View style={styles.recordingIconWrap}>
                            <PulseRing active={recording} />
                            <View style={styles.recordingIcon}>
                                {preparing ? <ActivityIndicator color={theme.colors.primary} /> : <Mic size={26} color={theme.colors.primary} />}
                            </View>
                        </View>
                        <Text style={styles.recordingTitle}>{transcribing ? 'Understanding your request' : preparing ? 'Starting microphone' : 'Listening to your request'}</Text>
                        <Text style={styles.recordingHint}>{transcribing ? 'Turning your voice into editable request details' : preparing ? 'Checking microphone access and audio quality' : 'Describe the product, quantity, and important specifications'}</Text>
                        <View style={styles.waveform} accessibilityLabel={transcribing ? 'Processing voice note' : 'Live microphone level'}>
                            {Array.from({ length: 19 }, (_, index) => <WaveBar key={index} index={index} level={preparing ? 0.08 : audioLevel} processing={transcribing} />)}
                        </View>
                        <Text style={styles.timer}>{transcribing ? 'Creating transcript…' : preparing ? 'Getting ready…' : `${Math.ceil(durationMillis / 1000)} / 30 sec`}</Text>
                        {recording ? (
                            <MotionPressable onPress={finishRecording} style={styles.stopButton} accessibilityLabel="Stop recording">
                                <Square size={16} fill="#FFFFFF" color="#FFFFFF" />
                                <Text style={styles.stopLabel}>Stop recording</Text>
                            </MotionPressable>
                        ) : null}
                    </View>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    action: { flex: 1, minWidth: 0, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: theme.colors.border.subtle, alignItems: 'center' as const, gap: 5 },
    actionActive: { borderColor: theme.colors.accent, backgroundColor: theme.colors.accentSoft },
    icon: { width: 34, height: 34, borderRadius: 17, backgroundColor: theme.colors.elevated, alignItems: 'center' as const, justifyContent: 'center' as const },
    iconActive: { backgroundColor: '#FFFFFF' },
    label: { color: theme.colors.text.secondary, fontSize: 10, fontWeight: '700' as const },
    overlay: { flex: 1, backgroundColor: 'rgba(17,20,24,0.54)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
    recordingPanel: { width: 340, maxWidth: '100%', backgroundColor: theme.colors.canvas, borderRadius: 12, paddingHorizontal: 22, paddingVertical: 26, alignItems: 'center', borderWidth: 1, borderColor: theme.colors.border.subtle },
    recordingIconWrap: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
    pulseRing: { position: 'absolute', width: 54, height: 54, borderRadius: 27, backgroundColor: theme.colors.primarySoft, borderWidth: 1, borderColor: theme.colors.primary },
    recordingIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: theme.colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
    recordingTitle: { color: theme.colors.text.primary, fontSize: 19, lineHeight: 24, fontWeight: '800', textAlign: 'center' },
    recordingHint: { color: theme.colors.text.secondary, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 7 },
    waveform: { height: 76, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, marginTop: 16 },
    waveBar: { width: 4, borderRadius: 3, backgroundColor: theme.colors.primary },
    timer: { color: theme.colors.text.muted, fontSize: 12, fontWeight: '700', marginBottom: 18 },
    stopButton: { minHeight: 48, borderRadius: 8, paddingHorizontal: 18, backgroundColor: theme.colors.actionPrimary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
    stopLabel: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
