import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Ban, CheckCircle2, MapPin, Send, Share2 } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Alert, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useToast } from '../../../components/providers/ToastProvider';
import { AttachmentGrid } from '../../../components/work/AttachmentGrid';
import { ActionButton, ChannelBadge, ErrorState, FormField, Screen, SectionTitle, SpecReviewCard, StatusBadge } from '../../../components/work/DesignSystem';
import { SharedContactCard } from '../../../components/work/SharedContactCard';
import Theme from '../../../constants/Theme';
import { useSupplierLead } from '../../../hooks/use-inquiries';
import { useSubmitQuote } from '../../../hooks/use-quotes';
import { ResolvedLocationText } from '../../../hooks/use-resolved-address';
import { declineRoute } from '../../../lib/api';
import { logYaarEvent } from '../../../lib/observability';
import { shareTextSummary } from '../../../lib/share';
import { supplierWorkflowState, workflowLabel, workflowTone } from '../../../lib/workflow-state';

const units = ['pc', 'kg', 'box', 'meter', 'lot'];
const stockOptions = ['Ready stock', 'Partial stock', 'Made to order'];
const etaOptions = ['Same day', '1 day', '2 days', '3-5 days', '1 week'];
function ChoiceRow({ values, selected, onSelect }: { values: string[]; selected: string; onSelect: (value: string) => void }) {
    return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>{values.map(value => <TouchableOpacity key={value} onPress={() => onSelect(value)} style={{ minHeight: 40, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: selected === value ? Theme.colors.text.primary : Theme.colors.border.default, backgroundColor: selected === value ? Theme.colors.text.primary : Theme.colors.card, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: selected === value ? '#FFFFFF' : Theme.colors.text.muted, fontFamily: 'System', fontWeight: '800', fontSize: 11 }}>{value}</Text></TouchableOpacity>)}</View>;
}

