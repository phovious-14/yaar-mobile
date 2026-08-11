import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, FileQuestion, Send } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCreateInquiry } from '../../hooks/use-inquiries';
import { useProfile } from '../../hooks/use-profile';
import { useResolvedAddress } from '../../hooks/use-resolved-address';
import { useAuth } from '../providers/AuthProvider';
import { useToast } from '../providers/ToastProvider';
import theme from '../../constants/Theme';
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
    const submit = async () => {
        if (!hasRequirement) { showToast({ message: 'Enter the industrial product you need.', type: 'error' }); return; }
        if (!hasLocation) { showToast({ message: 'Add the delivery area, city, or address.', type: 'error' }); return; }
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
            requestIdentity.current = null;
            setMessage('');
            showToast({ message: 'Request created. Review the specifications next.', type: 'success' });
            router.replace(`/buyer/request/${inquiry.id}` as any);
        } catch (error: any) {
            if (error?.message !== 'RATE_LIMIT_SILENT') showToast({ message: error?.message || 'Could not create request', type: 'error' });
        }
    };
    return (
        <Screen>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }} edges={standalone ? ['top', 'bottom'] : ['top']}>
                {standalone ? <View style={{ minHeight: 70, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><TouchableOpacity accessibilityLabel="Go back" onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={21} color={theme.colors.text.primary} /></TouchableOpacity><View><Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.primary, fontSize: 10, textTransform: 'uppercase' }}>Request intake</Text><Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.primary, fontSize: 20 }}>New sourcing request</Text></View></View> : <AppHeader title="New" eyebrow="Request intake" />}
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: standalone ? 32 : 116 }}>
                        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 18 }}><FileQuestion size={18} color={theme.colors.primary} /><Text style={{ flex: 1, fontFamily: 'System', fontWeight: '400', color: theme.colors.text.secondary, fontSize: 13 }}>Tell us what you need. We will ask only the missing details.</Text></View>
                        <FormField label="Requirement" value={message} onChangeText={setMessage} multiline placeholder="500 M8 x 25 SS304 hex bolts" helper={message.length > 0 && !hasRequirement ? 'Enter at least 3 characters.' : undefined} />
                        <FormField label="Deliver to" value={location} onChangeText={setLocation} placeholder="Area, city, or full address" helper={location.length > 0 && !hasLocation ? 'Enter a usable delivery location.' : undefined} />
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
