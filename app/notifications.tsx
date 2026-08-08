import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Bell, Clock3, Save } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../components/providers/AuthProvider';
import { useToast } from '../components/providers/ToastProvider';
import { ActionButton, Screen, SectionTitle } from '../components/work/DesignSystem';
import Theme from '../constants/Theme';
import { enablePushNotifications } from '../hooks/use-push-notifications';
import { useProfile, useUpdateProfile } from '../hooks/use-profile';

type Frequency = 'essential' | 'balanced' | 'more';

function ChoiceRow<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string; detail: string }[]; onChange: (value: T) => void }) {
    return <View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default }}>{options.map(option => { const selected = option.value === value; return <TouchableOpacity key={option.value} onPress={() => onChange(option.value)} style={{ minHeight: 62, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: selected ? Theme.colors.primary : Theme.colors.border.medium, alignItems: 'center', justifyContent: 'center' }}>{selected ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: Theme.colors.primary }} /> : null}</View><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'SpaceGrotesk-Bold', fontSize: 13 }}>{option.label}</Text><Text style={{ color: Theme.colors.text.dim, fontFamily: 'SpaceGrotesk-Regular', fontSize: 11, marginTop: 2 }}>{option.detail}</Text></View></TouchableOpacity>; })}</View>;
}

function ToggleRow({ label, detail, value, onChange }: { label: string; detail: string; value: boolean; onChange: (value: boolean) => void }) {
    return <View style={{ minHeight: 66, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 14 }}><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'SpaceGrotesk-Bold', fontSize: 13 }}>{label}</Text><Text style={{ color: Theme.colors.text.dim, fontFamily: 'SpaceGrotesk-Regular', fontSize: 11, lineHeight: 16, marginTop: 3 }}>{detail}</Text></View><Switch value={value} onValueChange={onChange} trackColor={{ false: Theme.colors.border.medium, true: Theme.colors.primary }} thumbColor="#FFFFFF" /></View>;
}

function TimeChoices({ label, value, values, onChange }: { label: string; value: string; values: string[]; onChange: (value: string) => void }) {
    return <View style={{ marginTop: 16 }}><Text style={{ color: Theme.colors.text.secondary, fontFamily: 'SpaceGrotesk-Bold', fontSize: 12, marginBottom: 9 }}>{label}</Text><View style={{ flexDirection: 'row', gap: 8 }}>{values.map(option => <TouchableOpacity key={option} onPress={() => onChange(option)} style={{ flex: 1, minHeight: 42, borderRadius: 7, borderWidth: 1, borderColor: option === value ? Theme.colors.primary : Theme.colors.border.default, backgroundColor: option === value ? 'rgba(244,81,30,0.08)' : Theme.colors.card, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: option === value ? Theme.colors.primary : Theme.colors.text.secondary, fontFamily: 'SpaceGrotesk-Bold', fontSize: 12 }}>{option}</Text></TouchableOpacity>)}</View></View>;
}

