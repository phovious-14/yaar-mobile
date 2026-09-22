import { CircleAlert, LucideIcon } from 'lucide-react-native';
import React from 'react';
import { Pressable, View, ViewStyle } from 'react-native';
import { Text } from '@/components/ui/Typography';
import {
    Button,
    Card,
    Chip,
    HelperText,
    Searchbar,
    Surface as PaperSurface,
    TextInput,
    TouchableRipple,
} from 'react-native-paper';
import Theme from '../../constants/Theme';
import { ResolvedLocationText } from '../../hooks/use-resolved-address';
import { MotionView } from '../ui/Motion';

export type StatusTone = 'action' | 'routing' | 'ready' | 'blocked' | 'locked' | 'muted';

const toneMap: Record<StatusTone, { bg: string; text: string; border: string }> = {
    action: { bg: Theme.colors.primarySoft, text: Theme.colors.primary, border: 'rgba(244,81,30,0.24)' },
    routing: { bg: Theme.colors.infoSoft, text: Theme.colors.info, border: 'rgba(21,101,192,0.20)' },
    ready: { bg: Theme.colors.successSoft, text: Theme.colors.success, border: 'rgba(21,128,61,0.20)' },
    blocked: { bg: Theme.colors.dangerSoft, text: Theme.colors.danger, border: 'rgba(198,40,40,0.18)' },
    locked: { bg: 'rgba(139,92,246,0.12)', text: Theme.colors.locked, border: 'rgba(139,92,246,0.28)' },
    muted: { bg: Theme.colors.elevated, text: Theme.colors.text.muted, border: Theme.colors.border.subtle },
};

export function Screen({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
    return <View style={[{ flex: 1, backgroundColor: Theme.colors.background }, style]}>{children}</View>;
}
export function AppHeader({ title, eyebrow, right }: { title: string; eyebrow?: string; right?: React.ReactNode }) {
    return (
        <View style={{ minHeight: 76, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, backgroundColor: Theme.colors.canvas, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, paddingRight: 12 }}>
                {eyebrow ? <Text style={{ fontFamily: 'System', fontWeight: '800', color: Theme.colors.text.dim, fontSize: 10, marginBottom: 5, textTransform: 'uppercase' }}>{eyebrow}</Text> : null}
                <Text style={{ fontFamily: 'System', fontWeight: '800', color: Theme.colors.text.primary, fontSize: 24, lineHeight: 29 }}>{title}</Text>
            </View>
            {right}
        </View>
    );
}

export function Surface({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
    return (
        <PaperSurface elevation={0} style={[{ backgroundColor: Theme.colors.card, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, padding: 16 }, style]}>
            {children}
        </PaperSurface>
    );
}

export function SectionTitle({ children, meta }: { children: React.ReactNode; meta?: string }) {
    return (
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 10, gap: 12 }}>
            <Text style={{ fontFamily: 'System', fontWeight: '800', color: Theme.colors.text.primary, fontSize: 15, lineHeight: 20 }}>{children}</Text>
            {meta ? <Text numberOfLines={1} style={{ fontFamily: 'System', fontWeight: '700', color: Theme.colors.text.dim, fontSize: 10, textTransform: 'uppercase' }}>{meta}</Text> : null}
        </View>
    );
}

export function StatusBadge({ label, tone = 'muted' }: { label: string; tone?: StatusTone }) {
    const colors = toneMap[tone];
    return (
        <Chip
            compact
            mode="outlined"
            textStyle={{ fontFamily: 'System', fontWeight: '800', color: colors.text, fontSize: 10, textTransform: 'uppercase', lineHeight: 13 }}
            style={{ minHeight: 26, borderRadius: 6, backgroundColor: colors.bg, borderColor: colors.border }}
        >
            {label}
        </Chip>
    );
}

export function ChannelBadge({ channel = 'app' }: { channel?: string }) {
    const label = channel === 'whatsapp' ? 'WhatsApp' : channel === 'webform' ? 'Webform' : 'App';
    return <StatusBadge label={label} tone="muted" />;
}

export function SegmentedControl<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string; count?: number }[]; onChange: (value: T) => void }) {
    return (
        <View style={{ flexDirection: 'row', paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle }}>
            {options.map(option => {
                const selected = value === option.value;
                return (
                    <Pressable
                        key={option.value}
                        onPress={() => onChange(option.value)}
                        accessibilityRole="tab"
                        accessibilityState={{ selected }}
                        style={{ flex: 1, minWidth: 0, minHeight: 56, borderBottomWidth: 3, borderBottomColor: selected ? Theme.colors.primary : 'transparent', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 }}
                    >
                        <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: selected ? Theme.colors.primary : Theme.colors.text.secondary, fontSize: 12, fontWeight: selected ? '800' : '700' }}>{option.label}</Text>
                        {option.count !== undefined ? <Text style={{ color: selected ? Theme.colors.primary : Theme.colors.text.dim, fontSize: 11, fontWeight: '700', marginTop: 2 }}>{option.count}</Text> : null}
                    </Pressable>
                );
            })}
        </View>
    );
}

export function ActionButton({ label, onPress, disabled, loading, tone = 'primary', icon: Icon }: { label: string; onPress?: () => void; disabled?: boolean; loading?: boolean; tone?: 'primary' | 'secondary' | 'danger'; icon?: LucideIcon }) {
    const bg = tone === 'primary' ? Theme.colors.actionPrimary : tone === 'danger' ? Theme.colors.danger : Theme.colors.card;
    const color = tone === 'secondary' ? Theme.colors.text.primary : '#FFFFFF';
    return (
        <Button
            mode={tone === 'secondary' ? 'outlined' : 'contained'}
            onPress={onPress}
            disabled={disabled || loading}
            loading={loading}
            buttonColor={disabled ? Theme.colors.elevated : bg}
            textColor={disabled ? Theme.colors.text.dim : color}
            icon={Icon && !loading ? ({ size, color: iconColor }) => <Icon size={Math.min(size, 18)} color={iconColor} /> : undefined}
            contentStyle={{ minHeight: 52, paddingHorizontal: 8 }}
            labelStyle={{ fontFamily: 'System', fontWeight: '800', fontSize: 14, letterSpacing: 0, textAlign: 'center' }}
            style={{ borderRadius: 8, borderColor: Theme.colors.border.default }}
        >
            {label}
        </Button>
    );
}

