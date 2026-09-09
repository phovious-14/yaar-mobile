import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Camera, CheckCircle2, FileQuestion, ImagePlus, LocateFixed, MapPin, Send, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCreateInquiry } from '../../hooks/use-inquiries';
import { useToast } from '../providers/ToastProvider';
import theme from '../../constants/Theme';
import { logYaarEvent } from '../../lib/observability';
import { uploadInquiryAttachment } from '../../lib/api/inquiries';
import { captureCurrentDeliveryLocation, type CapturedDeliveryLocation } from '../../lib/current-delivery-location';
import { ActionButton, AppHeader, FormField, Screen, SegmentedControl } from './DesignSystem';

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
    const requestIdentity = useRef<{ fingerprint: string; key: string } | null>(null);
    const cleanMessage = message.trim();
    const cleanLocation = deliveryLocation?.label.trim() || '';
    const gps = deliveryLocation?.gps || null;
    const hasRequirement = cleanMessage.length >= 3;
    const hasLocation = cleanLocation.length >= 2 && Boolean(gps);
    const isFormReady = hasRequirement && hasLocation && Boolean(urgency);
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
        if (!hasRequirement) { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); showToast({ message: 'Enter the industrial product you need.', type: 'error' }); return; }
        if (!hasLocation || !gps) { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); showToast({ message: 'Use current location before continuing.', type: 'error' }); return; }
        try {
            const fingerprint = JSON.stringify([cleanMessage, cleanLocation, gps.latitude, gps.longitude, urgency]);
            if (requestIdentity.current?.fingerprint !== fingerprint) {
                requestIdentity.current = {
                    fingerprint,
                    key: `app-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`,
                };
            }
            const inquiry = await createMutation.mutateAsync({
                message: cleanMessage,
                location: cleanLocation,
                gps,
                urgency,
                idempotencyKey: requestIdentity.current.key,
            });
            const uploads = await Promise.allSettled(
                attachments.map(asset => uploadInquiryAttachment(inquiry.id, asset)),
            );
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
                    : 'Request created. Review the specifications next.',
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
            <SafeAreaView style={{ flex: 1 }} edges={standalone ? ['top', 'bottom'] : ['top']}>
                {standalone ? <View style={{ minHeight: 70, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><TouchableOpacity accessibilityLabel="Go back" onPress={() => router.back()} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={21} color={theme.colors.text.primary} /></TouchableOpacity><View><Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.primary, fontSize: 10, textTransform: 'uppercase' }}>Request intake</Text><Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.primary, fontSize: 20 }}>New sourcing request</Text></View></View> : <AppHeader title="New" eyebrow="Request intake" />}
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: standalone ? 32 : 116 }}>
                        <View style={{ borderRadius: 8, borderWidth: 1, borderColor: theme.colors.border.default, backgroundColor: theme.colors.card, padding: 16, marginBottom: 18 }}>
                            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 14 }}><View style={{ width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.primarySoft }}><FileQuestion size={18} color={theme.colors.primary} /></View><Text style={{ flex: 1, fontFamily: 'System', fontWeight: '700', color: theme.colors.text.secondary, fontSize: 13, lineHeight: 18 }}>Tell Yaar what you need. The next screen only asks for missing specifications.</Text></View>
                            <View style={{ flexDirection: 'row', gap: 8 }}>
                                {['Describe', 'Locate', 'Review'].map((step, index) => <View key={step} style={{ flex: 1, minHeight: 42, borderRadius: 7, backgroundColor: index === 0 ? theme.colors.primarySoft : theme.colors.elevated, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: index === 0 ? theme.colors.primary : theme.colors.text.muted, fontFamily: 'System', fontWeight: '800', fontSize: 10, textTransform: 'uppercase' }}>{step}</Text></View>)}
                            </View>
                        </View>
                        <FormField label="Requirement" value={message} onChangeText={setMessage} multiline placeholder="500 M8 x 25 SS304 hex bolts" helper={message.length > 0 && !hasRequirement ? 'Enter at least 3 characters.' : undefined} />
                        <View style={{ marginBottom: 16 }}>
                            <Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.secondary, fontSize: 12, marginBottom: 8 }}>Current location</Text>
                            {deliveryLocation ? <View style={{ minHeight: 62, marginBottom: 8, borderRadius: 7, borderWidth: 1, borderColor: theme.colors.success, backgroundColor: theme.colors.card, paddingHorizontal: 13, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', gap: 10 }}><CheckCircle2 size={18} color={theme.colors.success} /><View style={{ flex: 1 }}><Text numberOfLines={2} style={{ color: theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 12 }}>{deliveryLocation.label}</Text><Text style={{ color: theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 10, marginTop: 3 }}>Current location confirmed</Text></View></View> : null}
                            <TouchableOpacity disabled={locating} onPress={useCurrentArea} style={{ minHeight: 48, borderRadius: 7, borderWidth: 1, borderColor: gps ? theme.colors.border.default : theme.colors.primary, backgroundColor: theme.colors.card, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                <LocateFixed size={15} color={theme.colors.primary} />
                                <Text style={{ color: theme.colors.primary, fontFamily: 'System', fontWeight: '700', fontSize: 12 }}>{locating ? 'Getting precise location...' : gps ? 'Refresh current location' : 'Use current location'}</Text>
                            </TouchableOpacity>
                            <View style={{ flexDirection: 'row', gap: 7, marginTop: 8 }}><MapPin size={13} color={theme.colors.text.dim} /><Text style={{ flex: 1, color: theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 11, lineHeight: 16 }}>Used for this request only to find suppliers inside their service radius.</Text></View>
                        </View>
                        <Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.secondary, fontSize: 12, marginBottom: 8 }}>Product photos (optional)</Text>
                        <View style={{ flexDirection: 'row', gap: 9, marginBottom: attachments.length ? 12 : 18 }}>
                            <TouchableOpacity onPress={() => addAttachment('camera')} style={{ flex: 1, minHeight: 48, borderRadius: 7, borderWidth: 1, borderColor: theme.colors.border.default, backgroundColor: theme.colors.card, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}>
                                <Camera size={15} color={theme.colors.text.primary} />
                                <Text style={{ color: theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 12 }}>Camera</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => addAttachment('library')} style={{ flex: 1, minHeight: 48, borderRadius: 7, borderWidth: 1, borderColor: theme.colors.border.default, backgroundColor: theme.colors.card, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}>
                                <ImagePlus size={15} color={theme.colors.text.primary} />
                                <Text style={{ color: theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 12 }}>Gallery</Text>
                            </TouchableOpacity>
                        </View>
                        {attachments.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>{attachments.map((asset, index) => <View key={`${asset.uri}-${index}`} style={{ width: 72, height: 72, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: theme.colors.border.default, backgroundColor: theme.colors.elevated }}><Image source={{ uri: asset.uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={150} /><TouchableOpacity accessibilityLabel="Remove photo" onPress={() => setAttachments(current => current.filter((_, itemIndex) => itemIndex !== index))} style={{ position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(0,0,0,0.72)', alignItems: 'center', justifyContent: 'center' }}><X size={13} color="#FFFFFF" /></TouchableOpacity></View>)}</View> : null}
                        <Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.dim, fontSize: 10, textTransform: 'uppercase', marginBottom: 9 }}>Priority</Text>
                        <SegmentedControl value={urgency} onChange={setUrgency} options={[{ value: 'normal', label: 'Standard' }, { value: 'urgent', label: 'Urgent' }]} />
                        <Text style={{ marginTop: 18, marginBottom: 9, color: isFormReady ? theme.colors.success : theme.colors.text.dim, fontFamily: 'System', fontWeight: '500', fontSize: 11 }}>{isFormReady ? 'Ready to continue' : 'Add a requirement and confirm current location'}</Text>
                        <ActionButton icon={Send} label="Continue to specifications" onPress={submit} loading={createMutation.isPending} disabled={!isFormReady} />
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </Screen>
    );
}
