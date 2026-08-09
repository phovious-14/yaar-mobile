import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Check, ChevronRight, Clock3, ListChecks, MapPin, PackageCheck, PenLine, Phone, Send, Sparkles, Tag, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, Linking, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../components/providers/AuthProvider';
import { useToast } from '../../components/providers/ToastProvider';
import { ActionButton, ChannelBadge, ErrorState, FormField, Screen, SectionTitle, SpecReviewCard, StatusBadge, TimelineStep, statusLabel, statusTone } from '../../components/work/DesignSystem';
import Theme from '../../constants/Theme';
import { useAnswerInquirySpec, useApproveInquiry, useInquiry, useUpdateInquirySpecs } from '../../hooks/use-inquiries';
import { useProfile } from '../../hooks/use-profile';
import { ResolvedLocationText } from '../../hooks/use-resolved-address';
import { useConfirmQuote, useQuotesForInquiry, useSubmitQuote } from '../../hooks/use-quotes';
import { declineRoute } from '../../lib/api';
import { Quote, SpecQuestion } from '../../types';

const units = ['pc', 'kg', 'box', 'meter', 'lot'];
const EMPTY_QUOTES: Quote[] = [];
const availabilityOptions = ['Ready stock', 'Partial stock', 'Made to order'];
const etaOptions = ['Same day', '1 day', '2 days', '3-5 days', '1 week'];

function deliveryDays(value?: string) {
    if (!value) return Number.MAX_SAFE_INTEGER;
    const normalized = value.toLowerCase();
    if (normalized.includes('same') || normalized.includes('ready') || normalized.includes('stock')) return 0;
    const match = normalized.match(/\d+/);
    return match ? Number(match[0]) : Number.MAX_SAFE_INTEGER;
}

function ChoiceRow({ values, selected, onSelect }: { values: string[]; selected: string; onSelect: (value: string) => void }) {
    return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>{values.map(value => <TouchableOpacity key={value} onPress={() => onSelect(value)} style={{ minHeight: 36, paddingHorizontal: 11, borderRadius: 6, borderWidth: 1, borderColor: selected === value ? Theme.colors.foreground : Theme.colors.border.default, backgroundColor: selected === value ? Theme.colors.foreground : Theme.colors.card, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: selected === value ? Theme.colors.background : Theme.colors.text.muted, fontFamily: 'System', fontWeight: '700', fontSize: 11 }}>{value}</Text></TouchableOpacity>)}</View>;
}

function fieldLabel(value: string) {
    return value.replace(/_/g, ' ').replace(/\b\w/g, character => character.toUpperCase());
}

