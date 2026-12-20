import { StatusBar } from 'expo-status-bar';
import { LockKeyhole, MapPin, PackageSearch } from 'lucide-react-native';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../../components/providers/AuthProvider';
import { AppHeader, EmptyState, ErrorState, MetricTile, Screen, SectionTitle, StatusBadge } from '../../../components/work/DesignSystem';
import Theme from '../../../constants/Theme';
import { useProfile } from '../../../hooks/use-profile';
import { ResolvedLocationText } from '../../../hooks/use-resolved-address';

export default function SupplierCatalog() {
    const { user } = useAuth();
    const query = useProfile(user?.id);
    const profile = query.data;
    const catalog = profile?.catalog || [];
    return <Screen><StatusBar style="dark" /><SafeAreaView style={{ flex: 1 }} edges={['top']}><AppHeader title="Catalog" eyebrow="Lead matching profile" />
        {query.isLoading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={Theme.colors.primary} /></View> : query.isError ? <ErrorState message={query.error?.message} onRetry={() => query.refetch()} /> : <ScrollView refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => query.refetch()} tintColor={Theme.colors.primary} colors={[Theme.colors.primary]} />} contentContainerStyle={{ padding: 20, paddingBottom: 112 }}>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}><MetricTile label="Catalog categories" value={catalog.length} accent={Theme.colors.info} /><MetricTile label="Service radius" value={`${profile?.service_radius_km || 50} km`} accent={Theme.colors.success} /></View>
            <SectionTitle>Business coverage</SectionTitle>
            <View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default, marginBottom: 24 }}><View style={{ minHeight: 58, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 11 }}><MapPin size={17} color={Theme.colors.text.muted} /><View style={{ flex: 1 }}><ResolvedLocationText value={profile?.business_address || 'Business location not set'} style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 12 }} /><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 11, marginTop: 2 }}>Matched leads use this location and service radius</Text></View></View></View>
            <SectionTitle meta={`${catalog.length} categories`}>Products supplied</SectionTitle>
            {catalog.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>{catalog.map(item => <StatusBadge key={item} label={item} tone="routing" />)}</View> : <EmptyState icon={PackageSearch} title="Catalog is empty" message="Contact Yaar support to update the products your business supplies." />}
            <View style={{ borderLeftWidth: 2, borderLeftColor: Theme.colors.primary, paddingLeft: 13, marginBottom: 20, flexDirection: 'row', gap: 10 }}><LockKeyhole size={17} color={Theme.colors.primary} /><Text style={{ flex: 1, color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 12, lineHeight: 18 }}>Supplier identity, catalog, location, and service radius are verified and managed by the Yaar admin team.</Text></View>
        </ScrollView>}
    </SafeAreaView></Screen>;
}
