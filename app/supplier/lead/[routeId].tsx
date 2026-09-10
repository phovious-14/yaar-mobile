import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ban, Check, CheckCircle2, Clock3, MapPin, Pencil, Send, Share2 } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Alert, Platform, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useToast } from '../../../components/providers/ToastProvider';
import { AttachmentGrid } from '../../../components/work/AttachmentGrid';
import { ChatBubble, ChatDock, ChatHeader, ChatPanel, ChatProgress } from '../../../components/work/ChatUI';
import { ActionButton, ChannelBadge, ErrorState, FormField, Screen, StatusBadge } from '../../../components/work/DesignSystem';
import { SharedContactCard } from '../../../components/work/SharedContactCard';
import Theme from '../../../constants/Theme';
import { useSupplierLead } from '../../../hooks/use-inquiries';
import { useSubmitQuote } from '../../../hooks/use-quotes';
import { ResolvedLocationText } from '../../../hooks/use-resolved-address';
import { declineRoute } from '../../../lib/api';
import { logYaarEvent } from '../../../lib/observability';
import { shareTextSummary } from '../../../lib/share';
import { supplierWorkflowState, workflowLabel } from '../../../lib/workflow-state';
import { Inquiry } from '../../../types';

const units = ['pc', 'kg', 'box', 'meter', 'lot'];
const stockOptions = ['Ready stock', 'Partial stock', 'Made to order'];
const etaOptions = ['Same day', '1 day', '2 days', '3-5 days', '1 week'];
const PREVIEW_LEAD: Inquiry = {
    id: 'preview-lead',
    route_id: 'preview',
    route_status: 'sent',
    code: 'YR-2048',
    raw_message: 'Need 500 M8 x 25 stainless steel hex bolts for delivery in Peenya.',
    structured_json: { product: 'Hex bolt', size: 'M8 x 25 mm', material: 'SS 304', quantity: 500, specs: { finish: 'Plain or zinc plated' } },
    status: 'routed_to_suppliers',
    workflow_state: 'response_needed',
    missing_fields: [],
    location: 'Peenya, Bengaluru',
    urgency: 'urgent',
    source_channel: 'app',
    can_quote: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
};