function SpecQuestionPanel({
    question,
    missingFields,
    customValue,
    customOpen,
    selectedOption,
    loading,
    onCustomChange,
    onToggleCustom,
    onAnswer,
}: {
    question: SpecQuestion;
    missingFields: string[];
    customValue: string;
    customOpen: boolean;
    selectedOption: string;
    loading: boolean;
    onCustomChange: (value: string) => void;
    onToggleCustom: () => void;
    onAnswer: (value?: string) => void;
}) {
    const remainingFields = missingFields.filter(field => field !== question.field);
    const total = question.progress?.total || Math.max(missingFields.length, 1);
    const current = question.progress?.current || Math.max(total - missingFields.length + 1, 1);
    const progress = Math.min(current / total, 1);

    return (
        <View style={{ borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,122,0,0.36)', backgroundColor: Theme.colors.card, overflow: 'hidden', marginBottom: 18 }}>
            <View style={{ paddingHorizontal: 16, paddingTop: 15, paddingBottom: 13, backgroundColor: 'rgba(255,122,0,0.06)', borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Sparkles size={15} color={Theme.colors.primary} /><Text style={{ color: Theme.colors.primary, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase' }}>AI specification check</Text></View>
                    <Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '700', fontSize: 10 }}>Step {current} of {total}</Text>
                </View>
                <View style={{ height: 3, marginTop: 11, borderRadius: 2, backgroundColor: Theme.colors.elevated, overflow: 'hidden' }}><View style={{ width: `${progress * 100}%`, height: '100%', backgroundColor: Theme.colors.primary }} /></View>
            </View>

            <View style={{ padding: 16 }}>
                <Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase', marginBottom: 6 }}>{question.label}</Text>
                <Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 18, lineHeight: 24, marginBottom: 15 }}>{question.question}</Text>

                {question.options.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 13 }}>{question.options.map(option => {
                    const selected = selectedOption === option;
                    return <TouchableOpacity key={option} disabled={loading} onPress={() => onAnswer(option)} activeOpacity={0.8} style={{ minHeight: 44, minWidth: '47%', flexGrow: 1, flexBasis: '47%', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 7, borderWidth: 1, borderColor: selected ? Theme.colors.primary : Theme.colors.border.default, backgroundColor: selected ? 'rgba(255,122,0,0.12)' : Theme.colors.elevated, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, opacity: loading && !selected ? 0.5 : 1 }}><Text style={{ flex: 1, color: selected ? Theme.colors.primary : Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 12, lineHeight: 17 }}>{option}</Text><ChevronRight size={14} color={selected ? Theme.colors.primary : Theme.colors.text.dim} /></TouchableOpacity>;
                })}</View> : null}

                {question.options.length && question.allow_custom !== false ? <TouchableOpacity disabled={loading} onPress={onToggleCustom} style={{ minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: customOpen ? 14 : 0 }}><PenLine size={15} color={Theme.colors.text.muted} /><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '700', fontSize: 12 }}>{customOpen ? 'Hide custom answer' : 'Enter a different value'}</Text></TouchableOpacity> : null}
                {customOpen || !question.options.length ? <><FormField label={question.label} value={customValue} onChangeText={onCustomChange} placeholder={`Enter ${question.label.toLowerCase()}`} /><ActionButton label="Save and continue" icon={Check} onPress={() => onAnswer()} loading={loading} disabled={!customValue.trim()} /></> : null}

                {remainingFields.length ? <View style={{ flexDirection: 'row', gap: 9, borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle, marginTop: 16, paddingTop: 13 }}><ListChecks size={15} color={Theme.colors.text.dim} /><Text style={{ flex: 1, color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 11, lineHeight: 17 }}>Next: {remainingFields.map(fieldLabel).join(', ')}</Text></View> : null}
            </View>
        </View>
    );
}

function QuoteCard({ quote, cheapest, fastest, selected, disabled, onConfirm }: { quote: Quote; cheapest: boolean; fastest: boolean; selected: boolean; disabled: boolean; onConfirm: () => void }) {
    return (
        <View style={{ borderRadius: 8, borderWidth: 1, borderColor: selected ? Theme.colors.locked : Theme.colors.border.default, backgroundColor: Theme.colors.card, padding: 16, marginBottom: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 13 }}>
                <View style={{ flex: 1 }}><Text style={{ fontFamily: 'System', fontWeight: '700', color: Theme.colors.text.primary, fontSize: 16 }}>{quote.supplier?.business_name || quote.supplier?.name || 'Supplier'}</Text><ResolvedLocationText value={quote.supplier?.location} style={{ fontFamily: 'System', fontWeight: '400', color: Theme.colors.text.dim, fontSize: 11, marginTop: 2 }} /></View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 5 }}>{cheapest ? <StatusBadge label="Lowest price" tone="ready" /> : null}{fastest ? <StatusBadge label="Fastest" tone="action" /> : null}{selected ? <StatusBadge label="Selected" tone="locked" /> : null}</View>
            </View>
            <View style={{ flexDirection: 'row', gap: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: Theme.colors.border.subtle, paddingVertical: 12, marginBottom: 13 }}>
                <View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '500', fontSize: 10, textTransform: 'uppercase' }}>Price</Text><Text numberOfLines={1} style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 17, marginTop: 3 }}>Rs {quote.price ?? '-'} / {quote.unit || 'unit'}</Text></View>
                <View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '500', fontSize: 10, textTransform: 'uppercase' }}>Delivery</Text><Text numberOfLines={2} style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 12, marginTop: 3 }}>{quote.delivery_time || 'Not stated'}</Text></View>
            </View>
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: quote.notes ? 12 : 15 }}><Text style={{ flex: 1, color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 11 }}>Availability: {quote.availability || 'Not stated'}</Text><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 11 }}>MOQ: {quote.minimum_order_qty || '-'}</Text></View>
            {quote.notes ? <Text style={{ color: Theme.colors.text.secondary, fontFamily: 'System', fontWeight: '400', fontSize: 12, lineHeight: 18, marginBottom: 14 }}>{quote.notes}</Text> : null}
            {!disabled ? <ActionButton label="Select this supplier" onPress={onConfirm} /> : null}
        </View>
    );
}

