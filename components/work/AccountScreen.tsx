import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { Bell, Building2, ChevronRight, CircleHelp, ExternalLink, LockKeyhole, LogOut, MessageCircle, ShieldCheck, Trash2, UserRound } from 'lucide-react-native';
import React from 'react';
import { Alert, Linking, RefreshControl, ScrollView, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import theme from '../../constants/Theme';
import { useProfile } from '../../hooks/use-profile';
import { requestAccountDeletion } from '../../lib/api/support';
import { useAuth } from '../providers/AuthProvider';
import { useToast } from '../providers/ToastProvider';
import { MotionPressable } from '../ui/Motion';
import { BrandLogo } from './BrandLogo';
import { AppHeader, SectionTitle, StatusBadge } from './DesignSystem';
import { SettingsTemplate } from './ScreenTemplates';

function AccountRow({ icon: Icon, label, detail, onPress, external, danger, locked }: { icon: any; label: string; detail?: string; onPress?: () => void; external?: boolean; danger?: boolean; locked?: boolean }) {
    return (
        <MotionPressable disabled={!onPress} onPress={onPress} style={{ minHeight: 62, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Icon size={19} color={danger ? theme.colors.danger : theme.colors.text.muted} />
            <View style={{ flex: 1 }}><Text style={{ fontFamily: 'System', fontWeight: '700', color: danger ? theme.colors.danger : theme.colors.text.primary, fontSize: 13 }}>{label}</Text>{detail ? <Text style={{ fontFamily: 'System', fontWeight: '400', color: theme.colors.text.dim, fontSize: 11, marginTop: 2 }}>{detail}</Text> : null}</View>
            {locked ? <LockKeyhole size={16} color={theme.colors.text.dim} /> : external ? <ExternalLink size={16} color={theme.colors.text.dim} /> : onPress ? <ChevronRight size={17} color={theme.colors.text.dim} /> : null}
        </MotionPressable>
    );
}

export default function AccountScreen() {
    const router = useRouter();
    const { user, signOut } = useAuth();
    const { showToast } = useToast();
    const profileQuery = useProfile(user?.id);
    const isSupplier = user?.role === 'supplier';
    const version = Constants.expoConfig?.version || '1.1.2';
    const displayName = profileQuery.data?.business_name || profileQuery.data?.name || user?.name || user?.user_metadata?.name || 'Yaar user';
    const initials = displayName.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();

    const handleSignOut = async () => {
        await signOut();
        router.replace('/' as any);
    };

    const handleDeleteAccount = () => {
        Alert.alert(
            'Delete Yaar account?',
            'Yaar will verify and process deletion of your account and associated personal data. This cannot be undone after completion.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Request deletion',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await requestAccountDeletion('Requested from account settings');
                            showToast({ message: 'Account deletion request submitted.', type: 'success' });
                            await handleSignOut();
                        } catch (error: unknown) {
                            showToast({ message: error instanceof Error ? error.message : 'Could not submit deletion request', type: 'error' });
                        }
                    },
                },
            ],
        );
    };

    return (
        <SettingsTemplate header={<AppHeader title="Account" eyebrow="Identity and preferences" />}>
                <ScrollView refreshControl={<RefreshControl refreshing={profileQuery.isRefetching} onRefresh={() => profileQuery.refetch()} tintColor={theme.colors.primary} colors={[theme.colors.primary]} />} contentContainerStyle={{ padding: 20, paddingBottom: 112 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 24 }}>
                        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: theme.colors.primarySoft, borderWidth: 1, borderColor: 'rgba(244,81,30,0.18)', alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ color: theme.colors.actionPrimary, fontSize: 17, fontWeight: '900' }}>{initials || 'Y'}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}><Text numberOfLines={1} style={{ flexShrink: 1, fontFamily: 'System', fontWeight: '800', color: theme.colors.text.primary, fontSize: 18 }}>{displayName}</Text><StatusBadge label={isSupplier ? 'Supplier' : 'Buyer'} tone={isSupplier ? 'routing' : 'muted'} /></View>
                            <Text style={{ fontFamily: 'System', fontWeight: '400', color: theme.colors.text.muted, fontSize: 12 }}>{user?.phone || 'WhatsApp number unavailable'}</Text>
                        </View>
                    </View>
                    <SectionTitle>Profile</SectionTitle>
                    <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.border.default, marginBottom: 26 }}>
                        {isSupplier ? <AccountRow icon={Building2} label="Business and catalog" detail="View your supplier details" onPress={() => router.push('/supplier/(tabs)/catalog' as any)} /> : <AccountRow icon={UserRound} label="Personal profile" detail="Name and business identity" onPress={() => router.push('/profile/edit' as any)} />}
                        <AccountRow icon={MessageCircle} label="WhatsApp login" detail={`${user?.phone || ''} connected`} onPress={() => showToast({ message: 'Your WhatsApp number is your Yaar login identity.', type: 'info' })} />
                    </View>
                    <SectionTitle>Preferences</SectionTitle>
                    <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.border.default, marginBottom: 26 }}>
                        <AccountRow icon={Bell} label="Notifications" detail="Alert level and quiet hours" onPress={() => router.push('/notifications' as any)} />
                    </View>
                    <SectionTitle>Help and legal</SectionTitle>
                    <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.border.default, marginBottom: 26 }}>
                        <AccountRow icon={CircleHelp} label="Support" detail="Contact the Yaar team" onPress={() => router.push('/support' as any)} />
                        <AccountRow icon={ShieldCheck} label="Privacy policy" detail="How Yaar handles your data" external onPress={() => Linking.openURL('https://www.yaar.buzz/privacy-policy')} />
                        <AccountRow icon={Trash2} label="Delete account" detail="Request deletion of your Yaar data" danger onPress={handleDeleteAccount} />
                    </View>
                    <SectionTitle>Account actions</SectionTitle>
                    <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.border.default }}><AccountRow icon={LogOut} label="Sign out" danger onPress={handleSignOut} /></View>
                    <View style={{ alignItems: 'center', marginTop: 26, gap: 8 }}>
                        <BrandLogo size={34} />
                        <Text style={{ textAlign: 'center', color: theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 11 }}>Version {version}</Text>
                    </View>
                </ScrollView>
        </SettingsTemplate>
    );
}
