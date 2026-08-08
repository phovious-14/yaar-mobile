import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, FileQuestion, Send } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCreateInquiry } from '../../hooks/use-inquiries';
import { useProfile } from '../../hooks/use-profile';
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
    useEffect(() => { if (!location && profile?.business_address) setLocation(profile.business_address); }, [location, profile?.business_address]);
    const submit = async () => {
        if (message.trim().length < 8) { showToast({ message: 'Add a little more detail about the product you need.', type: 'error' }); return; }
        try {
            const inquiry = await createMutation.mutateAsync({ message: message.trim(), location: location.trim() || undefined, urgency });
            setMessage('');
            showToast({ message: 'Request created. Review the specifications next.', type: 'success' });
            router.replace(`/buyer/request/${inquiry.id}` as any);
        } catch (error: any) {
            if (error?.message !== 'RATE_LIMIT_SILENT') showToast({ message: error?.message || 'Could not create request', type: 'error' });
        }
    };
    return (
        <Screen>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }} edges={standalone ? ['top', 'bottom'] : ['top']}>
                {standalone ? <View style={{ minHeight: 70, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><TouchableOpacity accessibilityLabel="Go back" onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={21} color={theme.colors.text.primary} /></TouchableOpacity><View><Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: theme.colors.primary, fontSize: 10, textTransform: 'uppercase' }}>Request intake</Text><Text style={{ fontFamily: 'Syne-Bold', color: theme.colors.text.primary, fontSize: 20 }}>New sourcing request</Text></View></View> : <AppHeader title="New" eyebrow="Request intake" />}
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: standalone ? 32 : 116 }}>
                        <View style={{ flexDirection: 'row', gap: 11, borderLeftWidth: 2, borderLeftColor: theme.colors.primary, paddingLeft: 13, marginBottom: 22 }}><FileQuestion size={19} color={theme.colors.primary} /><Text style={{ flex: 1, fontFamily: 'SpaceGrotesk-Regular', color: theme.colors.text.secondary, fontSize: 13, lineHeight: 19 }}>Describe the need naturally. Yaar will extract the product, quantity, material, dimensions, standards, and any missing details for review.</Text></View>
                        <FormField label="What do you need?" value={message} onChangeText={setMessage} multiline placeholder="Example: Need 500 M8 x 25 stainless steel hex bolts, grade 304, delivered to Naroda GIDC." helper={`${message.trim().length}/4000 characters`} />
                        <FormField label="Delivery location" value={location} onChangeText={setLocation} placeholder="City, area, or delivery address" helper="You can leave this blank and answer it during specification review." />
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: theme.colors.text.dim, fontSize: 10, textTransform: 'uppercase', marginBottom: 9 }}>Priority</Text>
                        <SegmentedControl value={urgency} onChange={setUrgency} options={[{ value: 'normal', label: 'Standard' }, { value: 'urgent', label: 'Urgent' }]} />
                        <View style={{ marginTop: 24 }}><ActionButton icon={Send} label="Create and review specs" onPress={submit} loading={createMutation.isPending} disabled={message.trim().length < 8} /></View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </Screen>
    );
}
