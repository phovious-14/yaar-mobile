import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Bell, Save } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, Switch, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../components/providers/AuthProvider';
import { useToast } from '../components/providers/ToastProvider';
import { ActionButton, Screen, SectionTitle } from '../components/work/DesignSystem';
import Theme from '../constants/Theme';
import { enablePushNotifications } from '../hooks/use-push-notifications';
import { useProfile, useUpdateProfile } from '../hooks/use-profile';

type Frequency = 'essential' | 'balanced';

function ChoiceRow<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string; detail: string }[]; onChange: (value: T) => void }) {
    return <View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default }}>{options.map(option => { const selected = option.value === value; return <TouchableOpacity key={option.value} onPress={() => onChange(option.value)} style={{ minHeight: 62, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: selected ? Theme.colors.primary : Theme.colors.border.medium, alignItems: 'center', justifyContent: 'center' }}>{selected ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: Theme.colors.primary }} /> : null}</View><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 13 }}>{option.label}</Text><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 11, marginTop: 2 }}>{option.detail}</Text></View></TouchableOpacity>; })}</View>;
}

function ToggleRow({ label, detail, value, onChange }: { label: string; detail: string; value: boolean; onChange: (value: boolean) => void }) {
    return <View style={{ minHeight: 66, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 14 }}><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 13 }}>{label}</Text><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 11, lineHeight: 16, marginTop: 3 }}>{detail}</Text></View><Switch value={value} onValueChange={onChange} trackColor={{ false: Theme.colors.border.medium, true: Theme.colors.primary }} thumbColor="#FFFFFF" /></View>;
}

export default function NotificationPreferencesScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const profileQuery = useProfile(user?.id);
    const updateProfile = useUpdateProfile();
    const [initialized, setInitialized] = useState(false);
    const [frequency, setFrequency] = useState<Frequency>('balanced');
    const [quietEnabled, setQuietEnabled] = useState(true);
    const [enabling, setEnabling] = useState(false);
    const isSupplier = user?.role === 'supplier';

    useEffect(() => {
        const profile = profileQuery.data;
        if (!profile || initialized) return;
        setFrequency(profile.notification_frequency === 'essential' ? 'essential' : 'balanced');
        setQuietEnabled(profile.quiet_hours_enabled ?? true);
        setInitialized(true);
    }, [initialized, profileQuery.data]);

    const enableDevice = async () => {
        if (!user) return;
        setEnabling(true);
        try {
            const enabled = await enablePushNotifications(user.id);
            showToast({ message: enabled ? 'Test notification sent. Your device is connected.' : 'Notification permission was not granted.', type: enabled ? 'success' : 'info' });
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not enable notifications', type: 'error' });
        } finally {
            setEnabling(false);
        }
    };

    const save = async () => {
        if (!user) return;
        try {
            const usefulUpdates = frequency === 'balanced';
            await updateProfile.mutateAsync({ id: user.id, updates: { notification_frequency: frequency, weekly_digest_enabled: !isSupplier && usefulUpdates, retention_push_enabled: !isSupplier && usefulUpdates, quiet_hours_enabled: quietEnabled, quiet_hours_start: '21:00', quiet_hours_end: '08:00', notification_timezone: 'Asia/Kolkata', urgent_leads_during_quiet_hours: false } });
            showToast({ message: 'Notification preferences saved.', type: 'success' });
            router.back();
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not save preferences', type: 'error' });
        }
    };

    return <Screen><StatusBar style="dark" /><SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}><View style={{ minHeight: 66, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 10 }}><TouchableOpacity accessibilityLabel="Go back" onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={21} color={Theme.colors.text.primary} /></TouchableOpacity><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '700', fontSize: 10 }}>ACCOUNT</Text><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 18 }}>Notifications</Text></View><Bell size={19} color={Theme.colors.primary} /></View>{profileQuery.isLoading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={Theme.colors.primary} /></View> : <ScrollView refreshControl={<RefreshControl refreshing={profileQuery.isRefetching} onRefresh={() => profileQuery.refetch()} tintColor={Theme.colors.primary} colors={[Theme.colors.primary]} />} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}><ActionButton label={enabling ? 'Checking...' : profileQuery.data?.expo_push_token ? 'Send test notification' : 'Enable on this device'} icon={Bell} onPress={enableDevice} loading={enabling} /><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 11, lineHeight: 16, marginTop: 9 }}>{profileQuery.data?.expo_push_token ? 'This device is registered. Send a test to verify delivery.' : 'Allow notifications to receive sourcing activity on this device.'}</Text><View style={{ height: 26 }} /><SectionTitle>Alert level</SectionTitle><ChoiceRow value={frequency} onChange={setFrequency} options={[{ value: 'essential', label: 'Essential only', detail: 'New leads, quotes, confirmations, and account alerts' }, { value: 'balanced', label: 'Useful updates', detail: isSupplier ? 'Essential alerts plus relevant activity updates' : 'Essential alerts plus activity-based digest and reminders' }]} /><View style={{ height: 26 }} /><SectionTitle>Quiet hours</SectionTitle><View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default }}><ToggleRow label="Pause non-urgent alerts" detail="Non-urgent alerts wait from 9 PM to 8 AM" value={quietEnabled} onChange={setQuietEnabled} /></View><View style={{ marginTop: 30 }}><ActionButton label="Save" icon={Save} onPress={save} loading={updateProfile.isPending} /></View></ScrollView>}</SafeAreaView></Screen>;
}
