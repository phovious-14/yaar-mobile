import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Ban, CheckCircle2, MapPin, Send } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useToast } from '../../../components/providers/ToastProvider';
import { ActionButton, ChannelBadge, ErrorState, FormField, Screen, SectionTitle, SpecReviewCard, StatusBadge } from '../../../components/work/DesignSystem';
import Theme from '../../../constants/Theme';
import { useSupplierLead } from '../../../hooks/use-inquiries';
import { useSubmitQuote } from '../../../hooks/use-quotes';
import { ResolvedLocationText } from '../../../hooks/use-resolved-address';
import { declineRoute } from '../../../lib/api';

const units = ['pc', 'kg', 'box', 'meter', 'lot'];
const stockOptions = ['Ready stock', 'Partial stock', 'Made to order'];
const etaOptions = ['Same day', '1 day', '2 days', '3-5 days', '1 week'];
function ChoiceRow({ values, selected, onSelect }: { values: string[]; selected: string; onSelect: (value: string) => void }) {
    return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>{values.map(value => <TouchableOpacity key={value} onPress={() => onSelect(value)} style={{ minHeight: 38, paddingHorizontal: 11, borderRadius: 6, borderWidth: 1, borderColor: selected === value ? Theme.colors.primary : Theme.colors.border.default, backgroundColor: selected === value ? 'rgba(255,122,0,0.12)' : Theme.colors.card, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: selected === value ? Theme.colors.primary : Theme.colors.text.muted, fontFamily: 'System', fontWeight: '700', fontSize: 11 }}>{value}</Text></TouchableOpacity>)}</View>;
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
    const [moq, setMoq] = useState(existingQuote?.minimum_order_qty ? String(existingQuote.minimum_order_qty) : '1');
    const [stock, setStock] = useState(existingQuote?.availability || 'Ready stock');
    const [eta, setEta] = useState(existingQuote?.delivery_time || '1 day');
    const [notes, setNotes] = useState(existingQuote?.notes || '');
    const [editingQuote, setEditingQuote] = useState(false);
    useEffect(() => {
        if (!existingQuote) return;
        setPrice(existingQuote.price ? String(existingQuote.price) : '');
        setUnit(existingQuote.unit || 'pc');
        setMoq(existingQuote.minimum_order_qty ? String(existingQuote.minimum_order_qty) : '1');
        setStock(existingQuote.availability || 'Ready stock');
        setEta(existingQuote.delivery_time || '1 day');
        setNotes(existingQuote.notes || '');
    }, [existingQuote]);
    const sendQuote = async () => {
        const amount = Number(price);
        const minimum = Number(moq);
        if (!lead || !amount || amount <= 0 || !Number.isInteger(minimum) || minimum < 1) { showToast({ message: 'Enter a valid price and MOQ.', type: 'error' }); return; }
        try { await submitQuote.mutateAsync({ inquiryId: lead.id, price: amount, unit, availability: stock, deliveryTime: eta, minimumOrderQty: minimum, notes: notes.trim() }); setEditingQuote(false); await query.refetch(); showToast({ message: existingQuote ? 'Quote updated for the buyer.' : 'Quote submitted to the buyer.', type: 'success' }); }
        catch (error: any) { showToast({ message: error?.message || 'Could not submit quote', type: 'error' }); }
    };
    const decline = () => Alert.alert('Decline this lead?', 'The opportunity will move to your closed lead history.', [{ text: 'Keep lead', style: 'cancel' }, { text: 'Decline', style: 'destructive', onPress: async () => { try { await declineRoute(routeId!); showToast({ message: 'Lead declined.', type: 'info' }); router.replace('/supplier/(tabs)/leads' as any); } catch (error: any) { showToast({ message: error?.message || 'Could not decline lead', type: 'error' }); } } }]);
    if (query.isLoading) return <Screen><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: Theme.colors.text.muted }}>Loading lead...</Text></View></Screen>;
    if (query.isError || !lead) return <Screen><SafeAreaView style={{ flex: 1 }}><ErrorState message={query.error?.message || 'Lead unavailable'} onRetry={() => query.refetch()} /></SafeAreaView></Screen>;
    const closed = ['supplier_selected', 'closed', 'cancelled', 'expired'].includes(lead.status) || lead.route_status === 'declined';
    const won = lead.status === 'supplier_selected' && lead.metadata_json?.confirmed_supplier_id === existingQuote?.supplier_id;
    return <Screen><StatusBar style="light" /><SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <View style={{ minHeight: 66, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 10 }}><TouchableOpacity onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={21} color={Theme.colors.text.primary} /></TouchableOpacity><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '700', fontSize: 10 }}>{lead.code}</Text><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 18 }}>Supplier lead</Text></View><StatusBadge label={existingQuote ? 'Quoted' : closed ? 'Closed' : 'Response needed'} tone={existingQuote ? 'routing' : closed ? 'muted' : 'action'} /></View>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
            <View style={{ marginBottom: 24 }}><View style={{ flexDirection: 'row', gap: 6, marginBottom: 10 }}><ChannelBadge channel={lead.source_channel} />{lead.urgency ? <StatusBadge label={lead.urgency} tone="action" /> : null}</View><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 20, lineHeight: 27 }}>{lead.raw_message}</Text>{lead.location ? <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}><MapPin size={14} color={Theme.colors.primary} /><ResolvedLocationText value={lead.location} style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 11, flex: 1 }} /></View> : null}</View>
            <SectionTitle meta="Read only">Buyer RFQ</SectionTitle><View style={{ marginBottom: 28 }}><SpecReviewCard specs={lead.structured_json || {}} /></View>
            {existingQuote && !editingQuote ? <><SectionTitle>Your quote</SectionTitle><View style={{ borderRadius: 8, borderWidth: 1, borderColor: won ? Theme.colors.success : Theme.colors.border.default, backgroundColor: Theme.colors.card, padding: 16, marginBottom: 24 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}><CheckCircle2 size={18} color={won ? Theme.colors.success : Theme.colors.info} /><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 15 }}>{won ? 'Quote won' : closed ? 'Buyer decision recorded' : 'Quote submitted'}</Text></View><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 20 }}>Rs {existingQuote.price} / {existingQuote.unit || 'unit'}</Text><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 11, lineHeight: 18, marginTop: 7 }}>{existingQuote.availability}  /  {existingQuote.delivery_time}  /  MOQ {existingQuote.minimum_order_qty || '-'}</Text>{existingQuote.notes ? <Text style={{ color: Theme.colors.text.secondary, fontFamily: 'System', fontWeight: '400', fontSize: 12, lineHeight: 18, marginTop: 10 }}>{existingQuote.notes}</Text> : null}{!closed ? <View style={{ marginTop: 14 }}><ActionButton label="Edit quote" tone="secondary" onPress={() => setEditingQuote(true)} /></View> : null}</View></> : !closed ? <><SectionTitle>{existingQuote ? 'Edit your quote' : 'Send your quote'}</SectionTitle><FormField label="Price (INR)" value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="450" /><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase', marginBottom: 8 }}>Price unit</Text><ChoiceRow values={units} selected={unit} onSelect={setUnit} /><View style={{ height: 18 }} /><FormField label="Minimum order quantity" value={moq} onChangeText={setMoq} keyboardType="numeric" /><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase', marginBottom: 8 }}>Availability</Text><ChoiceRow values={stockOptions} selected={stock} onSelect={setStock} /><View style={{ height: 18 }} /><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase', marginBottom: 8 }}>Delivery time</Text><ChoiceRow values={etaOptions} selected={eta} onSelect={setEta} /><View style={{ height: 18 }} /><FormField label="Delivery override" value={eta} onChangeText={setEta} placeholder="Example: 10 working days" /><FormField label="Commercial notes" value={notes} onChangeText={setNotes} multiline placeholder="Taxes, freight, validity, material standard, or stock notes" /><View style={{ gap: 9 }}><ActionButton label={existingQuote ? 'Update quote' : 'Submit quote'} icon={Send} onPress={sendQuote} loading={submitQuote.isPending} disabled={!price.trim()} />{existingQuote ? <ActionButton label="Cancel edit" tone="secondary" onPress={() => setEditingQuote(false)} /> : <ActionButton label="Decline / no stock" icon={Ban} tone="secondary" onPress={decline} />}</View></> : <View style={{ paddingVertical: 20 }}><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 12 }}>This lead is closed and no longer accepts supplier responses.</Text></View>}
        </ScrollView>
    </SafeAreaView></Screen>;
}
