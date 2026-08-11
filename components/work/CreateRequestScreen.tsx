import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Camera, FileQuestion, ImagePlus, MapPin, Send, X } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCreateInquiry } from '../../hooks/use-inquiries';
import { useProfile } from '../../hooks/use-profile';
import { useResolvedAddress } from '../../hooks/use-resolved-address';
import { useAuth } from '../providers/AuthProvider';
import { useToast } from '../providers/ToastProvider';
import theme from '../../constants/Theme';
import { logYaarEvent } from '../../lib/observability';
import { uploadInquiryAttachment } from '../../lib/api/inquiries';
import { ActionButton, AppHeader, FormField, Screen, SegmentedControl } from './DesignSystem';

type Urgency = 'normal' | 'urgent';

export default function CreateRequestScreen({ standalone = false }: { standalone?: boolean }) {
    const router = useRouter();
    const { user } = useAuth();
    const { data: profile } = useProfile(user?.id);
    const { showToast } = useToast();
    const createMutation = useCreateInquiry();
    const [message, setMessage] = useState('');
    const [location, setLocation] = useState('');
    const [urgency, setUrgency] = useState<Urgency>('normal');
    const [attachments, setAttachments] = useState<ImagePicker.ImagePickerAsset[]>([]);
    const [locating, setLocating] = useState(false);
    const requestIdentity = useRef<{ fingerprint: string; key: string } | null>(null);
    const profileAddress = useResolvedAddress(profile?.business_address);
    const cleanMessage = message.trim();
    const cleanLocation = location.trim();
    const hasRequirement = cleanMessage.length >= 3;
    const hasLocation = cleanLocation.length >= 2 && cleanLocation !== 'Shared map location';
    const isFormReady = hasRequirement && hasLocation && Boolean(urgency);
    useEffect(() => {
        if (!location && profile?.business_address && !['Location not shared', 'Shared map location'].includes(profileAddress)) setLocation(profileAddress);
    }, [location, profile?.business_address, profileAddress]);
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
            const permission = await Location.requestForegroundPermissionsAsync();
            if (permission.status !== 'granted') {
                await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
                showToast({ message: 'Location permission is needed to use current area.', type: 'error' });
                return;
            }
            const quick = await Location.getLastKnownPositionAsync({ maxAge: 10 * 60 * 1000 });
            const position = quick || await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
            const places = await Location.reverseGeocodeAsync(position.coords);
            const place = places[0];
            const label = [place?.district, place?.city, place?.region, place?.postalCode]
                .map(value => value?.trim())
                .filter((value): value is string => !!value)
                .filter((value, index, values) => values.indexOf(value) === index)
                .slice(0, 4)
                .join(', ');
            if (!label) {
                showToast({ message: 'We could not turn this location into an address. Enter the delivery area manually.', type: 'info' });
                return;
            }
            setLocation(label);
            await Haptics.selectionAsync();
            logYaarEvent('delivery_area_autofilled', { source: quick ? 'last_known' : 'current_position' });
        } catch {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            showToast({ message: 'Could not resolve current area. Enter it manually.', type: 'error' });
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
        if (!hasLocation) { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); showToast({ message: 'Add the delivery area, city, or address.', type: 'error' }); return; }
        try {
            const fingerprint = JSON.stringify([cleanMessage, cleanLocation, urgency]);
            if (requestIdentity.current?.fingerprint !== fingerprint) {
                requestIdentity.current = {
                    fingerprint,
                    key: `app-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`,
                };
            }
            const inquiry = await createMutation.mutateAsync({
                message: cleanMessage,
                location: cleanLocation,
                urgency,
                idempotencyKey: requestIdentity.current.key,
            });
            const uploads = await Promise.allSettled(
                attachments.map(asset => uploadInquiryAttachment(inquiry.id, asset)),
            );
            const failedUploads = uploads.filter(result => result.status === 'rejected').length;
            requestIdentity.current = null;
            setMessage('');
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
                        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 18 }}><FileQuestion size={18} color={theme.colors.primary} /><Text style={{ flex: 1, fontFamily: 'System', fontWeight: '400', color: theme.colors.text.secondary, fontSize: 13 }}>Tell us what you need. We will ask only the missing details.</Text></View>
                        <FormField label="Requirement" value={message} onChangeText={setMessage} multiline placeholder="500 M8 x 25 SS304 hex bolts" helper={message.length > 0 && !hasRequirement ? 'Enter at least 3 characters.' : undefined} />
                        <View style={{ marginBottom: 16 }}>
                            <FormField label="Deliver to" value={location} onChangeText={setLocation} placeholder="Area, city, or full address" helper={location.length > 0 && !hasLocation ? 'Enter a usable delivery location.' : undefined} />
                            <TouchableOpacity disabled={locating} onPress={useCurrentArea} style={{ minHeight: 48, borderRadius: 7, borderWidth: 1, borderColor: theme.colors.border.default, backgroundColor: theme.colors.card, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                <MapPin size={15} color={theme.colors.primary} />
                                <Text style={{ color: theme.colors.primary, fontFamily: 'System', fontWeight: '700', fontSize: 12 }}>{locating ? 'Finding area...' : 'Use current area'}</Text>
                            </TouchableOpacity>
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
                        <Text style={{ marginTop: 18, marginBottom: 9, color: isFormReady ? theme.colors.success : theme.colors.text.dim, fontFamily: 'System', fontWeight: '500', fontSize: 11 }}>{isFormReady ? 'Ready to continue' : 'Add a requirement and delivery location to continue'}</Text>
                        <ActionButton icon={Send} label="Continue to specifications" onPress={submit} loading={createMutation.isPending} disabled={!isFormReady} />
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </Screen>
    );
}
