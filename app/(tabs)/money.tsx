import { StatusBar } from 'expo-status-bar';
import { CircleDollarSign, Clock3, ReceiptText } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../components/providers/AuthProvider';
import { AppHeader, EmptyState, ErrorState, MetricTile, Screen, SectionTitle } from '../../components/work/DesignSystem';
import { useMyInquiries, useSupplierInquiries } from '../../hooks/use-inquiries';
import { useProfile } from '../../hooks/use-profile';
import theme from '../../constants/Theme';

export default function MoneyScreen() {
    const { user } = useAuth();
    const isSupplier = user?.role === 'supplier';
    const profileQuery = useProfile(user?.id);
    const buyerQuery = useMyInquiries(!isSupplier && !!user);
    const supplierQuery = useSupplierInquiries(isSupplier && !!user);
    const query = isSupplier ? supplierQuery : buyerQuery;
    const work = query.data || [];
    const supplierId = profileQuery.data?.supplier_id;
    const quoted = work.filter(item => item.route_status === 'replied').length;
    const wins = work.filter(item => item.status === 'supplier_selected' && item.metadata_json?.confirmed_supplier_id === supplierId).length;
    const confirmed = work.filter(item => ['supplier_selected', 'closed'].includes(item.status)).length;
    const open = work.filter(item => !['supplier_selected', 'closed', 'cancelled', 'expired'].includes(item.status)).length;
    const loading = query.isLoading || profileQuery.isLoading;
    const creditsEnabled = profileQuery.data?.credit_system_enabled !== false;

    return (
        <Screen>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <AppHeader title="Money" eyebrow={isSupplier ? 'Quote performance' : 'Sourcing activity'} />
                {loading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={theme.colors.primary} /></View> : query.isError ? <ErrorState message={query.error?.message} onRetry={() => query.refetch()} /> : (
                    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 112 }}>
                        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
                            {isSupplier ? <><MetricTile label="Quotes sent" value={quoted} accent={theme.colors.info} /><MetricTile label="Quote wins" value={wins} accent={theme.colors.success} />{creditsEnabled ? <MetricTile label="Credits" value={profileQuery.data?.wallet_balance || 0} accent={theme.colors.warning} /> : null}</> : <><MetricTile label="Open requests" value={open} accent={theme.colors.info} /><MetricTile label="Confirmed" value={confirmed} accent={theme.colors.locked} /></>}
                        </View>
                        <SectionTitle>{isSupplier ? 'Commercial activity' : 'Order activity'}</SectionTitle>
                        {work.length ? (
                            <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.border.default }}>
                                {work.slice(0, 6).map(item => <View key={item.id} style={{ minHeight: 58, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><ReceiptText size={18} color={theme.colors.text.dim} /><View style={{ flex: 1 }}><Text numberOfLines={1} style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.primary, fontSize: 13 }}>{item.raw_message}</Text><Text style={{ fontFamily: 'System', fontWeight: '400', color: theme.colors.text.dim, fontSize: 11 }}>{item.code || 'Request'}  /  {item.status.replace(/_/g, ' ')}</Text></View></View>)}
                            </View>
                        ) : <EmptyState icon={Clock3} title="No commercial activity yet" message={isSupplier ? 'Submitted quotes and confirmed wins will appear here.' : 'Confirmed sourcing requests will appear here.'} />}
                        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderTopWidth: 1, borderTopColor: theme.colors.border.default, marginTop: 24, paddingTop: 16 }}><CircleDollarSign size={18} color={theme.colors.text.dim} /><Text style={{ flex: 1, fontFamily: 'System', fontWeight: '400', color: theme.colors.text.dim, fontSize: 11, lineHeight: 17 }}>Yaar records sourcing and quote activity. Payments are agreed directly with the selected supplier unless a request states otherwise.</Text></View>
                    </ScrollView>
                )}
            </SafeAreaView>
        </Screen>
    );
}