export default function NotificationPreferencesScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const profileQuery = useProfile(user?.id);
    const updateProfile = useUpdateProfile();
    const [initialized, setInitialized] = useState(false);
    const [frequency, setFrequency] = useState<Frequency>('balanced');
    const [digest, setDigest] = useState(true);
    const [retention, setRetention] = useState(true);
    const [quietEnabled, setQuietEnabled] = useState(true);
    const [quietStart, setQuietStart] = useState('21:00');
    const [quietEnd, setQuietEnd] = useState('08:00');
    const [urgentLeads, setUrgentLeads] = useState(false);
    const [enabling, setEnabling] = useState(false);
    const isSupplier = user?.role === 'supplier';

    useEffect(() => {
        const profile = profileQuery.data;
        if (!profile || initialized) return;
        setFrequency(profile.notification_frequency || 'balanced');
        setDigest(profile.weekly_digest_enabled ?? true);
        setRetention(profile.retention_push_enabled ?? true);
        setQuietEnabled(profile.quiet_hours_enabled ?? true);
        setQuietStart(profile.quiet_hours_start || '21:00');
        setQuietEnd(profile.quiet_hours_end || '08:00');
        setUrgentLeads(profile.urgent_leads_during_quiet_hours ?? false);
        setInitialized(true);
    }, [initialized, profileQuery.data]);

    const enableDevice = async () => {
        if (!user) return;
        setEnabling(true);
        try {
            const enabled = await enablePushNotifications(user.id);
            showToast({ message: enabled ? 'Device notifications enabled.' : 'Notification permission was not granted.', type: enabled ? 'success' : 'info' });
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not enable notifications', type: 'error' });
        } finally {
            setEnabling(false);
        }
    };

    const save = async () => {
        if (!user) return;
        try {
            await updateProfile.mutateAsync({ id: user.id, updates: { notification_frequency: frequency, weekly_digest_enabled: !isSupplier && digest, retention_push_enabled: !isSupplier && retention, quiet_hours_enabled: quietEnabled, quiet_hours_start: quietStart, quiet_hours_end: quietEnd, notification_timezone: 'Asia/Kolkata', urgent_leads_during_quiet_hours: isSupplier && urgentLeads } });
            showToast({ message: 'Notification preferences saved.', type: 'success' });
            router.back();
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not save preferences', type: 'error' });
        }
    };

    return <Screen><StatusBar style="dark" /><SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}><View style={{ minHeight: 66, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 10 }}><TouchableOpacity accessibilityLabel="Go back" onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={21} color={Theme.colors.text.primary} /></TouchableOpacity><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.dim, fontFamily: 'SpaceGrotesk-Bold', fontSize: 10 }}>ACCOUNT</Text><Text style={{ color: Theme.colors.text.primary, fontFamily: 'Syne-Bold', fontSize: 18 }}>Notifications</Text></View><Bell size={19} color={Theme.colors.primary} /></View>{profileQuery.isLoading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={Theme.colors.primary} /></View> : <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}><ActionButton label={enabling ? 'Enabling...' : 'Enable on this device'} icon={Bell} onPress={enableDevice} loading={enabling} /><View style={{ height: 26 }} /><SectionTitle>How often?</SectionTitle><ChoiceRow value={frequency} onChange={setFrequency} options={[{ value: 'essential', label: 'Essential only', detail: 'Only sourcing and account events' }, { value: 'balanced', label: 'Balanced', detail: 'Essential events plus useful weekly activity' }, { value: 'more', label: 'More updates', detail: 'Up to four useful mobile nudges per week' }]} />{!isSupplier ? <><View style={{ height: 26 }} /><SectionTitle>Buyer updates</SectionTitle><View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default }}><ToggleRow label="Weekly sourcing digest" detail="Sent only when quotes, confirmations, expiry, or actions really changed" value={digest} onChange={setDigest} /><ToggleRow label="Helpful mobile nudges" detail="Occasional useful reminders based on your sourcing activity" value={retention} onChange={setRetention} /></View></> : null}<View style={{ height: 26 }} /><SectionTitle>Quiet hours</SectionTitle><View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default }}><ToggleRow label="Pause non-urgent alerts" detail="Queued notifications arrive after quiet hours end" value={quietEnabled} onChange={setQuietEnabled} /></View>{quietEnabled ? <><TimeChoices label="Starts" value={quietStart} values={['20:00', '21:00', '22:00']} onChange={setQuietStart} /><TimeChoices label="Ends" value={quietEnd} values={['07:00', '08:00', '09:00']} onChange={setQuietEnd} /></> : null}{isSupplier ? <View style={{ marginTop: 10, borderTopWidth: 1, borderTopColor: Theme.colors.border.default }}><ToggleRow label="Allow urgent matched leads" detail="Time-sensitive mobile leads may alert during quiet hours" value={urgentLeads} onChange={setUrgentLeads} /></View> : null}<View style={{ marginTop: 30 }}><ActionButton label="Save preferences" icon={Save} onPress={save} loading={updateProfile.isPending} /></View><View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 16 }}><Clock3 size={14} color={Theme.colors.text.dim} /><Text style={{ flex: 1, color: Theme.colors.text.dim, fontFamily: 'SpaceGrotesk-Regular', fontSize: 11, lineHeight: 16 }}>These preferences affect mobile alerts only.</Text></View></ScrollView>}</SafeAreaView></Screen>;
}
