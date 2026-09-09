import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Check, ChevronRight, Clock3, MapPin, RotateCcw, Send, Share2, Sparkles, X } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useToast } from '../../../components/providers/ToastProvider';
import { AttachmentGrid } from '../../../components/work/AttachmentGrid';
import { ActionButton, ChannelBadge, ErrorState, FormField, Screen, SectionTitle, SpecReviewCard, StatusBadge, TimelineStep } from '../../../components/work/DesignSystem';
import { SharedContactCard } from '../../../components/work/SharedContactCard';
import Theme from '../../../constants/Theme';
import { useAnswerInquirySpec, useApproveInquiry, useBuyerRequest, useReorderInquiry, useUpdateInquirySpecs } from '../../../hooks/use-inquiries';
import { useConfirmQuote } from '../../../hooks/use-quotes';
import { ResolvedLocationText } from '../../../hooks/use-resolved-address';
import { logYaarEvent } from '../../../lib/observability';
import { shareTextSummary } from '../../../lib/share';
import { buyerWorkflowState, workflowLabel, workflowTone } from '../../../lib/workflow-state';
import { Quote, SpecQuestion } from '../../../types';

const EMPTY_QUOTES: Quote[] = [];

function deliveryMinutes(value?: string) {
    if (!value) return Number.MAX_SAFE_INTEGER;
    if (value.toLowerCase().includes('same')) return 0;
    const match = value.match(/\d+/);
    if (!match) return Number.MAX_SAFE_INTEGER;
    const amount = Number(match[0]);
    const normalized = value.toLowerCase();
    if (normalized.includes('hour')) return amount * 60;
    if (normalized.includes('week')) return amount * 7 * 24 * 60;
    return amount * 24 * 60;
}

function QuoteCard({ quote, cheapest, fastest, selected, locked, onSelect }: { quote: Quote; cheapest: boolean; fastest: boolean; selected: boolean; locked: boolean; onSelect: () => void }) {
    return <View style={{ borderRadius: 8, borderWidth: 1, borderColor: selected ? Theme.colors.locked : cheapest ? Theme.colors.success : Theme.colors.border.default, backgroundColor: Theme.colors.card, padding: 16, marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '800', fontSize: 16 }}>{quote.supplier?.business_name || 'Supplier'}</Text><ResolvedLocationText value={quote.supplier?.location} style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '500', fontSize: 11, marginTop: 3 }} /></View><View style={{ gap: 5, alignItems: 'flex-end' }}>{cheapest ? <StatusBadge label="Lowest price" tone="ready" /> : null}{fastest ? <StatusBadge label="Fastest" tone="action" /> : null}{selected ? <StatusBadge label="Selected" tone="locked" /> : null}</View></View>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
            <View style={{ flex: 1.2, minHeight: 68, borderRadius: 8, backgroundColor: Theme.colors.elevated, padding: 12, justifyContent: 'center' }}><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '800', fontSize: 10, textTransform: 'uppercase' }}>Price</Text><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '900', fontSize: 18, marginTop: 4 }}>Rs {quote.price ?? '-'}</Text><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '700', fontSize: 10, marginTop: 1 }}>per {quote.unit || 'unit'}</Text></View>
            <View style={{ flex: 1, minHeight: 68, borderRadius: 8, backgroundColor: Theme.colors.infoSoft, padding: 12, justifyContent: 'center' }}><Text style={{ color: Theme.colors.info, fontFamily: 'System', fontWeight: '800', fontSize: 10, textTransform: 'uppercase' }}>Delivery</Text><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '800', fontSize: 13, marginTop: 4 }}>{quote.delivery_time || 'Not stated'}</Text></View>
        </View>
        <Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '600', fontSize: 11, marginBottom: quote.notes ? 8 : 14 }}>Stock: {quote.availability || 'Not stated'}</Text>{quote.notes ? <Text style={{ color: Theme.colors.text.secondary, fontFamily: 'System', fontWeight: '500', fontSize: 12, lineHeight: 18, marginBottom: 14 }}>{quote.notes}</Text> : null}{!locked && !selected ? <ActionButton label="Select this supplier" onPress={onSelect} /> : null}
    </View>;
}