function ChoiceRow({ values, selected, onSelect }: { values: string[]; selected: string; onSelect: (value: string) => void }) {
    return (
        <View style={styles.choiceRow}>
            {values.map(value => {
                const active = selected === value;
                return (
                    <TouchableOpacity key={value} onPress={() => onSelect(value)} style={[styles.choice, active && styles.choiceActive]}>
                        {active ? <Check size={13} color={Theme.colors.primary} strokeWidth={3} /> : null}
                        <Text style={[styles.choiceText, active && styles.choiceTextActive]}>{value}</Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

function ReadOnlySpecs({ specs }: { specs: Record<string, any> }) {
    const entries = Object.entries(specs || {}).filter(([key, value]) => key !== 'specs' && value !== undefined && value !== null && value !== '');
    const nested = specs?.specs && typeof specs.specs === 'object' ? Object.entries(specs.specs) : [];
    const allEntries = [...entries, ...nested].filter((entry, index, list) => list.findIndex(([key]) => key === entry[0]) === index);
    if (!allEntries.length) return null;
    return (
        <ChatPanel>
            <View style={styles.panelHeader}><Text style={styles.panelTitle}>Buyer RFQ</Text><Text style={styles.panelMeta}>Read only</Text></View>
            {allEntries.map(([key, value], index) => (
                <View key={key} style={[styles.specRow, index > 0 && styles.rowDivider]}>
                    <Text style={styles.specKey}>{key.replace(/_/g, ' ')}</Text>
                    {/(?:location|address|coordinates)/i.test(key) ? <ResolvedLocationText value={String(value)} numberOfLines={2} style={styles.specValue} /> : <Text numberOfLines={2} style={styles.specValue}>{Array.isArray(value) ? value.join(', ') : String(value)}</Text>}
                </View>
            ))}
        </ChatPanel>
    );
}

export default function SupplierLeadDetail() {
    const { routeId } = useLocalSearchParams<{ routeId: string }>();
    const isPreview = __DEV__ && Platform.OS === 'web' && routeId === 'preview';
    const router = useRouter();
    const { showToast } = useToast();
    const query = useSupplierLead(isPreview ? undefined : routeId);
    const lead = isPreview ? PREVIEW_LEAD : query.data?.lead;
    const existingQuote = isPreview ? undefined : query.data?.quote;
    const submitQuote = useSubmitQuote();
    const [price, setPrice] = useState(existingQuote?.price ? String(existingQuote.price) : '');
    const [unit, setUnit] = useState(existingQuote?.unit || 'pc');
    const [stock, setStock] = useState(existingQuote?.availability || 'Ready stock');
    const [eta, setEta] = useState(existingQuote?.delivery_time || '1 day');
    const [notes, setNotes] = useState(existingQuote?.notes || '');
    const [editingQuote, setEditingQuote] = useState(false);
    const quoteIdentity = useRef<{ fingerprint: string; key: string } | null>(null);

    useEffect(() => {
        if (!existingQuote) return;
        setPrice(existingQuote.price ? String(existingQuote.price) : '');
        setUnit(existingQuote.unit || 'pc');
        setStock(existingQuote.availability || 'Ready stock');
        setEta(existingQuote.delivery_time || '1 day');
        setNotes(existingQuote.notes || '');
    }, [existingQuote]);

    const sendQuote = async () => {
        const amount = Number(price);
        if (!lead || !amount || amount <= 0) {
            showToast({ message: 'Enter a valid price.', type: 'error' });
            return;
        }
        const fingerprint = JSON.stringify([lead.id, amount, unit, stock, eta, notes.trim()]);
        if (quoteIdentity.current?.fingerprint !== fingerprint) {
            quoteIdentity.current = { fingerprint, key: `app-quote-${Date.now()}-${Math.random().toString(36).slice(2, 12)}` };
        }
        try {
            await submitQuote.mutateAsync({ inquiryId: lead.id, price: amount, unit, availability: stock, deliveryTime: eta, notes: notes.trim(), idempotencyKey: quoteIdentity.current.key });
            setEditingQuote(false);
            await query.refetch();
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            showToast({ message: existingQuote ? 'Quote updated for the buyer.' : 'Quote submitted to the buyer.', type: 'success' });
        } catch (error: any) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            showToast({ message: error?.message || 'Could not submit quote', type: 'error' });
        }
    };
    const decline = () => Alert.alert(
        'Decline this lead?',
        'The opportunity will move to your closed lead history.',
        [
            { text: 'Keep lead', style: 'cancel' },
            { text: 'Decline', style: 'destructive', onPress: async () => {
                try {
                    await declineRoute(routeId!);
                    await Haptics.selectionAsync();
                    logYaarEvent('route_declined');
                    showToast({ message: 'Lead declined.', type: 'info' });
                    router.replace('/supplier/(tabs)/leads' as any);
                } catch (error: any) {
                    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                    showToast({ message: error?.message || 'Could not decline lead', type: 'error' });
                }
            } },
        ],
    );
    const shareLead = async () => {
        if (!lead) return;
        const summary = [
            `Yaar supplier lead ${lead.code || lead.id}`,
            '',
            lead.raw_message,
            lead.location ? `Area: ${lead.location}` : null,
            lead.urgency ? `Priority: ${lead.urgency}` : null,
            existingQuote ? `Your quote: Rs ${existingQuote.price} / ${existingQuote.unit || 'unit'}, ${existingQuote.delivery_time || 'delivery not stated'}` : 'Quote not submitted yet',
        ].filter(Boolean).join('\n');
        try {
            await shareTextSummary('Share Yaar lead', summary, lead.code || lead.id);
            logYaarEvent('supplier_lead_shared', { quoted: Boolean(existingQuote) });
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not open the share sheet', type: 'error' });
        }
    };

    if (!isPreview && query.isLoading) return <Screen><View style={styles.center}><Text style={styles.loadingText}>Opening lead...</Text></View></Screen>;
    if ((!isPreview && query.isError) || !lead) return <Screen><SafeAreaView style={styles.flex}><ErrorState message={query.error?.message || 'Lead unavailable'} onRetry={() => query.refetch()} /></SafeAreaView></Screen>;

    const state = supplierWorkflowState(lead);
    const closed = lead.can_quote === false || ['won', 'closed'].includes(state);
    const won = state === 'won';
    const headerTitle = won ? 'Quote won' : existingQuote ? 'Quote submitted' : 'Matched buyer request';
    const progress = [
        { label: 'Lead received', complete: true },
        { label: 'Quote submitted', complete: Boolean(existingQuote), active: !existingQuote && !closed },
        { label: 'Buyer decision', complete: won || state === 'closed', active: state === 'quote_submitted' },
    ];

    return (
        <Screen>
            <StatusBar style="dark" />
            <SafeAreaView style={styles.flex} edges={['top', 'bottom']}>
                <ChatHeader
                    title={headerTitle}
                    subtitle={[lead.code, workflowLabel(lead)].filter(Boolean).join('  ·  ')}
                    onBack={() => router.back()}
                    right={<TouchableOpacity accessibilityLabel="Share lead" onPress={shareLead} style={styles.headerAction}><Share2 size={18} color={Theme.colors.text.primary} /></TouchableOpacity>}
                />
                <ScrollView
                    refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => query.refetch()} tintColor={Theme.colors.primary} colors={[Theme.colors.primary]} />}
                    contentContainerStyle={styles.content}
                >
                    <ChatBubble>
                        <Text style={styles.assistantText}>
                            {won
                                ? 'The buyer selected your quote. Coordinate delivery and payment directly.'
                                : existingQuote
                                    ? 'Your quote is with the buyer. You can update it until they make a decision.'
                                    : 'This request matches your catalog and delivery service area.'}
                        </Text>
                    </ChatBubble>

                    <ChatBubble side="user" meta="Buyer RFQ · Read only" style={styles.requestBubble}>
                        <View style={styles.badgeRow}><ChannelBadge channel={lead.source_channel} />{lead.urgency ? <StatusBadge label={lead.urgency} tone="action" /> : null}</View>
                        <Text style={styles.requestText}>{lead.raw_message}</Text>
                        {lead.location ? <View style={styles.locationRow}><MapPin size={14} color={Theme.colors.accent} /><ResolvedLocationText value={lead.location} style={styles.locationText} /></View> : null}
                    </ChatBubble>

                    {lead.attachments?.length ? <ChatBubble side="user"><AttachmentGrid attachments={lead.attachments} /></ChatBubble> : null}
                    <ReadOnlySpecs specs={lead.structured_json || {}} />

                    <Text style={styles.sectionLabel}>Lead progress</Text>
                    <ChatProgress steps={progress} />

                    {won && lead.shared_contact ? <SharedContactCard role="buyer" name={lead.shared_contact.name} businessName={lead.shared_contact.business_name} phone={lead.shared_contact.phone} /> : null}

                    {existingQuote && !editingQuote ? (
                        <>
                            <ChatBubble side="user" meta="Sent to buyer" style={styles.quoteBubble}>
                                <View style={styles.quoteTitleRow}><Text style={styles.quoteTitle}>My quote</Text><CheckCircle2 size={18} color={won ? Theme.colors.success : Theme.colors.info} /></View>
                                <Text style={styles.quotePrice}>Rs {existingQuote.price} <Text style={styles.quoteUnit}>/ {existingQuote.unit || 'unit'}</Text></Text>
                                <View style={styles.quoteFacts}><Text style={styles.quoteFact}>{existingQuote.availability || 'Stock not stated'}</Text><Text style={styles.quoteFact}>{existingQuote.delivery_time || 'Delivery not stated'}</Text></View>
                                {existingQuote.notes ? <Text style={styles.quoteNotes}>{existingQuote.notes}</Text> : null}
                            </ChatBubble>
                            {!closed ? (
                                <ChatPanel style={styles.actionPanel}>
                                    <View style={styles.waitingRow}><Clock3 size={18} color={Theme.colors.info} /><View style={styles.flex}><Text style={styles.panelTitle}>Buyer decision pending</Text><Text style={styles.panelBody}>You can still update commercial terms before the buyer selects a supplier.</Text></View></View>
                                    <ActionButton label="Edit quote" icon={Pencil} tone="secondary" onPress={() => setEditingQuote(true)} />
                                </ChatPanel>
                            ) : null}
                        </>
                    ) : !closed ? (
                        <>
                            <ChatBubble>
                                <Text style={styles.assistantText}>Add your commercial terms. The buyer will compare price, stock, and delivery.</Text>
                            </ChatBubble>
                            <ChatPanel style={styles.quoteForm}>
                                <View style={styles.panelHeader}><Text style={styles.panelTitle}>{existingQuote ? 'Edit your quote' : 'Prepare quote'}</Text><Text style={styles.panelMeta}>INR</Text></View>
                                <View style={styles.formContent}>
                                    <FormField label="Price" value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="450" />
                                    <Text style={styles.fieldLabel}>Price unit</Text>
                                    <ChoiceRow values={units} selected={unit} onSelect={setUnit} />
                                    <Text style={styles.fieldLabel}>Availability</Text>
                                    <ChoiceRow values={stockOptions} selected={stock} onSelect={setStock} />
                                    <Text style={styles.fieldLabel}>Delivery time</Text>
                                    <ChoiceRow values={etaOptions} selected={eta} onSelect={setEta} />
                                    <View style={styles.fieldSpacer} />
                                    <FormField label="Delivery override" value={eta} onChangeText={setEta} placeholder="Example: 10 working days" />
                                    <FormField label="Commercial notes" value={notes} onChangeText={setNotes} multiline placeholder="Taxes, freight, validity, material standard, or stock notes" />
                                    <ActionButton label={existingQuote ? 'Update quote' : 'Submit quote'} icon={Send} onPress={sendQuote} loading={submitQuote.isPending} disabled={!price.trim()} />
                                    {existingQuote ? <View style={styles.secondaryAction}><ActionButton label="Cancel edit" tone="secondary" onPress={() => setEditingQuote(false)} /></View> : <TouchableOpacity onPress={decline} style={styles.declineAction}><Ban size={16} color={Theme.colors.danger} /><Text style={styles.declineText}>Decline / no stock</Text></TouchableOpacity>}
                                </View>
                            </ChatPanel>
                        </>
                    ) : (
                        <ChatPanel style={styles.closedPanel}><Text style={styles.panelTitle}>{won ? 'Quote accepted' : 'Lead closed'}</Text><Text style={styles.panelBody}>{won ? 'The buyer contact is available above for fulfilment coordination.' : 'This lead no longer accepts supplier responses and remains in your history.'}</Text></ChatPanel>
                    )}
                </ScrollView>

                {!existingQuote && !closed ? (
                    <ChatDock label="Review the buyer RFQ before quoting" actionLabel="Submit quote" onPress={sendQuote} loading={submitQuote.isPending} />
                ) : (
                    <ChatDock label={won ? 'Buyer contact unlocked for fulfilment' : closed ? 'This lead is closed' : 'Waiting for the buyer’s decision'} />
                )}
            </SafeAreaView>
        </Screen>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    loadingText: { color: Theme.colors.text.muted, fontSize: 13, fontWeight: '600' },
    headerAction: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, alignItems: 'center', justifyContent: 'center' },
    content: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 28 },
    assistantText: { color: Theme.colors.text.secondary, fontSize: 14, lineHeight: 20, fontWeight: '500' },
    requestBubble: { maxWidth: '92%' },
    badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 9 },
    requestText: { color: Theme.colors.text.primary, fontSize: 15, lineHeight: 21, fontWeight: '800' },
    locationRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 9 },
    locationText: { flex: 1, color: Theme.colors.text.muted, fontSize: 11, lineHeight: 16, fontWeight: '600' },
    panelHeader: { minHeight: 46, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle },
    panelTitle: { color: Theme.colors.text.primary, fontSize: 14, lineHeight: 19, fontWeight: '800' },
    panelMeta: { color: Theme.colors.text.dim, fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
    panelBody: { color: Theme.colors.text.muted, fontSize: 11, lineHeight: 17, marginTop: 4, marginBottom: 13, fontWeight: '500' },
    specRow: { minHeight: 50, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
    rowDivider: { borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle },
    specKey: { width: '35%', color: Theme.colors.text.muted, fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
    specValue: { flex: 1, color: Theme.colors.text.primary, fontSize: 12, lineHeight: 16, textAlign: 'right', fontWeight: '800' },
    sectionLabel: { color: Theme.colors.text.secondary, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', marginBottom: 10 },
    quoteBubble: { maxWidth: '90%' },
    quoteTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    quoteTitle: { color: Theme.colors.primary, fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
    quotePrice: { color: Theme.colors.text.primary, fontSize: 24, lineHeight: 31, fontWeight: '900', marginTop: 10 },
    quoteUnit: { color: Theme.colors.text.secondary, fontSize: 12, fontWeight: '700' },
    quoteFacts: { flexDirection: 'row', gap: 8, marginTop: 8 },
    quoteFact: { flex: 1, color: Theme.colors.text.secondary, fontSize: 11, lineHeight: 16, fontWeight: '700' },
    quoteNotes: { color: Theme.colors.text.muted, fontSize: 11, lineHeight: 16, borderTopWidth: 1, borderTopColor: 'rgba(244,81,30,0.14)', paddingTop: 9, marginTop: 10 },
    actionPanel: { padding: 14, marginLeft: 43 },
    waitingRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    quoteForm: { marginLeft: 43 },
    formContent: { padding: 14 },
    fieldLabel: { color: Theme.colors.text.secondary, fontSize: 11, fontWeight: '800', marginTop: 4, marginBottom: 8 },
    fieldSpacer: { height: 15 },
    choiceRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 16 },
    choice: { minHeight: 40, paddingHorizontal: 11, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
    choiceActive: { borderColor: Theme.colors.primary, backgroundColor: Theme.colors.primarySoft },
    choiceText: { color: Theme.colors.text.muted, fontSize: 11, fontWeight: '800' },
    choiceTextActive: { color: Theme.colors.primary },
    secondaryAction: { marginTop: 9 },
    declineAction: { minHeight: 46, marginTop: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
    declineText: { color: Theme.colors.danger, fontSize: 12, fontWeight: '800' },
    closedPanel: { padding: 15 },
});
