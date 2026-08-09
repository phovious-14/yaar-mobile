import { CircleAlert, LucideIcon } from 'lucide-react-native';
import React from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ViewStyle,
} from 'react-native';
import Theme from '../../constants/Theme';
import { ResolvedLocationText } from '../../hooks/use-resolved-address';

export type StatusTone = 'action' | 'routing' | 'ready' | 'blocked' | 'locked' | 'muted';

const toneMap: Record<StatusTone, { bg: string; text: string; border: string }> = {
    action: { bg: 'rgba(255,87,51,0.12)', text: Theme.colors.primary, border: 'rgba(255,87,51,0.28)' },
    routing: { bg: 'rgba(59,130,246,0.12)', text: Theme.colors.info, border: 'rgba(59,130,246,0.28)' },
    ready: { bg: 'rgba(16,185,129,0.12)', text: Theme.colors.success, border: 'rgba(16,185,129,0.28)' },
    blocked: { bg: 'rgba(239,68,68,0.12)', text: Theme.colors.danger, border: 'rgba(239,68,68,0.28)' },
    locked: { bg: 'rgba(139,92,246,0.12)', text: Theme.colors.locked, border: 'rgba(139,92,246,0.28)' },
    muted: { bg: 'rgba(148,163,184,0.10)', text: Theme.colors.text.muted, border: Theme.colors.border.subtle },
};

export function Screen({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
    return <View style={[{ flex: 1, backgroundColor: Theme.colors.background }, style]}>{children}</View>;
}

export function AppHeader({ title, eyebrow, right }: { title: string; eyebrow?: string; right?: React.ReactNode }) {
    return (
        <View style={{ minHeight: 74, paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, paddingRight: 12 }}>
                {eyebrow ? <Text style={{ fontFamily: 'System', fontWeight: '700', color: Theme.colors.primary, fontSize: 11, marginBottom: 3 }}>{eyebrow}</Text> : null}
                <Text style={{ fontFamily: 'System', fontWeight: '700', color: Theme.colors.text.primary, fontSize: 23 }}>{title}</Text>
            </View>
            {right}
        </View>
    );
}

export function SectionTitle({ children, meta }: { children: React.ReactNode; meta?: string }) {
    return (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <Text style={{ fontFamily: 'System', fontWeight: '700', color: Theme.colors.text.primary, fontSize: 16 }}>{children}</Text>
            {meta ? <Text style={{ fontFamily: 'System', fontWeight: '500', color: Theme.colors.text.dim, fontSize: 11 }}>{meta}</Text> : null}
        </View>
    );
}

export function StatusBadge({ label, tone = 'muted' }: { label: string; tone?: StatusTone }) {
    const colors = toneMap[tone];
    return (
        <View style={{ backgroundColor: colors.bg, borderColor: colors.border, borderWidth: 1, borderRadius: 5, paddingHorizontal: 7, paddingVertical: 4 }}>
            <Text numberOfLines={1} style={{ fontFamily: 'System', fontWeight: '700', color: colors.text, fontSize: 9, textTransform: 'uppercase' }}>{label}</Text>
        </View>
    );
}

export function ChannelBadge({ channel = 'app' }: { channel?: string }) {
    const label = channel === 'whatsapp' ? 'WhatsApp' : channel === 'webform' ? 'Webform' : 'App';
    return <StatusBadge label={label} tone="muted" />;
}

export function SegmentedControl<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string; count?: number }[]; onChange: (value: T) => void }) {
    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }} style={{ flexGrow: 0 }}>
            {options.map(option => {
                const selected = value === option.value;
                return (
                    <Pressable key={option.value} onPress={() => onChange(option.value)} style={{ minHeight: 40, borderRadius: 6, borderWidth: 1, borderColor: selected ? Theme.colors.primary : Theme.colors.border.default, backgroundColor: selected ? 'rgba(244,81,30,0.08)' : Theme.colors.card, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                        <Text style={{ fontFamily: 'System', fontWeight: '700', color: selected ? Theme.colors.primary : Theme.colors.text.secondary, fontSize: 12 }}>{option.label}</Text>
                        {option.count !== undefined ? <Text style={{ fontFamily: 'System', fontWeight: '700', color: selected ? Theme.colors.primary : Theme.colors.text.dim, fontSize: 10 }}>{option.count}</Text> : null}
                    </Pressable>
                );
            })}
        </ScrollView>
    );
}