export default function InquiryDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const isSupplier = user?.role === 'supplier';
    const profile = useProfile(user?.id);
    const inquiryQuery = useInquiry(id);
    const quotesQuery = useQuotesForInquiry(id);
    const inquiry = inquiryQuery.data;
    const quotes = quotesQuery.data || EMPTY_QUOTES;
    const answerSpec = useAnswerInquirySpec(id);
    const updateSpecs = useUpdateInquirySpecs(id);
    const approve = useApproveInquiry(id);
    const submitQuote = useSubmitQuote();
    const confirmQuote = useConfirmQuote();
    const [specAnswer, setSpecAnswer] = useState('');
    const [customSpecOpen, setCustomSpecOpen] = useState(false);
    const [selectedSpecOption, setSelectedSpecOption] = useState('');
    const [editingSpec, setEditingSpec] = useState<{ key: string; value: string } | null>(null);
    const [quoteOpen, setQuoteOpen] = useState(false);
    const [price, setPrice] = useState('');
    const [unit, setUnit] = useState('pc');
    const [minimumOrderQty, setMinimumOrderQty] = useState('1');
    const [availability, setAvailability] = useState('Ready stock');
    const [deliveryTime, setDeliveryTime] = useState('1 day');
    const [notes, setNotes] = useState('');

    const myQuote = useMemo(() => quotes.find(quote => quote.supplier_id === profile.data?.supplier_id), [profile.data?.supplier_id, quotes]);
    const cheapestId = useMemo(() => quotes.reduce<Quote | null>((best, quote) => !best || Number(quote.price) < Number(best.price) ? quote : best, null)?.id, [quotes]);
    const fastestId = useMemo(() => quotes.reduce<Quote | null>((best, quote) => !best || deliveryDays(quote.delivery_time) < deliveryDays(best.delivery_time) ? quote : best, null)?.id, [quotes]);
    const selectedQuote = quotes.find(quote => quote.id === inquiry?.metadata_json?.confirmed_quote_id);

    const answerQuestion = async (answer?: string) => {
        const value = (answer ?? specAnswer).trim();
        if (!inquiry?.next_question || !value) return;
        if (answer) setSelectedSpecOption(value);
        try {
            await answerSpec.mutateAsync({ field: inquiry.next_question.field, value });
            setSpecAnswer('');
            setCustomSpecOpen(false);
            showToast({ message: 'Specification saved.', type: 'success' });
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not save specification', type: 'error' });
        } finally {
            setSelectedSpecOption('');
        }
    };

    const saveEditedSpec = async () => {
        if (!editingSpec?.value.trim()) return;
        try {
            await updateSpecs.mutateAsync({ [editingSpec.key]: editingSpec.value.trim() });
            setEditingSpec(null);
            showToast({ message: 'Specification updated.', type: 'success' });
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not update specification', type: 'error' });
        }
    };

    const routeInquiry = async () => {
        try {
            await approve.mutateAsync();
            showToast({ message: 'Request approved and sent for supplier routing.', type: 'success' });
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not route request', type: 'error' });
        }
    };

    const submitSupplierQuote = async () => {
        const amount = Number(price);
        const moq = Number(minimumOrderQty);
        if (!amount || amount <= 0 || !Number.isInteger(moq) || moq < 1 || !deliveryTime.trim()) {
            showToast({ message: 'Enter a valid price, MOQ, and delivery time.', type: 'error' });
            return;
        }
        try {
            await submitQuote.mutateAsync({ inquiryId: id!, price: amount, unit, minimumOrderQty: moq, availability, deliveryTime: deliveryTime.trim(), notes: notes.trim() });
            setQuoteOpen(false);
            await inquiryQuery.refetch();
            showToast({ message: 'Quote submitted.', type: 'success' });
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not submit quote', type: 'error' });
        }
    };

    const confirmSupplier = (quote: Quote) => Alert.alert('Select this supplier?', `Confirm ${quote.supplier?.business_name || quote.supplier?.name || 'this supplier'} at Rs ${quote.price}/${quote.unit || 'unit'}?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm supplier', onPress: async () => {
            try {
                await confirmQuote.mutateAsync(quote.id);
                await inquiryQuery.refetch();
                showToast({ message: 'Supplier confirmed.', type: 'success' });
            } catch (error: any) {
                showToast({ message: error?.message || 'Could not confirm supplier', type: 'error' });
            }
        } },
    ]);

    const decline = () => Alert.alert('Decline this lead?', 'It will be removed from your active supplier queue.', [
        { text: 'Keep lead', style: 'cancel' },
        { text: 'Decline', style: 'destructive', onPress: async () => {
            try {
                if (inquiry?.route_id) await declineRoute(inquiry.route_id);
                showToast({ message: 'Lead declined.', type: 'info' });
                router.back();
            } catch (error: any) {
                showToast({ message: error?.message || 'Could not decline lead', type: 'error' });
            }
        } },
    ]);

    if (inquiryQuery.isLoading || quotesQuery.isLoading) return <Screen><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '700', fontSize: 12 }}>Loading request...</Text></View></Screen>;
    if (inquiryQuery.isError || quotesQuery.isError || !inquiry) return <Screen><SafeAreaView style={{ flex: 1 }}><ErrorState message={(inquiryQuery.error || quotesQuery.error)?.message || 'This request is unavailable.'} onRetry={() => { inquiryQuery.refetch(); quotesQuery.refetch(); }} /></SafeAreaView></Screen>;

    const canEditSpecs = !isSupplier && ['draft_inquiry', 'missing_specs', 'ready_to_route', 'human_review'].includes(inquiry.status);
    const routed = ['routed_to_suppliers', 'waiting_for_quotes', 'quotes_ready', 'buyer_reviewing', 'supplier_selected', 'closed'].includes(inquiry.status);
    const confirmed = ['supplier_selected', 'closed'].includes(inquiry.status);

    return (
        <Screen>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
                <View style={{ minHeight: 66, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 10 }}><TouchableOpacity accessibilityLabel="Go back" onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={21} color={Theme.colors.text.primary} /></TouchableOpacity><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '700', fontSize: 10 }}>{inquiry.code || 'REQUEST'}</Text><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 18 }}>Request details</Text></View><StatusBadge label={statusLabel(inquiry.status)} tone={statusTone(inquiry.status)} /></View>
                <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 36 }}>
                    <View style={{ marginBottom: 24 }}><View style={{ flexDirection: 'row', gap: 6, marginBottom: 10 }}><ChannelBadge channel={inquiry.source_channel} />{inquiry.urgency ? <StatusBadge label={inquiry.urgency} tone="action" /> : null}</View><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 19, lineHeight: 25, marginBottom: 11 }}>{inquiry.raw_message}</Text><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{inquiry.location ? <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center', flex: 1 }}><MapPin size={13} color={Theme.colors.primary} /><ResolvedLocationText value={inquiry.location} style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 11, flex: 1 }} /></View> : null}{inquiry.structured_json?.category ? <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}><Tag size={13} color={Theme.colors.info} /><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 11 }}>{inquiry.structured_json.category}</Text></View> : null}</View></View>

                    <View style={{ marginBottom: 26 }}>
                        <SectionTitle meta={inquiry.missing_fields?.length ? `${inquiry.missing_fields.length} remaining` : 'Complete'}>System details</SectionTitle>
                        {!isSupplier && inquiry.next_question ? <SpecQuestionPanel question={inquiry.next_question} missingFields={inquiry.missing_fields || []} customValue={specAnswer} customOpen={customSpecOpen} selectedOption={selectedSpecOption} loading={answerSpec.isPending} onCustomChange={setSpecAnswer} onToggleCustom={() => setCustomSpecOpen(value => !value)} onAnswer={answerQuestion} /> : null}

                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase' }}>Captured specifications</Text>{canEditSpecs ? <Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '500', fontSize: 10 }}>Tap to edit</Text> : null}</View>
                        <SpecReviewCard specs={inquiry.structured_json || {}} onEdit={canEditSpecs ? (key, value) => setEditingSpec({ key, value: String(value) }) : undefined} />

                        {!isSupplier && inquiry.status === 'ready_to_route' ? <View style={{ marginTop: 18, borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle, paddingTop: 18 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 }}><Check size={16} color={Theme.colors.success} /><Text style={{ flex: 1, color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 12 }}>All required system details are ready</Text></View><ActionButton label="Approve and find suppliers" icon={Send} onPress={routeInquiry} loading={approve.isPending} /></View> : null}
                    </View>

                    <View style={{ marginBottom: 26 }}><SectionTitle>Progress</SectionTitle><TimelineStep label="Request captured" done /><TimelineStep label="Specifications complete" done={!inquiry.missing_fields?.length} active={inquiry.status === 'missing_specs'} /><TimelineStep label="Sent to matched suppliers" done={routed} active={['ready_to_route', 'routed_to_suppliers'].includes(inquiry.status)} /><TimelineStep label="Quotes received" done={quotes.length > 0} active={inquiry.status === 'waiting_for_quotes'} /><TimelineStep label="Supplier confirmed" done={confirmed} active={['quotes_ready', 'buyer_reviewing'].includes(inquiry.status)} /></View>

                    {!isSupplier ? <View><SectionTitle meta={`${quotes.length} received`}>Supplier quotes</SectionTitle>{selectedQuote ? <View style={{ borderLeftWidth: 2, borderLeftColor: Theme.colors.locked, paddingLeft: 14, marginBottom: 16 }}><Text style={{ color: Theme.colors.locked, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase' }}>Confirmed supplier</Text><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 16, marginTop: 4 }}>{selectedQuote.supplier?.business_name || selectedQuote.supplier?.name || 'Supplier selected'}</Text>{inquiry.metadata_json?.confirmed_supplier_phone ? <View style={{ marginTop: 12 }}><ActionButton icon={Phone} label="Call supplier" tone="secondary" onPress={() => Linking.openURL(`tel:${inquiry.metadata_json?.confirmed_supplier_phone}`)} /></View> : null}</View> : null}{quotes.length ? quotes.map(quote => <QuoteCard key={quote.id} quote={quote} cheapest={quote.id === cheapestId} fastest={quote.id === fastestId} selected={quote.id === inquiry.metadata_json?.confirmed_quote_id} disabled={confirmed} onConfirm={() => confirmSupplier(quote)} />) : <View style={{ borderTopWidth: 1, borderTopColor: Theme.colors.border.default, paddingVertical: 24, flexDirection: 'row', gap: 12 }}><Clock3 size={20} color={Theme.colors.text.dim} /><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 13 }}>{routed ? 'Waiting for supplier responses' : 'Finish specifications to start routing'}</Text><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 11, lineHeight: 17, marginTop: 4 }}>{routed ? 'New quotes will appear here and trigger a notification.' : 'Yaar routes only after you review and approve complete specifications.'}</Text></View></View>}</View> : <View><SectionTitle>Supplier response</SectionTitle>{myQuote ? <View style={{ borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, padding: 16 }}><View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 13 }}><PackageCheck size={18} color={Theme.colors.success} /><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 15 }}>Quote submitted</Text></View><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 17 }}>Rs {myQuote.price} / {myQuote.unit || 'unit'}</Text><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 11, marginTop: 5 }}>{myQuote.availability || 'Availability not stated'}  /  {myQuote.delivery_time || 'Delivery not stated'}  /  MOQ {myQuote.minimum_order_qty || '-'}</Text>{inquiry.status === 'supplier_selected' ? <View style={{ marginTop: 13 }}><StatusBadge label={inquiry.metadata_json?.confirmed_supplier_id === profile.data?.supplier_id ? 'Won' : 'Not selected'} tone={inquiry.metadata_json?.confirmed_supplier_id === profile.data?.supplier_id ? 'ready' : 'muted'} /></View> : null}</View> : <View style={{ gap: 9 }}><ActionButton label="Submit quote" icon={Send} onPress={() => setQuoteOpen(true)} /><ActionButton label="Decline / no stock" tone="secondary" onPress={decline} /></View>}</View>}
                </ScrollView>

                <Modal visible={!!editingSpec} transparent animationType="fade" onRequestClose={() => setEditingSpec(null)}><View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.82)', justifyContent: 'center', padding: 20 }}><View style={{ borderRadius: 8, backgroundColor: Theme.colors.card, borderWidth: 1, borderColor: Theme.colors.border.default, padding: 18 }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 17, marginBottom: 14 }}>Edit {editingSpec?.key.replace(/_/g, ' ')}</Text><FormField label="Value" value={editingSpec?.value || ''} onChangeText={value => setEditingSpec(current => current ? { ...current, value } : null)} /><View style={{ gap: 8 }}><ActionButton label="Save change" onPress={saveEditedSpec} loading={updateSpecs.isPending} disabled={!editingSpec?.value.trim()} /><ActionButton label="Cancel" tone="secondary" onPress={() => setEditingSpec(null)} /></View></View></View></Modal>

                <Modal visible={quoteOpen} transparent animationType="slide" onRequestClose={() => setQuoteOpen(false)}><View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.78)', justifyContent: 'flex-end' }}><View style={{ maxHeight: '90%', backgroundColor: Theme.colors.background, borderTopWidth: 1, borderTopColor: Theme.colors.border.default, paddingTop: 16 }}><View style={{ paddingHorizontal: 20, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 19 }}>Submit quote</Text><TouchableOpacity accessibilityLabel="Close quote form" onPress={() => setQuoteOpen(false)} style={{ width: 38, height: 38, alignItems: 'center', justifyContent: 'center' }}><X size={20} color={Theme.colors.text.muted} /></TouchableOpacity></View><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 28 }}><FormField label="Price (INR)" value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="450" /><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase', marginBottom: 8 }}>Price unit</Text><ChoiceRow values={units} selected={unit} onSelect={setUnit} /><View style={{ height: 16 }} /><FormField label="Minimum order quantity" value={minimumOrderQty} onChangeText={setMinimumOrderQty} keyboardType="numeric" placeholder="1" /><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase', marginBottom: 8 }}>Availability</Text><ChoiceRow values={availabilityOptions} selected={availability} onSelect={setAvailability} /><View style={{ height: 16 }} /><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase', marginBottom: 8 }}>Delivery time</Text><ChoiceRow values={etaOptions} selected={deliveryTime} onSelect={setDeliveryTime} /><View style={{ height: 16 }} /><FormField label="Delivery time override" value={deliveryTime} onChangeText={setDeliveryTime} placeholder="Example: 10-12 working days" /><FormField label="Notes" value={notes} onChangeText={setNotes} multiline placeholder="Material standard, taxes, freight, validity, or stock notes" /><ActionButton label="Submit quote" icon={Send} onPress={submitSupplierQuote} loading={submitQuote.isPending} /></ScrollView></View></View></Modal>
            </SafeAreaView>
        </Screen>
    );
}
