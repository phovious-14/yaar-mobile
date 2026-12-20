import { useRouter } from 'expo-router';
import { Bell, CheckCheck, CircleAlert, MessageSquareQuote, PackageSearch, ShieldCheck } from 'lucide-react-native';
import { ActivityIndicator, FlatList, RefreshControl, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { useAuth } from '../providers/AuthProvider';
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from '../../hooks/use-notifications';
import type { AppNotification } from '../../types';
import Theme from '../../constants/Theme';
import { MotionPressable } from '../ui/Motion';
import { BrandLogo } from './BrandLogo';
import { EmptyState, ErrorState, SectionTitle } from './DesignSystem';
import { WorkspaceTemplate } from './ScreenTemplates';

function relativeTime(value?: string | null) {
    if (!value) return '';
    const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60_000));
    if (minutes < 1) return 'Now';
    if (minutes < 60) return `${minutes}m`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h`;
    return `${Math.floor(minutes / 1440)}d`;
}

function iconFor(item: AppNotification) {
    if (item.priority === 'urgent') return { Icon: CircleAlert, color: Theme.colors.primary };
    if (String(item.data.event || '').includes('quote')) return { Icon: MessageSquareQuote, color: Theme.colors.success };
    if (item.data.persona === 'supplier') return { Icon: PackageSearch, color: Theme.colors.info };
    return { Icon: ShieldCheck, color: Theme.colors.accent };
}

export default function InboxScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const query = useNotifications(!!user);
    const markRead = useMarkNotificationRead();
    const markAll = useMarkAllNotificationsRead();
    const items = query.data?.notifications || [];

    const openItem = async (item: AppNotification) => {
        if (!item.read_at) await markRead.mutateAsync(item.id);
        if (item.data.path && item.data.path.startsWith('/')) router.push(item.data.path as any);
    };

    const header = <View style={{ minHeight: 78, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, backgroundColor: Theme.colors.canvas }}><BrandLogo size={38} /><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.dim, fontSize: 10, fontWeight: '800', textTransform: 'uppercase' }}>Activity</Text><Text style={{ color: Theme.colors.text.primary, fontSize: 25, lineHeight: 31, fontWeight: '800', marginTop: 3 }}>Inbox</Text></View>{query.data?.unread_count ? <TouchableOpacity disabled={markAll.isPending} onPress={() => markAll.mutate()} style={{ minHeight: 44, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 6 }}><CheckCheck size={17} color={Theme.colors.accent} /><Text style={{ color: Theme.colors.accent, fontSize: 11, fontWeight: '800' }}>Mark all read</Text></TouchableOpacity> : <Bell size={19} color={Theme.colors.text.dim} />}</View>;

    return <WorkspaceTemplate header={header}>
        {query.isLoading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={Theme.colors.primary} /></View> : query.isError ? <ErrorState message={query.error?.message} onRetry={() => query.refetch()} /> : (
            <FlatList
                data={items}
                keyExtractor={item => item.id}
                refreshControl={<RefreshControl refreshing={query.isFetching} onRefresh={() => query.refetch()} tintColor={Theme.colors.primary} colors={[Theme.colors.primary]} />}
                contentContainerStyle={{ padding: 20, paddingBottom: 116, flexGrow: items.length ? 0 : 1 }}
                ListHeaderComponent={<SectionTitle meta={query.data?.unread_count ? `${query.data.unread_count} unread` : 'Up to date'}>Activity</SectionTitle>}
                ListEmptyComponent={<EmptyState icon={Bell} title="No activity yet" message="New leads, quotes, approvals, and sourcing updates will stay here even when push notifications are unavailable." />}
                renderItem={({ item }) => {
                    const { Icon, color } = iconFor(item);
                    return <MotionPressable onPress={() => openItem(item)} style={{ minHeight: 82, paddingVertical: 13, flexDirection: 'row', alignItems: 'flex-start', gap: 12, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle }}><View style={{ width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: `${color}12` }}><Icon size={19} color={color} /></View><View style={{ flex: 1 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><Text numberOfLines={1} style={{ flex: 1, color: Theme.colors.text.primary, fontSize: 14, fontWeight: item.read_at ? '600' : '800' }}>{item.title}</Text>{!item.read_at ? <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: Theme.colors.primary }} /> : null}</View><Text numberOfLines={2} style={{ color: Theme.colors.text.muted, fontSize: 11, lineHeight: 16, marginTop: 4 }}>{item.body}</Text></View><Text style={{ color: Theme.colors.text.dim, fontSize: 10 }}>{relativeTime(item.created_at)}</Text></MotionPressable>;
                }}
            />
        )}
    </WorkspaceTemplate>;
}
