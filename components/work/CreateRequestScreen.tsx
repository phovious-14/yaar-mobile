import { BottomSheetBackdrop, BottomSheetModal, BottomSheetTextInput, BottomSheetView } from '@gorhom/bottom-sheet';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Camera, Check, ImagePlus, LocateFixed, MapPin, Mic, X, Zap, type LucideIcon } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Modal, StyleSheet, TouchableOpacity, View } from 'react-native';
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
import { useCreateInquiry } from '../../hooks/use-inquiries';
import { uploadInquiryAttachment, type VoiceTranscription } from '../../lib/api/inquiries';
import { captureCurrentDeliveryLocation, resolveDeliveryArea, type CapturedDeliveryLocation } from '../../lib/current-delivery-location';
import { logYaarEvent } from '../../lib/observability';
import { useToast } from '../providers/ToastProvider';
import { MotionPressable } from '../ui/Motion';
import { ChatBubble, ChatComposer, ChatHeader, ChatPromptChips, ChatThinkingIndicator } from './ChatUI';
import { ConversationTemplate } from './ScreenTemplates';
import VoiceRequestRecorder from './VoiceRequestRecorder';

type Urgency = 'normal' | 'urgent';

function LocationActivityModal({ visible, mode }: { visible: boolean; mode: 'current' | 'search' }) {
    const [stage, setStage] = useState(0);
    const pulse = useSharedValue(0.88);
    const glow = useSharedValue(0.5);
    const reduceMotion = useReducedMotion();
    const pulseStyle = useAnimatedStyle(() => ({ opacity: glow.value, transform: [{ scale: pulse.value }] }));
    const steps = mode === 'current'
        ? ['Checking location access', 'Reading GPS signal', 'Confirming delivery area']
        : ['Searching for the area', 'Checking map coordinates', 'Confirming delivery area'];

    useEffect(() => {
        if (!visible) {
            setStage(0);
            return;
        }
        const timers = [setTimeout(() => setStage(1), 850), setTimeout(() => setStage(2), 2_200)];
        if (!reduceMotion) {
            pulse.value = withRepeat(withSequence(withTiming(1.22, { duration: 850 }), withTiming(0.88, { duration: 850 })), -1);
            glow.value = withRepeat(withSequence(withTiming(0.08, { duration: 850 }), withTiming(0.5, { duration: 850 })), -1);
        }
        return () => {
            timers.forEach(clearTimeout);
            cancelAnimation(pulse);
            cancelAnimation(glow);
        };
    }, [glow, pulse, reduceMotion, visible]);

    return (
        <Modal transparent statusBarTranslucent animationType="fade" visible={visible}>
            <View style={styles.activityOverlay}>
                <View style={styles.locationActivity} accessibilityViewIsModal accessibilityLiveRegion="polite">
                    <View style={styles.locationVisual}>
                        <Animated.View style={[styles.locationPulse, pulseStyle]} />
                        <View style={styles.locationPin}><LocateFixed size={27} color={theme.colors.accent} /></View>
                    </View>
                    <Text style={styles.activityTitle}>{mode === 'current' ? 'Finding your location' : 'Finding delivery area'}</Text>
                    <Text style={styles.activityBody}>We’re matching a precise delivery point so nearby suppliers can respond accurately.</Text>
                    <View style={styles.locationSteps}>
                        {steps.map((label, index) => (
                            <View key={label} style={styles.locationStep}>
                                <View style={[styles.stepMarker, index < stage && styles.stepMarkerDone, index === stage && styles.stepMarkerActive]}>
                                    {index < stage ? <Check size={12} color="#FFFFFF" /> : index === stage ? <ActivityIndicator size={11} color={theme.colors.accent} /> : null}
                                </View>
                                <Text style={[styles.stepLabel, index === stage && styles.stepLabelActive]}>{label}</Text>
                            </View>
                        ))}
                    </View>
                    <Text style={styles.activityNote}>This usually takes only a few seconds.</Text>
                </View>
            </View>
        </Modal>
    );
}