export function ActionButton({ label, onPress, disabled, loading, tone = 'primary', icon: Icon }: { label: string; onPress?: () => void; disabled?: boolean; loading?: boolean; tone?: 'primary' | 'secondary' | 'danger'; icon?: LucideIcon }) {
    const bg = tone === 'primary' ? Theme.colors.primary : tone === 'danger' ? Theme.colors.danger : Theme.colors.card;
    const color = tone === 'secondary' ? Theme.colors.text.primary : '#FFFFFF';
    return (
        <TouchableOpacity disabled={disabled || loading} onPress={onPress} activeOpacity={0.82} style={{ minHeight: 50, borderRadius: 8, paddingHorizontal: 16, flexDirection: 'row', gap: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: disabled ? Theme.colors.elevated : bg, borderWidth: tone === 'secondary' ? 1 : 0, borderColor: Theme.colors.border.default }}>
            {loading ? <ActivityIndicator size="small" color={color} /> : Icon ? <Icon size={17} color={disabled ? Theme.colors.text.dim : color} /> : null}
            <Text numberOfLines={2} style={{ fontFamily: 'System', fontWeight: '700', color: disabled ? Theme.colors.text.dim : color, fontSize: 13, textAlign: 'center' }}>{label}</Text>
        </TouchableOpacity>
    );
}

export function WorkItemCard({ title, meta, children, onPress }: { title: string; meta?: string; children?: React.ReactNode; onPress?: () => void }) {
    return (
        <TouchableOpacity activeOpacity={0.84} onPress={onPress} style={{ backgroundColor: Theme.colors.card, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, padding: 16, marginBottom: 10 }}>
            <Text style={{ fontFamily: 'System', fontWeight: '700', color: Theme.colors.text.primary, fontSize: 16, lineHeight: 21, marginBottom: 5 }} numberOfLines={2}>{title}</Text>
            {meta ? <ResolvedLocationText value={meta} style={{ fontFamily: 'System', fontWeight: '400', color: Theme.colors.text.muted, fontSize: 12, marginBottom: children ? 12 : 0 }} /> : null}
            {children}
        </TouchableOpacity>
    );
}

export function EmptyState({ icon: Icon, title, message, actionLabel, onAction }: { icon: LucideIcon; title: string; message: string; actionLabel?: string; onAction?: () => void }) {
    return (
        <View style={{ alignItems: 'center', paddingHorizontal: 28, paddingVertical: 52 }}>
            <View style={{ width: 52, height: 52, borderRadius: 8, backgroundColor: Theme.colors.card, borderWidth: 1, borderColor: Theme.colors.border.default, alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                <Icon size={23} color={Theme.colors.text.dim} />
            </View>
            <Text style={{ fontFamily: 'System', fontWeight: '700', color: Theme.colors.text.primary, fontSize: 17, textAlign: 'center', marginBottom: 7 }}>{title}</Text>
            <Text style={{ fontFamily: 'System', fontWeight: '400', color: Theme.colors.text.muted, fontSize: 13, lineHeight: 19, textAlign: 'center', maxWidth: 300 }}>{message}</Text>
            {actionLabel && onAction ? <View style={{ width: '100%', maxWidth: 260, marginTop: 20 }}><ActionButton label={actionLabel} onPress={onAction} /></View> : null}
        </View>
    );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
    return <EmptyState icon={CircleAlert} title="Could not load this view" message={message || 'Check your connection and try again.'} actionLabel={onRetry ? 'Try again' : undefined} onAction={onRetry} />;
}

export function SpecReviewCard({ specs, onEdit }: { specs: Record<string, any>; onEdit?: (key: string, value: any) => void }) {
    const entries = Object.entries(specs || {}).filter(([key, value]) => key !== 'specs' && value !== undefined && value !== null && value !== '');
    const nested = specs?.specs && typeof specs.specs === 'object' ? Object.entries(specs.specs) : [];
    const allEntries = [...entries, ...nested].filter((entry, index, list) => list.findIndex(([key]) => key === entry[0]) === index);
    if (!allEntries.length) return <Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 13 }}>Yaar is still structuring this request.</Text>;
    return (
        <View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default }}>
            {allEntries.map(([key, value]) => (
                <TouchableOpacity key={key} disabled={!onEdit} onPress={() => onEdit?.(key, value)} style={{ minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle }}>
                    <Text style={{ fontFamily: 'System', fontWeight: '500', color: Theme.colors.text.muted, fontSize: 12, flex: 1 }}>{key.replace(/_/g, ' ')}</Text>
                    {/(?:location|address|coordinates)/i.test(key) ? <ResolvedLocationText value={String(value)} numberOfLines={2} style={{ fontFamily: 'System', fontWeight: '700', color: onEdit ? Theme.colors.primary : Theme.colors.text.primary, fontSize: 12, textAlign: 'right', flex: 1.4 }} /> : <Text numberOfLines={2} style={{ fontFamily: 'System', fontWeight: '700', color: onEdit ? Theme.colors.primary : Theme.colors.text.primary, fontSize: 12, textAlign: 'right', flex: 1.4 }}>{String(value)}</Text>}
                </TouchableOpacity>
            ))}
        </View>
    );
}

