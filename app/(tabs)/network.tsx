import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MapPin, PackageSearch, Store, Tags } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../components/providers/AuthProvider';
import { ActionButton, AppHeader, EmptyState, ErrorState, MetricTile, Screen, SectionTitle, StatusBadge } from '../../components/work/DesignSystem';
import { useMyInquiries } from '../../hooks/use-inquiries';
import { useProfile } from '../../hooks/use-profile';
import { ResolvedLocationText } from '../../hooks/use-resolved-address';
import theme from '../../constants/Theme';

export default function NetworkScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const profileQuery = useProfile(user?.id);
    const buyerWork = useMyInquiries(user?.role !== 'supplier' && !!user);
    const profile = profileQuery.data;
    const isSupplier = user?.role === 'supplier';
    const catalog = profile?.catalog || [];

    return (
        <Screen>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <AppHeader title="Network" eyebrow={isSupplier ? 'Supplier readiness' : 'Supplier relationships'} />
                {profileQuery.isLoading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={theme.colors.primary} /></View> : profileQuery.isError ? <ErrorState message={profileQuery.error?.message} onRetry={() => profileQuery.refetch()} /> : isSupplier ? (
                    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 112 }}>
                        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
                            <MetricTile label="Catalog categories" value={catalog.length} accent={catalog.length ? theme.colors.info : theme.colors.warning} />
                            <MetricTile label="Service radius" value={`${profile?.service_radius_km || 50} km`} accent={theme.colors.success} />
                        </View>
                        <SectionTitle meta={profile?.is_verified_shop ? 'Verified' : 'Review pending'}>Supplier profile</SectionTitle>
                        <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.border.default, marginBottom: 20 }}>
                            <View style={{ minHeight: 54, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><Store size={18} color={theme.colors.primary} /><View style={{ flex: 1 }}><Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.primary, fontSize: 13 }}>{profile?.business_name || 'Business name missing'}</Text><Text style={{ fontFamily: 'System', fontWeight: '400', color: theme.colors.text.dim, fontSize: 11 }}>Business</Text></View><StatusBadge label={profile?.is_verified_shop ? 'Verified' : 'Set up'} tone={profile?.is_verified_shop ? 'ready' : 'action'} /></View>
                            <View style={{ minHeight: 54, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><MapPin size={18} color={theme.colors.success} /><View style={{ flex: 1 }}><ResolvedLocationText value={profile?.business_address || 'Service location missing'} numberOfLines={2} style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.primary, fontSize: 13 }} /><Text style={{ fontFamily: 'System', fontWeight: '400', color: theme.colors.text.dim, fontSize: 11 }}>Routing location</Text></View></View>
                            <View style={{ minHeight: 54, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><Tags size={18} color={theme.colors.info} /><View style={{ flex: 1 }}><Text numberOfLines={2} style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.primary, fontSize: 13 }}>{catalog.length ? catalog.join(', ') : 'Catalog missing'}</Text><Text style={{ fontFamily: 'System', fontWeight: '400', color: theme.colors.text.dim, fontSize: 11 }}>Used for lead matching</Text></View></View>
                        </View>
                        <ActionButton label="Edit supplier profile" onPress={() => router.push('/profile/edit-business' as any)} />
                    </ScrollView>
                ) : (
                    <EmptyState icon={PackageSearch} title="Your supplier network grows with confirmed work" message={buyerWork.data?.some(item => item.status === 'supplier_selected' || item.status === 'closed') ? 'Open confirmed requests to reconnect with suppliers you selected.' : 'Suppliers you select from completed quote comparisons will become part of your working network.'} actionLabel={buyerWork.data?.length ? 'Open work queue' : 'Create first request'} onAction={() => router.push(buyerWork.data?.length ? '/(tabs)' as any : '/(tabs)/new' as any)} />
                )}
            </SafeAreaView>
        </Screen>
    );
}