function SpecificationQuestionCard({ question, loading, onSubmit }: { question: SpecQuestion; loading: boolean; onSubmit: (value: string | string[]) => Promise<void> }) {
    const [answer, setAnswer] = useState('');
    const [customOpen, setCustomOpen] = useState(false);
    const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
    const isMulti = question.input_type === 'multi_select';

    useEffect(() => {
        setAnswer('');
        setCustomOpen(false);
        setSelectedOptions([]);
    }, [question.field]);

    const toggleOption = (option: string) => {
        if (!isMulti) {
            void onSubmit(option);
            return;
        }
        setSelectedOptions(current => current.includes(option) ? current.filter(item => item !== option) : [...current, option]);
    };
    const submitTyped = () => {
        const typed = answer.trim();
        if (isMulti) {
            const combined = typed ? [...selectedOptions, typed] : selectedOptions;
            if (combined.length) void onSubmit(combined);
            return;
        }
        if (typed) void onSubmit(typed);
    };

    return <View style={{ borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,122,0,0.36)', backgroundColor: Theme.colors.card, overflow: 'hidden', marginBottom: 18 }}>
        <View style={{ padding: 15, backgroundColor: 'rgba(255,122,0,0.06)', borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle }}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Sparkles size={15} color={Theme.colors.primary} /><Text style={{ color: Theme.colors.primary, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase' }}>Specification check</Text></View>{question.progress ? <Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '700', fontSize: 10 }}>Step {question.progress.current} of {question.progress.total}</Text> : null}</View></View>
        <View style={{ padding: 16 }}><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase', marginBottom: 6 }}>{question.label}</Text><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 18, lineHeight: 24, marginBottom: 14 }}>{question.question}</Text>
            {question.options.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{question.options.map(option => { const selected = selectedOptions.includes(option); return <TouchableOpacity key={option} disabled={loading} onPress={() => toggleOption(option)} style={{ minHeight: 44, minWidth: '47%', flexGrow: 1, flexBasis: '47%', borderRadius: 7, borderWidth: 1, borderColor: selected ? Theme.colors.primary : Theme.colors.border.default, backgroundColor: selected ? 'rgba(255,122,0,0.08)' : Theme.colors.elevated, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center' }}><Text style={{ flex: 1, color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 12 }}>{option}</Text>{selected ? <Check size={14} color={Theme.colors.primary} /> : <ChevronRight size={14} color={Theme.colors.text.dim} />}</TouchableOpacity>; })}</View> : null}
            {isMulti && selectedOptions.length && !customOpen ? <View style={{ marginTop: 12 }}><ActionButton label={`Save ${selectedOptions.length} selection${selectedOptions.length === 1 ? '' : 's'}`} icon={Check} onPress={() => onSubmit(selectedOptions)} loading={loading} /></View> : null}
            {question.options.length && question.allow_custom !== false ? <TouchableOpacity onPress={() => setCustomOpen(value => !value)} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '700', fontSize: 12 }}>{customOpen ? 'Hide custom answer' : 'Enter a different value'}</Text></TouchableOpacity> : null}
            {customOpen || !question.options.length ? <><FormField label={question.label} value={answer} onChangeText={setAnswer} keyboardType={question.input_type === 'number' ? 'numeric' : 'default'} helper={question.unit_type ? `Unit: ${question.unit_type}` : undefined} /><ActionButton label="Save and continue" icon={Check} onPress={submitTyped} loading={loading} disabled={!answer.trim() && !selectedOptions.length} /></> : null}
            {question.allow_unknown ? <TouchableOpacity disabled={loading} onPress={() => onSubmit('Not sure')} style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 8 }}><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '700', fontSize: 12 }}>I am not sure</Text></TouchableOpacity> : null}
        </View>
    </View>;
}

export default function BuyerRequestDetail() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const { showToast } = useToast();
    const query = useBuyerRequest(id);
    const request = query.data?.request;
    const quotes = query.data?.quotes || EMPTY_QUOTES;
    const answerSpec = useAnswerInquirySpec(id);
    const updateSpecs = useUpdateInquirySpecs(id);
    const approve = useApproveInquiry(id);
    const reorder = useReorderInquiry();
    const confirmQuote = useConfirmQuote();
    const [editing, setEditing] = useState<{ key: string; value: string } | null>(null);
    const cheapestId = useMemo(() => quotes.filter(quote => typeof quote.price === 'number').reduce<Quote | null>((best, quote) => !best || Number(quote.price) < Number(best.price) ? quote : best, null)?.id, [quotes]);
    const fastestId = useMemo(() => quotes.reduce<Quote | null>((best, quote) => !best || deliveryMinutes(quote.delivery_time) < deliveryMinutes(best.delivery_time) ? quote : best, null)?.id, [quotes]);
    const selectedId = request?.metadata_json?.confirmed_quote_id;

    const submitAnswer = async (value: string | string[]) => {
        if (!request?.next_question || (Array.isArray(value) ? !value.length : !value.trim())) return;
        try { await answerSpec.mutateAsync({ field: request.next_question.field, value }); await query.refetch(); await Haptics.selectionAsync(); showToast({ message: 'Specification saved.', type: 'success' }); }
        catch (error: any) { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); showToast({ message: error?.message || 'Could not save specification', type: 'error' }); }
    };
    const saveEdit = async () => {
        if (!editing?.value.trim()) return;
        try { await updateSpecs.mutateAsync({ [editing.key]: editing.value.trim() }); setEditing(null); await query.refetch(); showToast({ message: 'Specification updated.', type: 'success' }); }
        catch (error: any) { showToast({ message: error?.message || 'Could not update specification', type: 'error' }); }
    };
    const routeRequest = async () => {
        try { await approve.mutateAsync(); await query.refetch(); await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); showToast({ message: 'Request sent to matched suppliers.', type: 'success' }); }
        catch (error: any) { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); showToast({ message: error?.message || 'Could not route request', type: 'error' }); }
    };
    const selectQuote = (quote: Quote) => Alert.alert('Select this supplier?', `Confirm ${quote.supplier?.business_name || 'this supplier'} at Rs ${quote.price}/${quote.unit || 'unit'}?`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Confirm supplier', onPress: async () => { try { await confirmQuote.mutateAsync(quote.id); await query.refetch(); await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); showToast({ message: 'Supplier confirmed.', type: 'success' }); } catch (error: any) { await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); showToast({ message: error?.message || 'Could not confirm supplier', type: 'error' }); } } }]);
    const shareRequest = async () => {
        if (!request) return;
        const quoteLines = quotes.length
            ? quotes.map(quote => `- ${quote.supplier?.business_name || 'Supplier'}: Rs ${quote.price ?? '-'} / ${quote.unit || 'unit'}, ${quote.delivery_time || 'delivery not stated'}`).join('\n')
            : '- No supplier quotes yet';
        const summary = [
            `Yaar request ${request.code || request.id}`,
            '',
            request.raw_message,
            request.location ? `Delivery: ${request.location}` : null,
            `Status: ${workflowLabel(request)}`,
            '',
            'Quotes:',
            quoteLines,
        ].filter(Boolean).join('\n');
        try {
            await shareTextSummary('Share Yaar request', summary, request.code || request.id);
            logYaarEvent('request_summary_shared', { quotes: quotes.length });
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not open the share sheet', type: 'error' });
        }
    };
    const orderAgain = async () => {
        try {
            const draft = await reorder.mutateAsync(id);
            showToast({ message: 'Previous details copied. Review what changed.', type: 'success' });
            router.push(`/buyer/request/${draft.id}` as any);
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not create reorder draft', type: 'error' });
        }
    };

    if (query.isLoading) return <Screen><View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: Theme.colors.text.muted }}>Loading request...</Text></View></Screen>;
    if (query.isError || !request) return <Screen><SafeAreaView style={{ flex: 1 }}><ErrorState message={query.error?.message || 'Request unavailable'} onRetry={() => query.refetch()} /></SafeAreaView></Screen>;
    const state = buyerWorkflowState(request);
    const routed = ['matching', 'quotes_ready', 'confirmed', 'closed'].includes(state);
    const editable = ['draft_inquiry', 'missing_specs', 'ready_to_route', 'human_review'].includes(request.status);
    const confirmed = state === 'confirmed' || !!selectedId;
    const reorderable = ['confirmed', 'closed', 'expired'].includes(state);
    const prefilledReview = request.metadata_json?.prefilled_review === true;
    return <Screen><StatusBar style="dark" /><SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <View style={{ minHeight: 72, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, backgroundColor: Theme.colors.canvas, flexDirection: 'row', alignItems: 'center', gap: 10 }}><TouchableOpacity accessibilityLabel="Go back" onPress={() => router.back()} style={{ width: 48, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={21} color={Theme.colors.text.primary} /></TouchableOpacity><View style={{ flex: 1 }}><Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '800', fontSize: 10 }}>{request.code}</Text><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '800', fontSize: 18 }}>Buyer request</Text></View><TouchableOpacity accessibilityLabel="Share request" onPress={shareRequest} style={{ width: 44, height: 44, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, alignItems: 'center', justifyContent: 'center' }}><Share2 size={18} color={Theme.colors.text.primary} /></TouchableOpacity><StatusBadge label={workflowLabel(request)} tone={workflowTone(request)} /></View>
        <ScrollView refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => query.refetch()} tintColor={Theme.colors.primary} colors={[Theme.colors.primary]} />} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}><View style={{ marginBottom: 24 }}><View style={{ flexDirection: 'row', gap: 6, marginBottom: 10 }}><ChannelBadge channel={request.source_channel} />{request.urgency ? <StatusBadge label={request.urgency} tone="action" /> : null}</View><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 19, lineHeight: 25 }}>{request.raw_message}</Text>{request.location ? <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}><MapPin size={14} color={Theme.colors.primary} /><ResolvedLocationText value={request.location} style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 11, flex: 1 }} /></View> : null}</View>
            <AttachmentGrid attachments={request.attachments} />
            <SectionTitle meta={prefilledReview ? 'Ready to review' : request.missing_fields.length ? `${request.missing_fields.length} remaining` : 'Complete'}>{request.next_question && !prefilledReview ? 'Still needed' : 'What we understood'}</SectionTitle>
            {request.next_question && !prefilledReview ? <SpecificationQuestionCard question={request.next_question} loading={answerSpec.isPending} onSubmit={submitAnswer} /> : null}
            {request.next_question && !prefilledReview ? <SectionTitle meta="Review and edit">What we understood</SectionTitle> : null}
            <View style={{ marginBottom: 24 }}><SpecReviewCard specs={request.structured_json || {}} onEdit={editable ? (key, value) => setEditing({ key, value: String(value) }) : undefined} />{request.status === 'ready_to_route' ? <View style={{ marginTop: 18 }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 13, marginBottom: 5 }}>What happens next</Text><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 12, lineHeight: 18, marginBottom: 12 }}>Yaar will send these details to verified suppliers matching the product and delivery area.</Text><ActionButton label="Approve and find suppliers" icon={Send} onPress={routeRequest} loading={approve.isPending} /></View> : null}</View>
            <SectionTitle>Progress</SectionTitle><View style={{ marginBottom: 26, borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, paddingHorizontal: 14, paddingVertical: 10 }}><TimelineStep label="Request captured" done /><TimelineStep label="Specifications complete" done={!request.missing_fields.length} active={state === 'needs_details'} /><TimelineStep label="Sent to matched suppliers" done={routed} active={state === 'ready_to_send'} /><TimelineStep label="Quotes received" done={quotes.length > 0} active={state === 'matching'} /><TimelineStep label="Supplier confirmed" done={state === 'confirmed'} active={state === 'quotes_ready'} /></View>
            {request.shared_contact ? <SharedContactCard role="supplier" name={request.shared_contact.name} businessName={request.shared_contact.business_name} phone={request.shared_contact.phone} /> : null}
            <SectionTitle meta={`${quotes.length} received`}>Supplier quotes</SectionTitle>{quotes.length ? quotes.map(quote => <QuoteCard key={quote.id} quote={quote} cheapest={quote.id === cheapestId} fastest={quote.id === fastestId} selected={quote.id === selectedId} locked={confirmed} onSelect={() => selectQuote(quote)} />) : <View style={{ paddingVertical: 24, flexDirection: 'row', gap: 12 }}><Clock3 size={20} color={Theme.colors.text.dim} /><Text style={{ flex: 1, color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 12, lineHeight: 18 }}>{routed ? 'Waiting for matched suppliers to respond.' : 'Complete and approve specifications to begin supplier routing.'}</Text></View>}
            {reorderable ? <View style={{ marginTop: 18, paddingTop: 18, borderTopWidth: 1, borderTopColor: Theme.colors.border.default }}><SectionTitle>Need this again?</SectionTitle><Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 12, lineHeight: 18, marginBottom: 14 }}>Yaar will copy the product details into a new draft. You can change quantity, location, or urgency before suppliers are contacted.</Text><ActionButton label="Order again" icon={RotateCcw} onPress={orderAgain} loading={reorder.isPending} /></View> : null}
        </ScrollView>
        <Modal visible={!!editing} transparent animationType="fade" onRequestClose={() => setEditing(null)}><View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.82)', justifyContent: 'center', padding: 20 }}><View style={{ borderRadius: 8, backgroundColor: Theme.colors.card, borderWidth: 1, borderColor: Theme.colors.border.default, padding: 18 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 }}><Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 17 }}>Edit {editing?.key.replace(/_/g, ' ')}</Text><TouchableOpacity onPress={() => setEditing(null)}><X size={19} color={Theme.colors.text.muted} /></TouchableOpacity></View><FormField label="Value" value={editing?.value || ''} onChangeText={value => setEditing(current => current ? { ...current, value } : null)} /><ActionButton label="Save change" onPress={saveEdit} loading={updateSpecs.isPending} /></View></View></Modal>
    </SafeAreaView></Screen>;
}