export default function CreateRequestScreen({ standalone = false }: { standalone?: boolean }) {
    const router = useRouter();
    const { showToast } = useToast();
    const createMutation = useCreateInquiry();
    const [message, setMessage] = useState('');
    const [stagedRequirement, setStagedRequirement] = useState<string | null>(null);
    const [areaQuery, setAreaQuery] = useState('');
    const [deliveryLocation, setDeliveryLocation] = useState<CapturedDeliveryLocation | null>(null);
    const [urgency, setUrgency] = useState<Urgency>('normal');
    const [attachments, setAttachments] = useState<ImagePicker.ImagePickerAsset[]>([]);
    const [locating, setLocating] = useState(false);
    const [resolvingArea, setResolvingArea] = useState(false);
    const [audioState, setAudioState] = useState({ recording: false, transcribing: false });
    const [voiceInput, setVoiceInput] = useState<VoiceTranscription | null>(null);
    const [voiceRecorderVisible, setVoiceRecorderVisible] = useState(false);
    const requestIdentity = useRef<{ fingerprint: string; key: string } | null>(null);
    const attachmentSheetRef = useRef<BottomSheetModal>(null);
    const { recording, transcribing } = audioState;
    const cleanMessage = message.trim();
    const cleanLocation = deliveryLocation?.label.trim() || '';
    const gps = deliveryLocation?.gps || null;
    const hasRequirement = (stagedRequirement || cleanMessage).length >= 3;
    const hasLocation = cleanLocation.length >= 2 && Boolean(gps);
    const renderBackdrop = useCallback(
        (props: React.ComponentProps<typeof BottomSheetBackdrop>) => (
            <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} pressBehavior="close" />
        ),
        [],
    );

    const openAttachmentSheet = useCallback(() => {
        const keyboardOpen = Keyboard.isVisible();
        if (!keyboardOpen) {
            requestAnimationFrame(() => attachmentSheetRef.current?.present());
            return;
        }

        let opened = false;
        let subscription: ReturnType<typeof Keyboard.addListener> | null = null;
        let fallback: ReturnType<typeof setTimeout> | null = null;
        const present = () => {
            if (opened) return;
            opened = true;
            subscription?.remove();
            if (fallback) clearTimeout(fallback);
            requestAnimationFrame(() => attachmentSheetRef.current?.present());
        };

        subscription = Keyboard.addListener('keyboardDidHide', present);
        fallback = setTimeout(present, 800);
        Keyboard.dismiss();
    }, []);

    useEffect(() => {
        ImagePicker.getPendingResultAsync()
            .then(result => {
                if (result && 'canceled' in result && !result.canceled && result.assets?.length) {
                    setAttachments(current => [...current, ...result.assets].slice(0, 4));
                }
            })
            .catch(() => undefined);
    }, []);

    const handleVoiceResult = useCallback((result: VoiceTranscription) => {
        setVoiceInput(result);
        setMessage(result.parser_text);
    }, []);

    const handleAudioState = useCallback((state: { recording: boolean; transcribing: boolean }) => {
        setAudioState(state);
    }, []);

    const openVoiceRecorder = useCallback(() => {
        attachmentSheetRef.current?.dismiss();
        setTimeout(() => setVoiceRecorderVisible(true), 280);
    }, []);

    const useCurrentArea = async () => {
        try {
            setLocating(true);
            const currentLocation = await captureCurrentDeliveryLocation();
            setDeliveryLocation(currentLocation);
            attachmentSheetRef.current?.dismiss();
            void Haptics.selectionAsync().catch(() => undefined);
            logYaarEvent('delivery_area_autofilled', { source: 'current_position' });
        } catch (error: any) {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
            showToast({ message: error?.message || 'Could not read your current location.', type: 'error' });
        } finally {
            setLocating(false);
        }
    };

    const useSearchedArea = async () => {
        try {
            setResolvingArea(true);
            const area = await resolveDeliveryArea(areaQuery);
            setDeliveryLocation(area);
            attachmentSheetRef.current?.dismiss();
            Keyboard.dismiss();
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not find that delivery area.', type: 'error' });
        } finally {
            setResolvingArea(false);
        }
    };

    const addAttachment = async (source: 'camera' | 'library') => {
        try {
            const result = source === 'camera'
                ? await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.82 })
                : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.82, allowsMultipleSelection: true, selectionLimit: Math.max(1, 4 - attachments.length) });
            if (result.canceled) return;
            setAttachments(current => [...current, ...result.assets].slice(0, 4));
            void Haptics.selectionAsync().catch(() => undefined);
            logYaarEvent('product_photo_added', { source, count: result.assets.length });
        } catch {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
            showToast({ message: 'Could not attach this photo.', type: 'error' });
        }
    };

    const submit = async () => {
        if (!hasRequirement) {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
            showToast({ message: 'Tell the assistant what you need.', type: 'error' });
            return;
        }
        if (!stagedRequirement) {
            setStagedRequirement(cleanMessage);
            setMessage('');
            Keyboard.dismiss();
            return;
        }
        if (!hasLocation || !gps) {
            openAttachmentSheet();
            return;
        }
        try {
            const requestText = [stagedRequirement, cleanMessage].filter(Boolean).join(' ');
            const fingerprint = JSON.stringify([requestText, cleanLocation, gps.latitude, gps.longitude, urgency]);
            if (requestIdentity.current?.fingerprint !== fingerprint) {
                requestIdentity.current = { fingerprint, key: `app-${Date.now()}-${Math.random().toString(36).slice(2, 12)}` };
            }
            const inquiry = await createMutation.mutateAsync({
                message: requestText,
                location: cleanLocation,
                gps,
                urgency,
                idempotencyKey: requestIdentity.current.key,
                voiceInput,
            });
            const uploads = await Promise.allSettled(attachments.map(asset => uploadInquiryAttachment(inquiry.id, asset)));
            const failedUploads = uploads.filter(result => result.status === 'rejected').length;
            requestIdentity.current = null;
            setMessage('');
            setStagedRequirement(null);
            setDeliveryLocation(null);
            setAttachments([]);
            setVoiceInput(null);
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
            logYaarEvent('inquiry_created', { urgency, attachments: attachments.length - failedUploads });
            showToast({
                message: failedUploads
                    ? `Request created. ${failedUploads} photo${failedUploads === 1 ? '' : 's'} could not upload.`
                    : 'Request created. The assistant is checking the details.',
                type: failedUploads ? 'info' : 'success',
            });
            router.replace(`/buyer/request/${inquiry.id}` as any);
        } catch (error: any) {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
            if (error?.message !== 'RATE_LIMIT_SILENT') showToast({ message: error?.message || 'Could not create request', type: 'error' });
        }
    };

    return (
        <>
            <LocationActivityModal visible={locating || resolvingArea} mode={locating ? 'current' : 'search'} />
            {voiceRecorderVisible ? (
                <VoiceRequestRecorder
                    active={Boolean(voiceInput)}
                    autoStart
                    showAction={false}
                    onClose={() => setVoiceRecorderVisible(false)}
                    onResult={handleVoiceResult}
                    onStateChange={handleAudioState}
                />
            ) : null}
            <ConversationTemplate
            edges={standalone ? ['top', 'bottom'] : ['top']}
            keyboardAware
            header={<ChatHeader title="New sourcing request" subtitle="AI request assistant" onBack={standalone ? () => router.back() : undefined} />}
            contentContainerStyle={[styles.messages, !standalone && styles.tabMessages]}
            footer={
                <ChatComposer
                    value={message}
                    onChangeText={setMessage}
                    placeholder={stagedRequirement ? 'Add more details (optional)' : 'Describe product, quantity, and specs'}
                    onAttach={openAttachmentSheet}
                    onSend={submit}
                    sendDisabled={stagedRequirement ? !hasLocation : !hasRequirement}
                    loading={createMutation.isPending || transcribing}
                />
            }
        >
                        <ChatBubble meta="Now">
                            <Text style={styles.aiTitle}>What do you need sourced today?</Text>
                            <Text style={styles.aiBody}>Describe it naturally, or add clear product photos. I’ll ask only for missing specifications.</Text>
                        </ChatBubble>

                        {!stagedRequirement && !message && !attachments.length ? (
                            <ChatPromptChips
                                prompts={['500 SS hex bolts, M8 x 25 mm', 'Industrial safety gloves, 100 pairs', 'Upload a product photo and identify it']}
                                onSelect={setMessage}
                            />
                        ) : null}

                        {stagedRequirement ? (
                            <ChatBubble side="user" meta={voiceInput ? `Voice · ${voiceInput.language_code}` : 'Your requirement'}>
                                <Text style={styles.voiceTranscript}>{stagedRequirement}</Text>
                                <MotionPressable onPress={() => { setMessage(stagedRequirement); setStagedRequirement(null); }} style={styles.editRequirement}>
                                    <Text style={styles.editRequirementText}>Edit requirement</Text>
                                </MotionPressable>
                            </ChatBubble>
                        ) : null}

                        {attachments.length ? (
                            <ChatBubble side="user" meta={`${attachments.length} photo${attachments.length === 1 ? '' : 's'} attached`} style={styles.mediaBubble}>
                                <View style={styles.photoGrid}>
                                    {attachments.map((asset, index) => (
                                        <View key={`${asset.uri}-${index}`} style={styles.photoWrap}>
                                            <Image source={{ uri: asset.uri }} style={styles.photo} contentFit="cover" transition={120} />
                                            <TouchableOpacity accessibilityLabel="Remove photo" onPress={() => setAttachments(current => current.filter((_, itemIndex) => itemIndex !== index))} style={styles.removePhoto}>
                                                <X size={12} color="#FFFFFF" />
                                            </TouchableOpacity>
                                        </View>
                                    ))}
                                </View>
                            </ChatBubble>
                        ) : null}

                        {voiceInput && !stagedRequirement ? (
                            <ChatBubble side="user" meta={`Voice · ${voiceInput.language_code}`}>
                                <Text style={styles.voiceTranscript}>{voiceInput.transcript}</Text>
                                {voiceInput.translated_for_parser ? <Text style={styles.voiceTranslation}>Translated for accurate specification matching</Text> : null}
                            </ChatBubble>
                        ) : null}

                        {deliveryLocation ? (
                            <ChatBubble side="user" meta="Delivery location">
                                <View style={styles.locationBubble}>
                                    <MapPin size={17} color={theme.colors.accent} />
                                    <Text numberOfLines={2} style={styles.locationText}>{deliveryLocation.label}</Text>
                                    <Check size={15} color={theme.colors.success} />
                                </View>
                                <MotionPressable onPress={openAttachmentSheet} style={styles.editRequirement}>
                                    <Text style={styles.editRequirementText}>Change location</Text>
                                </MotionPressable>
                            </ChatBubble>
                        ) : null}

                        {stagedRequirement && !deliveryLocation ? (
                            <ChatBubble>
                                <Text style={styles.aiBody}>Where should suppliers deliver this? Use your current location or enter a delivery area.</Text>
                                <MotionPressable onPress={openAttachmentSheet} style={styles.locationPrompt}>
                                    <MapPin size={16} color={theme.colors.primary} />
                                    <Text style={styles.locationPromptText}>Add delivery area</Text>
                                </MotionPressable>
                            </ChatBubble>
                        ) : null}
                        {stagedRequirement && deliveryLocation ? (
                            <MotionPressable onPress={submit} disabled={createMutation.isPending} style={styles.confirmButton}>
                                <Text style={styles.confirmButtonText}>Create sourcing request</Text>
                            </MotionPressable>
                        ) : null}
                        {transcribing ? <ChatThinkingIndicator label="Understanding your voice request" /> : null}
                        {createMutation.isPending ? <ChatThinkingIndicator label="Creating your sourcing request" /> : null}
            </ConversationTemplate>

            <BottomSheetModal
                ref={attachmentSheetRef}
                enableDynamicSizing
                enablePanDownToClose
                backdropComponent={renderBackdrop}
                backgroundStyle={styles.sheetBackground}
                handleIndicatorStyle={styles.sheetHandle}
                keyboardBehavior="interactive"
                keyboardBlurBehavior="restore"
                enableBlurKeyboardOnGesture
                android_keyboardInputMode="adjustResize"
            >
                <BottomSheetView style={styles.attachmentSheet}>
                    <View style={styles.trayHeader}>
                        <View>
                            <Text style={styles.trayTitle}>Add to request</Text>
                            <Text style={styles.trayMeta}>{recording ? 'Recording · 30s max' : attachments.length ? `${attachments.length}/4 photos` : 'Photo, voice, or location'}</Text>
                        </View>
                    </View>
                    <View style={styles.mediaActions}>
                        <MediaAction icon={Camera} label="Camera" onPress={() => addAttachment('camera')} disabled={recording || transcribing} />
                        <MediaAction icon={ImagePlus} label="Photos" onPress={() => addAttachment('library')} disabled={recording || transcribing} />
                        <MediaAction icon={Mic} label="Voice" onPress={openVoiceRecorder} active={Boolean(voiceInput)} disabled={locating || recording || transcribing} />
                        <MediaAction icon={LocateFixed} label={locating ? 'Locating' : 'Location'} onPress={useCurrentArea} active={hasLocation} disabled={locating || recording || transcribing} />
                    </View>
                    <View style={styles.areaSection}>
                        <View style={styles.areaTitleRow}><MapPin size={16} color={theme.colors.primary} /><Text style={styles.areaTitle}>Delivery area</Text></View>
                        <Text style={styles.areaHint}>Use the delivery destination, which may be different from where you are now.</Text>
                        <View style={styles.areaInputRow}>
                            <BottomSheetTextInput value={areaQuery} onChangeText={setAreaQuery} placeholder="City, area, or PIN code" placeholderTextColor={theme.colors.text.dim} returnKeyType="search" onSubmitEditing={useSearchedArea} style={styles.areaInput} />
                            <MotionPressable accessibilityLabel="Find delivery area" onPress={useSearchedArea} disabled={resolvingArea || areaQuery.trim().length < 3} style={styles.areaSearchButton}>
                                <Text style={styles.areaSearchText}>{resolvingArea ? 'Finding' : 'Use area'}</Text>
                            </MotionPressable>
                        </View>
                    </View>
                    <View style={styles.urgencyRow}>
                        <View style={styles.urgencyLabel}><Zap size={14} color={theme.colors.text.dim} /><Text style={styles.urgencyText}>Priority</Text></View>
                        {(['normal', 'urgent'] as Urgency[]).map(value => (
                            <MotionPressable key={value} onPress={() => setUrgency(value)} style={[styles.urgencyChoice, urgency === value && styles.urgencyChoiceActive]}>
                                <Text style={[styles.urgencyChoiceText, urgency === value && styles.urgencyChoiceTextActive]}>{value === 'normal' ? 'Standard' : 'Urgent'}</Text>
                            </MotionPressable>
                        ))}
                    </View>
                </BottomSheetView>
            </BottomSheetModal>
        </>
    );
}