export function SearchField({ value, onChangeText, placeholder }: { value: string; onChangeText: (value: string) => void; placeholder: string }) {
    return (
        <Searchbar
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            elevation={0}
            iconColor={Theme.colors.text.dim}
            inputStyle={{ minHeight: 0, color: Theme.colors.text.primary, fontFamily: 'System', fontSize: 13 }}
            style={{ height: 48, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card }}
        />
    );
}

export function WorkItemCard({ title, meta, children, onPress }: { title: string; meta?: string; children?: React.ReactNode; onPress?: () => void }) {
    return (
        <Card mode="outlined" onPress={onPress} style={{ backgroundColor: Theme.colors.card, borderRadius: 8, borderColor: Theme.colors.border.default, marginBottom: 10 }}>
            <Card.Content style={{ padding: 16 }}>
                <Text style={{ fontFamily: 'System', fontWeight: '800', color: Theme.colors.text.primary, fontSize: 16, lineHeight: 22, marginBottom: 5 }} numberOfLines={2}>{title}</Text>
                {meta ? <ResolvedLocationText value={meta} style={{ fontFamily: 'System', fontWeight: '500', color: Theme.colors.text.muted, fontSize: 12, marginBottom: children ? 12 : 0 }} /> : null}
                {children}
            </Card.Content>
        </Card>
    );
}

export function EmptyState({ icon: Icon, title, message, actionLabel, onAction }: { icon: LucideIcon; title: string; message: string; actionLabel?: string; onAction?: () => void }) {
    return (
        <MotionView style={{ alignItems: 'center', paddingHorizontal: 28, paddingVertical: 52 }}>
            <View style={{ width: 52, height: 52, borderRadius: 8, backgroundColor: Theme.colors.card, borderWidth: 1, borderColor: Theme.colors.border.default, alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                <Icon size={23} color={Theme.colors.text.dim} />
            </View>
            <Text style={{ fontFamily: 'System', fontWeight: '800', color: Theme.colors.text.primary, fontSize: 17, textAlign: 'center', marginBottom: 7 }}>{title}</Text>
            <Text style={{ fontFamily: 'System', fontWeight: '400', color: Theme.colors.text.muted, fontSize: 13, lineHeight: 19, textAlign: 'center', maxWidth: 300 }}>{message}</Text>
            {actionLabel && onAction ? <View style={{ width: '100%', maxWidth: 260, marginTop: 20 }}><ActionButton label={actionLabel} onPress={onAction} /></View> : null}
        </MotionView>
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
        <View style={{ borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, overflow: 'hidden' }}>
            {allEntries.map(([key, value]) => (
                <TouchableRipple key={key} disabled={!onEdit} onPress={() => onEdit?.(key, value)} style={{ minHeight: 48, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle }}>
                    <>
                    <Text style={{ fontFamily: 'System', fontWeight: '700', color: Theme.colors.text.muted, fontSize: 12, flex: 1, textTransform: 'capitalize' }}>{key.replace(/_/g, ' ')}</Text>
                    {/(?:location|address|coordinates)/i.test(key) ? <ResolvedLocationText value={String(value)} numberOfLines={2} style={{ fontFamily: 'System', fontWeight: '800', color: onEdit ? Theme.colors.primary : Theme.colors.text.primary, fontSize: 12, textAlign: 'right', flex: 1.4 }} /> : <Text numberOfLines={2} style={{ fontFamily: 'System', fontWeight: '800', color: onEdit ? Theme.colors.primary : Theme.colors.text.primary, fontSize: 12, textAlign: 'right', flex: 1.4 }}>{String(value)}</Text>}
                    </>
                </TouchableRipple>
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
        <View style={{ marginBottom: helper ? 8 : 16 }}>
            <TextInput
                mode="outlined"
                label={label}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                multiline={multiline}
                keyboardType={keyboardType}
                editable={editable}
                outlineColor={Theme.colors.border.default}
                activeOutlineColor={Theme.colors.accent}
                textColor={editable ? Theme.colors.text.primary : Theme.colors.text.muted}
                style={{ minHeight: multiline ? 118 : 52, backgroundColor: editable ? Theme.colors.card : Theme.colors.elevated, fontSize: 15 }}
                contentStyle={{ paddingTop: multiline ? 12 : undefined, textAlignVertical: multiline ? 'top' : 'center' }}
            />
            {helper ? <HelperText type="info" visible style={{ color: Theme.colors.text.dim }}>{helper}</HelperText> : null}
        </View>
    );
}

export function MetricTile({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
    return (
        <PaperSurface elevation={0} style={{ flex: 1, minWidth: 100, backgroundColor: Theme.colors.card, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.subtle, padding: 14 }}>
            <Text numberOfLines={1} style={{ fontFamily: 'System', fontWeight: '700', color: accent || Theme.colors.text.primary, fontSize: 20 }}>{value}</Text>
            <Text numberOfLines={2} style={{ fontFamily: 'System', fontWeight: '400', color: Theme.colors.text.dim, fontSize: 11, marginTop: 3 }}>{label}</Text>
        </PaperSurface>
    );
}