export default function SupplierLeadDetail() {
    const { routeId } = useLocalSearchParams<{ routeId: string }>();
    const router = useRouter();
    const { showToast } = useToast();
    const query = useSupplierLead(routeId);
    const lead = query.data?.lead;
    const existingQuote = query.data?.quote;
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
        if (!lead || !amount || amount <= 0) { showToast({ message: 'Enter a valid price.', type: 'error' }); return; }
        const fingerprint = JSON.stringify([lead.id, amount, unit, stock, eta, notes.trim()]);
        if (quoteIdentity.current?.fingerprint !== fingerprint) {
            quoteIdentity.current = {
                fingerprint,
                key: `app-quote-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`,
            };
        }
        try { await submitQuote.mutateAsync({ inquiryId: lead.id, price: amount, unit, availability: stock, deliveryTime: eta, notes: notes.trim(), idempotencyKey: quoteIdentity.current.key }); setEditingQuote(false); await query.refetch(); await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); showToast({ message: existingQuote ? 'Quote updated for the buyer.' : 'Quote submitted to the buyer.', type: 'success' }); }
        catch (error: any) { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); showToast({ message: error?.message || 'Could not submit quote', type: 'error' }); }
    };
    const decline = () => Alert.alert('Decline this lead?', 'The opportunity will move to your closed lead history.', [{ text: 'Keep lead', style: 'cancel' }, { text: 'Decline', style: 'destructive', onPress: async () => { try { await declineRoute(routeId!); await Haptics.selectionAsync(); logYaarEvent('route_declined'); showToast({ message: 'Lead declined.', type: 'info' }); router.replace('/supplier/(tabs)/leads' as any); } catch (error: any) { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); showToast({ message: error?.message || 'Could not decline lead', type: 'error' }); } } }]);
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
    if (query.isLoading) return <Screen><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: Theme.colors.text.muted }}>Loading lead...</Text></View></Screen>;
    if (query.isError || !lead) return <Screen><SafeAreaView style={{ flex: 1 }}><ErrorState message={query.error?.message || 'Lead unavailable'} onRetry={() => query.refetch()} /></SafeAreaView></Screen>;
    const state = supplierWorkflowState(lead);
    const closed = lead.can_quote === false || ['won', 'closed'].includes(state);
    const won = state === 'won';
    const headerStatus = { label: workflowLabel(lead), tone: workflowTone(lead) };
    return <Screen><StatusBar style="dark" /><SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <View style={{ minHeight: 72, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, backgroundColor: Theme.colors.canvas, flexDirection: 'row', alignItems: 'center', gap: 10 }}><TouchableOpacity onPress={() => router.back()} style={{ width: 48, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={21} color={Theme.colors.text.primary} /></TouchableOpacity><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '800', fontSize: 10 }}>{lead.code}</Text><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '800', fontSize: 18 }}>Supplier lead</Text></View><TouchableOpacity accessibilityLabel="Share lead" onPress={shareLead} style={{ width: 44, height: 44, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, alignItems: 'center', justifyContent: 'center' }}><Share2 size={18} color={Theme.colors.text.primary} /></TouchableOpacity><StatusBadge label={headerStatus.label} tone={headerStatus.tone} /></View>
        <ScrollView refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => query.refetch()} tintColor={Theme.colors.primary} colors={[Theme.colors.primary]} />} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
            <View style={{ marginBottom: 24 }}><View style={{ flexDirection: 'row', gap: 6, marginBottom: 10 }}><ChannelBadge channel={lead.source_channel} />{lead.urgency ? <StatusBadge label={lead.urgency} tone="action" /> : null}</View><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 20, lineHeight: 27 }}>{lead.raw_message}</Text>{lead.location ? <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}><MapPin size={14} color={Theme.colors.primary} /><ResolvedLocationText value={lead.location} style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 11, flex: 1 }} /></View> : null}</View>
            <AttachmentGrid attachments={lead.attachments} />
            <SectionTitle meta="Read only">Buyer RFQ</SectionTitle><View style={{ marginBottom: 28 }}><SpecReviewCard specs={lead.structured_json || {}} /></View>
            {won && lead.shared_contact ? <SharedContactCard role="buyer" name={lead.shared_contact.name} businessName={lead.shared_contact.business_name} phone={lead.shared_contact.phone} /> : null}
            {existingQuote && !editingQuote ? <><SectionTitle>Your quote</SectionTitle><View style={{ borderRadius: 8, borderWidth: 1, borderColor: won ? Theme.colors.success : Theme.colors.border.default, backgroundColor: Theme.colors.card, padding: 16, marginBottom: 24 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}><CheckCircle2 size={18} color={won ? Theme.colors.success : Theme.colors.info} /><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '800', fontSize: 15 }}>{won ? 'Quote won' : closed ? 'Buyer decision recorded' : 'Quote submitted'}</Text></View><View style={{ flexDirection: 'row', gap: 8 }}><View style={{ flex: 1.1, minHeight: 68, borderRadius: 8, backgroundColor: Theme.colors.elevated, padding: 12, justifyContent: 'center' }}><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '800', fontSize: 10, textTransform: 'uppercase' }}>Price</Text><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '900', fontSize: 20, marginTop: 4 }}>Rs {existingQuote.price}</Text><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '700', fontSize: 10 }}>per {existingQuote.unit || 'unit'}</Text></View><View style={{ flex: 1, minHeight: 68, borderRadius: 8, backgroundColor: Theme.colors.infoSoft, padding: 12, justifyContent: 'center' }}><Text style={{ color: Theme.colors.info, fontFamily: 'System', fontWeight: '800', fontSize: 10, textTransform: 'uppercase' }}>Delivery</Text><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '800', fontSize: 13, marginTop: 4 }}>{existingQuote.delivery_time || 'Not stated'}</Text></View></View><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '600', fontSize: 11, lineHeight: 18, marginTop: 10 }}>{existingQuote.availability}</Text>{existingQuote.notes ? <Text style={{ color: Theme.colors.text.secondary, fontFamily: 'System', fontWeight: '500', fontSize: 12, lineHeight: 18, marginTop: 10 }}>{existingQuote.notes}</Text> : null}{!closed ? <View style={{ marginTop: 14 }}><ActionButton label="Edit quote" tone="secondary" onPress={() => setEditingQuote(true)} /></View> : null}</View></> : !closed ? <><SectionTitle>{existingQuote ? 'Edit your quote' : 'Send your quote'}</SectionTitle><View style={{ borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, padding: 16, marginBottom: 18 }}><FormField label="Price (INR)" value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="450" /><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '800', fontSize: 10, textTransform: 'uppercase', marginBottom: 8 }}>Price unit</Text><ChoiceRow values={units} selected={unit} onSelect={setUnit} /><View style={{ height: 18 }} /><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '800', fontSize: 10, textTransform: 'uppercase', marginBottom: 8 }}>Availability</Text><ChoiceRow values={stockOptions} selected={stock} onSelect={setStock} /><View style={{ height: 18 }} /><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '800', fontSize: 10, textTransform: 'uppercase', marginBottom: 8 }}>Delivery time</Text><ChoiceRow values={etaOptions} selected={eta} onSelect={setEta} /><View style={{ height: 18 }} /><FormField label="Delivery override" value={eta} onChangeText={setEta} placeholder="Example: 10 working days" /><FormField label="Commercial notes" value={notes} onChangeText={setNotes} multiline placeholder="Taxes, freight, validity, material standard, or stock notes" /><View style={{ gap: 9 }}><ActionButton label={existingQuote ? 'Update quote' : 'Submit quote'} icon={Send} onPress={sendQuote} loading={submitQuote.isPending} disabled={!price.trim()} />{existingQuote ? <ActionButton label="Cancel edit" tone="secondary" onPress={() => setEditingQuote(false)} /> : <ActionButton label="Decline / no stock" icon={Ban} tone="secondary" onPress={decline} />}</View></View></> : <View style={{ paddingVertical: 20 }}><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 12 }}>This lead is closed and no longer accepts supplier responses.</Text></View>}
        </ScrollView>
    </SafeAreaView></Screen>;
}