function MediaAction({
    icon: Icon,
    label,
    onPress,
    active,
    disabled,
}: {
    icon: LucideIcon;
    label: string;
    onPress: () => void;
    active?: boolean;
    disabled?: boolean;
}) {
    return (
        <MotionPressable disabled={disabled} onPress={onPress} style={[styles.mediaAction, active && styles.mediaActionActive]}>
            <View style={[styles.mediaActionIcon, active && styles.mediaActionIconActive]}>
                <Icon size={19} color={active ? theme.colors.accent : theme.colors.text.primary} />
            </View>
            <Text numberOfLines={1} style={styles.mediaActionText}>{label}</Text>
        </MotionPressable>
    );
}

const styles = StyleSheet.create({
    messages: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 8 },
    tabMessages: { paddingBottom: 88 },
    aiTitle: { color: theme.colors.text.primary, fontSize: 17, lineHeight: 22, fontWeight: '800', marginBottom: 5 },
    aiBody: { color: theme.colors.text.secondary, fontSize: 13, lineHeight: 19, fontWeight: '500' },
    mediaBubble: { maxWidth: '92%' },
    photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
    photoWrap: { width: 78, height: 78, borderRadius: 7, overflow: 'hidden', backgroundColor: theme.colors.elevated },
    photo: { width: '100%', height: '100%' },
    removePhoto: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(0,0,0,0.72)', alignItems: 'center', justifyContent: 'center' },
    locationBubble: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    locationText: { flex: 1, color: theme.colors.text.primary, fontSize: 12, lineHeight: 17, fontWeight: '700' },
    voiceTranscript: { color: theme.colors.text.primary, fontSize: 13, lineHeight: 19, fontWeight: '700' },
    voiceTranslation: { color: theme.colors.text.dim, fontSize: 10, lineHeight: 15, fontWeight: '600', marginTop: 6 },
    editRequirement: { marginTop: 8, alignSelf: 'flex-end' },
    editRequirementText: { color: theme.colors.primary, fontSize: 12, fontWeight: '700' },
    locationPrompt: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
    locationPromptText: { color: theme.colors.primary, fontSize: 13, fontWeight: '800' },
    confirmButton: { alignSelf: 'flex-end', minHeight: 46, justifyContent: 'center', paddingHorizontal: 18, borderRadius: 8, backgroundColor: theme.colors.actionPrimary, marginBottom: 14 },
    confirmButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
    sheetBackground: { backgroundColor: theme.colors.canvas, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
    sheetHandle: { backgroundColor: theme.colors.border.medium, width: 36 },
    attachmentSheet: { paddingHorizontal: 16, paddingBottom: 24 },
    trayHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
    trayTitle: { color: theme.colors.text.primary, fontSize: 17, lineHeight: 22, fontWeight: '800' },
    trayMeta: { color: theme.colors.text.dim, fontSize: 11, lineHeight: 16, fontWeight: '600', marginTop: 2 },
    mediaActions: { flexDirection: 'row', gap: 8 },
    mediaAction: { flex: 1, minWidth: 0, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: theme.colors.border.subtle, alignItems: 'center', gap: 5 },
    mediaActionActive: { borderColor: theme.colors.accent, backgroundColor: theme.colors.accentSoft },
    mediaActionIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: theme.colors.elevated, alignItems: 'center', justifyContent: 'center' },
    mediaActionIconActive: { backgroundColor: '#FFFFFF' },
    mediaActionText: { color: theme.colors.text.secondary, fontSize: 10, fontWeight: '700' },
    areaSection: { borderTopWidth: 1, borderTopColor: theme.colors.border.subtle, marginTop: 16, paddingTop: 14 },
    areaTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    areaTitle: { color: theme.colors.text.primary, fontSize: 14, fontWeight: '800' },
    areaHint: { color: theme.colors.text.muted, fontSize: 12, lineHeight: 17, marginTop: 5, marginBottom: 10 },
    areaInputRow: { flexDirection: 'row', gap: 8 },
    areaInput: { flex: 1, minWidth: 0, height: 46, borderRadius: 8, borderWidth: 1, borderColor: theme.colors.border.default, paddingHorizontal: 12, color: theme.colors.text.primary, backgroundColor: theme.colors.card, fontFamily: theme.typography.fontFamily.sans, fontSize: 13 },
    areaSearchButton: { minWidth: 84, minHeight: 46, borderRadius: 8, backgroundColor: theme.colors.primarySoft, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
    areaSearchText: { color: theme.colors.primary, fontSize: 12, fontWeight: '800' },
    urgencyRow: { minHeight: 42, borderTopWidth: 1, borderTopColor: theme.colors.border.subtle, marginTop: 10, paddingTop: 10, flexDirection: 'row', alignItems: 'center', gap: 7 },
    urgencyLabel: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
    urgencyText: { color: theme.colors.text.muted, fontSize: 11, fontWeight: '700' },
    urgencyChoice: { minHeight: 34, borderRadius: 7, borderWidth: 1, borderColor: theme.colors.border.default, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
    urgencyChoiceActive: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primarySoft },
    urgencyChoiceText: { color: theme.colors.text.muted, fontSize: 11, fontWeight: '800' },
    urgencyChoiceTextActive: { color: theme.colors.primary },
    activityOverlay: { flex: 1, backgroundColor: 'rgba(17,20,24,0.54)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
    locationActivity: { width: 340, maxWidth: '100%', backgroundColor: theme.colors.canvas, borderRadius: 12, borderWidth: 1, borderColor: theme.colors.border.subtle, paddingHorizontal: 22, paddingVertical: 26, alignItems: 'center' },
    locationVisual: { width: 78, height: 78, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
    locationPulse: { position: 'absolute', width: 62, height: 62, borderRadius: 31, backgroundColor: theme.colors.accentSoft, borderWidth: 1, borderColor: theme.colors.accent },
    locationPin: { width: 56, height: 56, borderRadius: 28, backgroundColor: theme.colors.accentSoft, borderWidth: 1, borderColor: 'rgba(8,127,140,0.24)', alignItems: 'center', justifyContent: 'center' },
    activityTitle: { color: theme.colors.text.primary, fontSize: 19, lineHeight: 24, fontWeight: '800', textAlign: 'center' },
    activityBody: { color: theme.colors.text.secondary, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 7, maxWidth: 290 },
    locationSteps: { alignSelf: 'stretch', marginTop: 20, gap: 11 },
    locationStep: { minHeight: 24, flexDirection: 'row', alignItems: 'center', gap: 10 },
    stepMarker: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: theme.colors.border.medium, backgroundColor: theme.colors.card, alignItems: 'center', justifyContent: 'center' },
    stepMarkerActive: { borderColor: theme.colors.accent, backgroundColor: theme.colors.accentSoft },
    stepMarkerDone: { borderColor: theme.colors.success, backgroundColor: theme.colors.success },
    stepLabel: { color: theme.colors.text.dim, fontSize: 12, lineHeight: 17, fontWeight: '600' },
    stepLabelActive: { color: theme.colors.text.primary, fontWeight: '800' },
    activityNote: { color: theme.colors.text.dim, fontSize: 11, lineHeight: 16, marginTop: 18 },
});
