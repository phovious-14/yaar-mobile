import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MapPin, PackageSearch, Pencil, Tags } from 'lucide-react-native';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../../components/providers/AuthProvider';
import { ActionButton, AppHeader, EmptyState, ErrorState, MetricTile, Screen, SectionTitle, StatusBadge } from '../../../components/work/DesignSystem';
import Theme from '../../../constants/Theme';
import { useProfile } from '../../../hooks/use-profile';

export default function SupplierCatalog() {
    const router = useRouter();
    const { user } = useAuth();
    const query = useProfile(user?.id);
    const profile = query.data;
    const catalog = profile?.catalog || [];
    return <Screen><StatusBar style="light" /><SafeAreaView style={{ flex: 1 }} edges={['top']}><AppHeader title="Catalog" eyebrow="Lead matching profile" />
        {query.isLoading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={Theme.colors.primary} /></View> : query.isError ? <ErrorState message={query.error?.message} onRetry={() => query.refetch()} /> : <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 112 }}>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}><MetricTile label="Catalog categories" value={catalog.length} accent={Theme.colors.info} /><MetricTile label="Service radius" value={`${profile?.service_radius_km || 50} km`} accent={Theme.colors.success} /></View>
            <SectionTitle>Business coverage</SectionTitle>
            <View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default, marginBottom: 24 }}><View style={{ minHeight: 58, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 11 }}><MapPin size={17} color={Theme.colors.text.muted} /><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'SpaceGrotesk-Bold', fontSize: 12 }}>{profile?.business_address || 'Business location not set'}</Text><Text style={{ color: Theme.colors.text.dim, fontFamily: 'SpaceGrotesk-Regular', fontSize: 11, marginTop: 2 }}>Matched leads use this location and service radius</Text></View></View></View>
            <SectionTitle meta={`${catalog.length} categories`}>Products supplied</SectionTitle>
            {catalog.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>{catalog.map(item => <StatusBadge key={item} label={item} tone="routing" />)}</View> : <EmptyState icon={PackageSearch} title="Catalog is empty" message="Add product categories so Yaar can route matching buyer requests to your business." />}
            <View style={{ borderLeftWidth: 2, borderLeftColor: Theme.colors.primary, paddingLeft: 13, marginBottom: 20, flexDirection: 'row', gap: 10 }}><Tags size={17} color={Theme.colors.primary} /><Text style={{ flex: 1, color: Theme.colors.text.muted, fontFamily: 'SpaceGrotesk-Regular', fontSize: 12, lineHeight: 18 }}>Accurate categories and service coverage improve lead quality and reduce irrelevant enquiries.</Text></View>
            <ActionButton label="Edit supplier profile" icon={Pencil} onPress={() => router.push('/profile/edit-business' as any)} />
        </ScrollView>}
    </SafeAreaView></Screen>;
}