export function TimelineStep({ label, active, done }: { label: string; active?: boolean; done?: boolean }) {
    const tone: StatusTone = done ? 'ready' : active ? 'action' : 'muted';
    return (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 34 }}>
            <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: toneMap[tone].text }} />
            <Text style={{ fontFamily: 'System', fontWeight: '700', color: active || done ? Theme.colors.text.primary : Theme.colors.text.dim, fontSize: 12 }}>{label}</Text>
        </View>
    );
}

export function FormField({ label, value, onChangeText, placeholder, multiline, keyboardType = 'default', helper, editable = true }: { label: string; value: string; onChangeText: (value: string) => void; placeholder?: string; multiline?: boolean; keyboardType?: 'default' | 'numeric' | 'phone-pad'; helper?: string; editable?: boolean }) {
    return (
        <View style={{ marginBottom: 16 }}>
            <Text style={{ fontFamily: 'System', fontWeight: '700', color: Theme.colors.text.secondary, fontSize: 12, marginBottom: 8 }}>{label}</Text>
            <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={Theme.colors.text.dim} multiline={multiline} keyboardType={keyboardType} editable={editable} style={{ minHeight: multiline ? 108 : 50, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: editable ? Theme.colors.card : Theme.colors.elevated, color: editable ? Theme.colors.text.primary : Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 14, padding: 14, textAlignVertical: multiline ? 'top' : 'center' }} />
            {helper ? <Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 11, lineHeight: 16, marginTop: 7 }}>{helper}</Text> : null}
        </View>
    );
}

export function MetricTile({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
    return (
        <View style={{ flex: 1, minWidth: 100, backgroundColor: Theme.colors.card, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.subtle, padding: 14 }}>
            <Text numberOfLines={1} style={{ fontFamily: 'System', fontWeight: '700', color: accent || Theme.colors.text.primary, fontSize: 20 }}>{value}</Text>
            <Text numberOfLines={2} style={{ fontFamily: 'System', fontWeight: '400', color: Theme.colors.text.dim, fontSize: 11, marginTop: 3 }}>{label}</Text>
        </View>
    );
}

export function statusTone(status?: string): StatusTone {
    if (!status) return 'muted';
    if (['missing_specs', 'human_review', 'quote_incomplete'].includes(status)) return 'action';
    if (['ready_to_route', 'routed_to_suppliers', 'waiting_for_quotes'].includes(status)) return 'routing';
    if (['quotes_ready', 'buyer_reviewing'].includes(status)) return 'ready';
    if (['supplier_selected', 'closed'].includes(status)) return 'locked';
    if (['cancelled', 'expired', 'failed'].includes(status)) return 'blocked';
    return 'muted';
}

export const statusLabel = (status?: string) => ({
    draft_inquiry: 'Draft',
    missing_specs: 'Needs details',
    ready_to_route: 'Ready to route',
    routed_to_suppliers: 'Routing',
    waiting_for_quotes: 'Awaiting quotes',
    quote_incomplete: 'Quote needs details',
    quotes_ready: 'Quotes ready',
    buyer_reviewing: 'Quotes ready',
    supplier_selected: 'Confirmed',
    human_review: 'Team review',
    closed: 'Closed',
    cancelled: 'Cancelled',
    expired: 'Expired',
}[status || ''] || 'In progress');
