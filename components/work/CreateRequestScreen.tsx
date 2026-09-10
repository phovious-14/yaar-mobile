import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Camera, Check, ImagePlus, LocateFixed, MapPin, X, Zap } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import theme from '../../constants/Theme';
import { useCreateInquiry } from '../../hooks/use-inquiries';
import { uploadInquiryAttachment } from '../../lib/api/inquiries';
import { captureCurrentDeliveryLocation, type CapturedDeliveryLocation } from '../../lib/current-delivery-location';
import { logYaarEvent } from '../../lib/observability';
import { useToast } from '../providers/ToastProvider';
import { ChatBubble, ChatComposer, ChatHeader, ChatPanel } from './ChatUI';
import { Screen } from './DesignSystem';

type Urgency = 'normal' | 'urgent';

export default function CreateRequestScreen({ standalone = false }: { standalone?: boolean }) {
    const router = useRouter();
    const { showToast } = useToast();
    const createMutation = useCreateInquiry();
    const [message, setMessage] = useState('');
    const [deliveryLocation, setDeliveryLocation] = useState<CapturedDeliveryLocation | null>(null);
    const [urgency, setUrgency] = useState<Urgency>('normal');
    const [attachments, setAttachments] = useState<ImagePicker.ImagePickerAsset[]>([]);
    const [locating, setLocating] = useState(false);
    const [mediaOpen, setMediaOpen] = useState(true);
    const requestIdentity = useRef<{ fingerprint: string; key: string } | null>(null);
    const cleanMessage = message.trim();
    const cleanLocation = deliveryLocation?.label.trim() || '';
    const gps = deliveryLocation?.gps || null;
    const hasRequirement = cleanMessage.length >= 3;
    const hasLocation = cleanLocation.length >= 2 && Boolean(gps);

    useEffect(() => {
        ImagePicker.getPendingResultAsync()
            .then(result => {
                if (result && 'canceled' in result && !result.canceled && result.assets?.length) {
                    setAttachments(current => [...current, ...result.assets].slice(0, 4));
                }
            })
            .catch(() => undefined);
    }, []);

    const useCurrentArea = async () => {
        try {
            setLocating(true);
            const currentLocation = await captureCurrentDeliveryLocation();
            setDeliveryLocation(currentLocation);
            await Haptics.selectionAsync();
            logYaarEvent('delivery_area_autofilled', { source: 'current_position' });
        } catch (error: any) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            showToast({ message: error?.message || 'Could not read your current location.', type: 'error' });
        } finally {
            setLocating(false);
        }
    };

    const addAttachment = async (source: 'camera' | 'library') => {
        try {
            const result = source === 'camera'
                ? await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.82 })
                : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.82, allowsMultipleSelection: true, selectionLimit: Math.max(1, 4 - attachments.length) });
            if (result.canceled) return;
            setAttachments(current => [...current, ...result.assets].slice(0, 4));
            await Haptics.selectionAsync();
            logYaarEvent('product_photo_added', { source, count: result.assets.length });
        } catch {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            showToast({ message: 'Could not attach this photo.', type: 'error' });
        }
    };

    const submit = async () => {
        if (!hasRequirement) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            showToast({ message: 'Tell the assistant what you need.', type: 'error' });
            return;
        }
        if (!hasLocation || !gps) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            setMediaOpen(true);
            showToast({ message: 'Add your current delivery location before sending.', type: 'error' });
            return;
        }
        try {
            const fingerprint = JSON.stringify([cleanMessage, cleanLocation, gps.latitude, gps.longitude, urgency]);
            if (requestIdentity.current?.fingerprint !== fingerprint) {
                requestIdentity.current = { fingerprint, key: `app-${Date.now()}-${Math.random().toString(36).slice(2, 12)}` };
            }
            const inquiry = await createMutation.mutateAsync({
                message: cleanMessage,
                location: cleanLocation,
                gps,
                urgency,
                idempotencyKey: requestIdentity.current.key,
            });
            const uploads = await Promise.allSettled(attachments.map(asset => uploadInquiryAttachment(inquiry.id, asset)));
            const failedUploads = uploads.filter(result => result.status === 'rejected').length;
            requestIdentity.current = null;
            setMessage('');
            setDeliveryLocation(null);
            setAttachments([]);
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            logYaarEvent('inquiry_created', { urgency, attachments: attachments.length - failedUploads });
            showToast({
                message: failedUploads
                    ? `Request created. ${failedUploads} photo${failedUploads === 1 ? '' : 's'} could not upload.`
                    : 'Request created. The assistant is checking the details.',
                type: failedUploads ? 'info' : 'success',
            });
            router.replace(`/buyer/request/${inquiry.id}` as any);
        } catch (error: any) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            if (error?.message !== 'RATE_LIMIT_SILENT') showToast({ message: error?.message || 'Could not create request', type: 'error' });
        }
    };

    return (
        <Screen>
            <StatusBar style="dark" />
            <SafeAreaView style={styles.safeArea} edges={standalone ? ['top', 'bottom'] : ['top']}>
                <ChatHeader title="New sourcing request" subtitle="AI request assistant" onBack={standalone ? () => router.back() : undefined} />
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
                    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.messages, !standalone && styles.tabMessages]}>
                        <ChatBubble meta="Now">
                            <Text style={styles.aiTitle}>What do you need sourced today?</Text>
                            <Text style={styles.aiBody}>Describe it naturally, or add clear product photos. I’ll ask only for missing specifications.</Text>
                        </ChatBubble>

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

                        {deliveryLocation ? (
                            <ChatBubble side="user" meta="Delivery location">
                                <View style={styles.locationBubble}>
                                    <MapPin size={17} color={theme.colors.accent} />
                                    <Text numberOfLines={2} style={styles.locationText}>{deliveryLocation.label}</Text>
                                    <Check size={15} color={theme.colors.success} />
                                </View>
                            </ChatBubble>
                        ) : null}

                        <ChatBubble>
                            <Text style={styles.aiBody}>Add a delivery location so I can match suppliers inside their service radius.</Text>
                        </ChatBubble>
                    </ScrollView>

                    {mediaOpen ? (
                        <ChatPanel style={styles.mediaTray}>
                            <View style={styles.trayHeader}>
                                <Text style={styles.trayTitle}>Add to request</Text>
                                <Text style={styles.trayMeta}>{attachments.length}/4 photos</Text>
                            </View>
                            <View style={styles.mediaActions}>
                                <MediaAction icon={Camera} label="Camera" onPress={() => addAttachment('camera')} />
                                <MediaAction icon={ImagePlus} label="Photos" onPress={() => addAttachment('library')} />
                                <MediaAction icon={LocateFixed} label={locating ? 'Locating' : 'Location'} onPress={useCurrentArea} active={hasLocation} disabled={locating} />
                            </View>
                            <View style={styles.urgencyRow}>
                                <View style={styles.urgencyLabel}><Zap size={14} color={theme.colors.text.dim} /><Text style={styles.urgencyText}>Priority</Text></View>
                                {(['normal', 'urgent'] as Urgency[]).map(value => (
                                    <TouchableOpacity key={value} onPress={() => setUrgency(value)} style={[styles.urgencyChoice, urgency === value && styles.urgencyChoiceActive]}>
                                        <Text style={[styles.urgencyChoiceText, urgency === value && styles.urgencyChoiceTextActive]}>{value === 'normal' ? 'Standard' : 'Urgent'}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </ChatPanel>
                    ) : null}

                    <ChatComposer
                        value={message}
                        onChangeText={setMessage}
                        placeholder="Describe product, quantity, and specs"
                        onAttach={() => setMediaOpen(value => !value)}
                        onSend={submit}
                        disabled={!hasRequirement}
                        loading={createMutation.isPending}
                    />
                </KeyboardAvoidingView>
            </SafeAreaView>
        </Screen>
    );
}

function MediaAction({
    icon: Icon,
    label,
    onPress,
    active,
    disabled,
}: {
    icon: typeof Camera;
    label: string;
    onPress: () => void;
    active?: boolean;
    disabled?: boolean;
}) {
    return (
        <TouchableOpacity disabled={disabled} onPress={onPress} style={[styles.mediaAction, active && styles.mediaActionActive]}>
            <View style={[styles.mediaActionIcon, active && styles.mediaActionIconActive]}>
                <Icon size={19} color={active ? theme.colors.accent : theme.colors.text.primary} />
            </View>
            <Text numberOfLines={1} style={styles.mediaActionText}>{label}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1 },
    flex: { flex: 1 },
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
    mediaTray: { marginHorizontal: 12, marginBottom: 0, padding: 12, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
    trayHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
    trayTitle: { color: theme.colors.text.primary, fontSize: 12, fontWeight: '800' },
    trayMeta: { color: theme.colors.text.dim, fontSize: 10, fontWeight: '700' },
    mediaActions: { flexDirection: 'row', gap: 8 },
    mediaAction: { flex: 1, minWidth: 0, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: theme.colors.border.subtle, alignItems: 'center', gap: 5 },
    mediaActionActive: { borderColor: theme.colors.accent, backgroundColor: theme.colors.accentSoft },
    mediaActionIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: theme.colors.elevated, alignItems: 'center', justifyContent: 'center' },
    mediaActionIconActive: { backgroundColor: '#FFFFFF' },
    mediaActionText: { color: theme.colors.text.secondary, fontSize: 10, fontWeight: '700' },
    urgencyRow: { minHeight: 42, borderTopWidth: 1, borderTopColor: theme.colors.border.subtle, marginTop: 10, paddingTop: 10, flexDirection: 'row', alignItems: 'center', gap: 7 },
    urgencyLabel: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
    urgencyText: { color: theme.colors.text.muted, fontSize: 11, fontWeight: '700' },
    urgencyChoice: { minHeight: 34, borderRadius: 7, borderWidth: 1, borderColor: theme.colors.border.default, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
    urgencyChoiceActive: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primarySoft },
    urgencyChoiceText: { color: theme.colors.text.muted, fontSize: 11, fontWeight: '800' },
    urgencyChoiceTextActive: { color: theme.colors.primary },
});
