import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Check, ChevronRight, MapPin, Pencil, RotateCcw, SearchX, Send, Share2, Sparkles, X } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Platform, RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useToast } from '../../../components/providers/ToastProvider';
import { MotionPressable } from '../../../components/ui/Motion';
import { AttachmentGrid } from '../../../components/work/AttachmentGrid';
import { ChatBubble, ChatDock, ChatHeader, ChatPanel, ChatProgress, ChatThinkingIndicator, ConversationSkeleton } from '../../../components/work/ChatUI';
import { ActionButton, ChannelBadge, ErrorState, FormField, Screen, StatusBadge } from '../../../components/work/DesignSystem';
import { SharedContactCard } from '../../../components/work/SharedContactCard';
import Theme from '../../../constants/Theme';
import { useAnswerInquirySpec, useApproveInquiry, useBuyerRequest, useReorderInquiry, useUpdateInquirySpecs } from '../../../hooks/use-inquiries';
import { useConfirmQuote } from '../../../hooks/use-quotes';
import { ResolvedLocationText } from '../../../hooks/use-resolved-address';
import { logYaarEvent } from '../../../lib/observability';
import { shareTextSummary } from '../../../lib/share';
import { buyerHasNoSuppliers, buyerWorkflowState, workflowLabel } from '../../../lib/workflow-state';
import { Inquiry, Quote, SpecQuestion } from '../../../types';

const EMPTY_QUOTES: Quote[] = [];
const PREVIEW_REQUEST: Inquiry = {
    id: 'preview',
    code: 'YR-2048',
    raw_message: 'Need 500 M8 x 25 stainless steel hex bolts for delivery in Peenya.',
    structured_json: { product: 'Hex bolt', size: 'M8 x 25 mm', material: 'SS 304', quantity: 500, specs: { finish: 'Plain' } },
    status: 'missing_specs',
    missing_fields: ['accepted_finish', 'delivery_timing'],
    next_question: {
        field: 'accepted_finish',
        label: 'Accepted finish',
        question: 'Select every finish you can accept.',
        options: ['Plain', 'Zinc plated', 'Black oxide', 'Any finish'],
        input_type: 'multi_select',
        allow_custom: true,
        allow_unknown: true,
        progress: { current: 4, total: 6, remaining: 2 },
    },
    location: 'Peenya, Bengaluru',
    urgency: 'normal',
    source_channel: 'app',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
};
const PREVIEW_QUOTES: Quote[] = [
    { id: 'preview-a', inquiry_id: 'preview', supplier_id: 'supplier-a', structured_json: {}, price: 4.1, currency: 'INR', unit: 'pc', availability: 'Ready stock', delivery_time: 'Same day', supplier: { id: 'supplier-a', name: 'Shree Fasteners', business_name: 'Shree Fasteners', location: 'Peenya, Bengaluru' }, created_at: '', updated_at: '' },
    { id: 'preview-b', inquiry_id: 'preview', supplier_id: 'supplier-b', structured_json: {}, price: 3.95, currency: 'INR', unit: 'pc', availability: 'Partial stock', delivery_time: '3 days', minimum_order_qty: 500, supplier: { id: 'supplier-b', name: 'RK Fasteners', business_name: 'RK Fasteners', location: 'Yeshwanthpur, Bengaluru' }, created_at: '', updated_at: '' },
    { id: 'preview-c', inquiry_id: 'preview', supplier_id: 'supplier-c', structured_json: {}, price: 4.3, currency: 'INR', unit: 'pc', availability: 'Ready stock', delivery_time: '1 day', notes: 'GST extra. Freight included.', supplier: { id: 'supplier-c', name: 'Patel Hardware', business_name: 'Patel Hardware', location: 'Rajajinagar, Bengaluru' }, created_at: '', updated_at: '' },
];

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

function assistantMessage(state: ReturnType<typeof buyerWorkflowState>, quoteCount: number) {
    if (state === 'team_review') return 'A sourcing specialist is checking the request. I’ll bring it back here if anything needs your attention.';
    if (state === 'ready_to_send') return 'Your request is complete. I’ll send it only to suppliers matching the product and delivery area.';
    if (state === 'matching') return 'The request is with matched suppliers. I’ll notify you here as soon as quotes arrive.';
    if (state === 'no_suppliers_found') return 'I could not find a verified supplier for this request right now. Your request is saved, and the Yaar team will review the match.';
    if (state === 'quotes_ready') return `${quoteCount} verified supplier${quoteCount === 1 ? ' has' : 's have'} replied. Compare price, stock, and delivery below.`;
    if (state === 'confirmed') return 'Your supplier is confirmed. You can now coordinate delivery and payment directly.';
    if (state === 'cancelled') return 'This request was cancelled and suppliers can no longer respond.';
    if (state === 'expired') return 'This request expired before a supplier was selected.';
    if (state === 'closed') return 'This request is closed. Its details and quotes remain available here.';
    return 'I’m structuring your request and checking which details are still missing.';
}

function headerTitle(state: ReturnType<typeof buyerWorkflowState>) {
    if (state === 'ready_to_send') return 'Request ready';
    if (state === 'matching') return 'Finding suppliers';
    if (state === 'no_suppliers_found') return 'No supplier found';
    if (state === 'quotes_ready') return 'Supplier quotes';
    if (state === 'confirmed') return 'Supplier confirmed';
    if (state === 'team_review') return 'Request review';
    if (['closed', 'cancelled', 'expired'].includes(state)) return 'Request history';
    return 'Request assistant';
}

function SpecificationQuestion({ question, loading, onSubmit }: { question: SpecQuestion; loading: boolean; onSubmit: (value: string | string[]) => Promise<void> }) {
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
        } else if (typed) {
            void onSubmit(typed);
        }
    };

    const progress = question.progress;
    const completion = progress ? Math.max(0, Math.min(100, (progress.current / progress.total) * 100)) : 0;
    return (
        <>
            <ChatBubble>
                <View style={styles.questionHeading}>
                    <Sparkles size={15} color={Theme.colors.primary} />
                    <Text style={styles.questionEyebrow}>{question.label}</Text>
                    {progress ? <Text style={styles.questionProgress}>{progress.current} of {progress.total}</Text> : null}
                </View>
                <Text style={styles.questionText}>{question.question}</Text>
                {progress ? <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${completion}%` }]} /></View> : null}
            </ChatBubble>
            <ChatPanel style={styles.questionPanel}>
                {question.options.length ? (
                    <View>
                        {question.options.map(option => {
                            const selected = selectedOptions.includes(option);
                            return (
                                <MotionPressable key={option} disabled={loading} onPress={() => toggleOption(option)} style={[styles.optionRow, selected && styles.optionRowSelected]}>
                                    <View style={[styles.optionMark, isMulti ? styles.optionMarkSquare : undefined, selected && styles.optionMarkSelected]}>
                                        {selected ? <Check size={14} color="#FFFFFF" strokeWidth={3} /> : null}
                                    </View>
                                    <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{option}</Text>
                                    {!isMulti ? <ChevronRight size={16} color={Theme.colors.text.dim} /> : null}
                                </MotionPressable>
                            );
                        })}
                    </View>
                ) : null}
                {isMulti && selectedOptions.length ? (
                    <View style={styles.questionAction}><ActionButton label={`Save ${selectedOptions.length} selection${selectedOptions.length === 1 ? '' : 's'}`} icon={Check} onPress={() => onSubmit(selectedOptions)} loading={loading} /></View>
                ) : null}
                {question.options.length && question.allow_custom !== false ? (
                    <TouchableOpacity onPress={() => setCustomOpen(value => !value)} style={styles.textAction}>
                        <Text style={styles.textActionLabel}>{customOpen ? 'Hide custom answer' : 'Enter a different value'}</Text>
                    </TouchableOpacity>
                ) : null}
                {customOpen || !question.options.length ? (
                    <View style={styles.customAnswer}>
                        <FormField label={question.label} value={answer} onChangeText={setAnswer} keyboardType={question.input_type === 'number' ? 'numeric' : 'default'} helper={question.unit_type ? `Unit: ${question.unit_type}` : undefined} />
                        <ActionButton label="Save and continue" icon={Send} onPress={submitTyped} loading={loading} disabled={!answer.trim() && !selectedOptions.length} />
                    </View>
                ) : null}
                {question.allow_unknown ? (
                    <TouchableOpacity disabled={loading} onPress={() => onSubmit('Not sure')} style={styles.unknownAction}>
                        <Text style={styles.unknownActionLabel}>I’m not sure</Text>
                    </TouchableOpacity>
                ) : null}
            </ChatPanel>
        </>
    );
}

function SpecSummary({ specs, editable, onEdit }: { specs: Record<string, any>; editable: boolean; onEdit: (key: string, value: any) => void }) {
    const [expanded, setExpanded] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const entries = Object.entries(specs || {}).filter(([key, value]) => key !== 'specs' && value !== undefined && value !== null && value !== '');
    const nested = specs?.specs && typeof specs.specs === 'object' ? Object.entries(specs.specs) : [];
    const allEntries = [...entries, ...nested].filter((entry, index, list) => list.findIndex(([key]) => key === entry[0]) === index);
    if (!allEntries.length) return null;
    return (
        <ChatPanel>
            <View style={styles.panelHeader}>
                <MotionPressable onPress={() => setExpanded(value => !value)} accessibilityRole="button" accessibilityState={{ expanded }} style={styles.specHeading}>
                    <View style={styles.flex}><Text style={styles.panelTitle}>Yaar understood</Text><Text style={styles.specCount}>{allEntries.length} details captured</Text></View>
                    <ChevronRight size={17} color={Theme.colors.text.muted} style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }} />
                </MotionPressable>
                {editable ? (
                    <MotionPressable accessibilityLabel={editMode ? 'Finish editing specifications' : 'Edit specifications'} onPress={() => { setExpanded(true); setEditMode(value => !value); }} style={styles.editModeButton}>
                        <Pencil size={13} color={editMode ? Theme.colors.actionPrimary : Theme.colors.text.muted} />
                        <Text style={[styles.editModeLabel, editMode && styles.editModeLabelActive]}>{editMode ? 'Done' : 'Edit'}</Text>
                    </MotionPressable>
                ) : <Text style={styles.panelMeta}>Read only</Text>}
            </View>
            {!expanded ? <View style={styles.specPreview}>{allEntries.slice(0, 4).map(([key, value]) => <View key={key} style={styles.specPreviewItem}><Text numberOfLines={1} style={styles.specPreviewText}>{key.replace(/_/g, ' ')}: {Array.isArray(value) ? value.join(', ') : String(value)}</Text></View>)}</View> : allEntries.map(([key, value], index) => (
                <TouchableOpacity key={key} disabled={!editable || !editMode} onPress={() => onEdit(key, value)} style={[styles.specRow, index > 0 && styles.rowDivider]}>
                    <Text style={styles.specKey}>{key.replace(/_/g, ' ')}</Text>
                    {/(?:location|address|coordinates)/i.test(key) ? (
                        <ResolvedLocationText value={String(value)} numberOfLines={2} style={styles.specValue} />
                    ) : <Text numberOfLines={2} style={styles.specValue}>{Array.isArray(value) ? value.join(', ') : String(value)}</Text>}
                    {editable && editMode ? <ChevronRight size={15} color={Theme.colors.actionPrimary} /> : null}
                </TouchableOpacity>
            ))}
        </ChatPanel>
    );
}

function QuoteCard({ quote, cheapest, fastest, selected, locked, onSelect }: { quote: Quote; cheapest: boolean; fastest: boolean; selected: boolean; locked: boolean; onSelect: () => void }) {
    return (
        <View style={[styles.quoteCard, selected && styles.quoteCardSelected]}>
            <View style={styles.quoteHeader}>
                <View style={styles.flex}>
                    <Text numberOfLines={1} style={styles.quoteSupplier}>{quote.supplier?.business_name || 'Supplier'}</Text>
                    <ResolvedLocationText value={quote.supplier?.location} numberOfLines={1} style={styles.quoteLocation} />
                </View>
                {selected ? <StatusBadge label="Selected" tone="locked" /> : null}
            </View>
            {cheapest || fastest ? <Text style={styles.quoteHighlight}>{[cheapest ? 'Lowest price' : '', fastest ? 'Fastest dispatch' : ''].filter(Boolean).join('  ·  ')}</Text> : null}
            <View style={styles.quoteComparisonRow}><Text style={styles.quoteComparisonLabel}>Price</Text><Text style={styles.quotePrice}>Rs {quote.price ?? '-'} <Text style={styles.quoteUnit}>/ {quote.unit || 'unit'}</Text></Text></View>
            <View style={styles.quoteComparisonRow}><Text style={styles.quoteComparisonLabel}>Stock</Text><Text style={styles.quoteComparisonValue}>{quote.availability || 'Not stated'}</Text></View>
            <View style={styles.quoteComparisonRow}><Text style={styles.quoteComparisonLabel}>Dispatch</Text><Text style={styles.quoteComparisonValue}>{quote.delivery_time || 'Not stated'}</Text></View>
            {quote.minimum_order_qty ? <View style={styles.quoteComparisonRow}><Text style={styles.quoteComparisonLabel}>Minimum order</Text><Text style={styles.quoteComparisonValue}>{quote.minimum_order_qty} {quote.unit || 'units'}</Text></View> : null}
            {quote.notes ? <Text numberOfLines={3} style={styles.quoteNotes}>{quote.notes}</Text> : null}
            {!locked && !selected ? <ActionButton label="Choose this supplier" onPress={onSelect} /> : null}
        </View>
    );
}

export default function BuyerRequestDetail() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const isPreview = __DEV__ && Platform.OS === 'web' && (id === 'preview' || id === 'preview-quotes');
    const router = useRouter();
    const { showToast } = useToast();
    const query = useBuyerRequest(isPreview ? undefined : id);
    const request = isPreview && id === 'preview-quotes' ? { ...PREVIEW_REQUEST, status: 'quotes_ready' as const, workflow_state: 'quotes_ready' as const, missing_fields: [], next_question: null } : isPreview ? PREVIEW_REQUEST : query.data?.request;
    const quotes = isPreview && id === 'preview-quotes' ? PREVIEW_QUOTES : isPreview ? EMPTY_QUOTES : query.data?.quotes || EMPTY_QUOTES;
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
        try {
            await answerSpec.mutateAsync({ field: request.next_question.field, value });
            void Haptics.selectionAsync().catch(() => undefined);
            showToast({ message: 'Specification saved.', type: 'success' });
        } catch (error: any) {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
            showToast({ message: error?.message || 'Could not save specification', type: 'error' });
        }
    };
    const saveEdit = async () => {
        if (!editing?.value.trim()) return;
        try {
            await updateSpecs.mutateAsync({ [editing.key]: editing.value.trim() });
            setEditing(null);
            showToast({ message: 'Specification updated.', type: 'success' });
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not update specification', type: 'error' });
        }
    };
    const routeRequest = async () => {
        try {
            const updated = await approve.mutateAsync();
            if (buyerHasNoSuppliers(updated)) {
                void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
                showToast({ message: 'No supplier found yet. Your request is saved for Yaar review.', type: 'info' });
            } else {
                void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
                showToast({ message: 'Request sent to matched suppliers.', type: 'success' });
            }
        } catch (error: any) {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
            showToast({ message: error?.message || 'Could not route request', type: 'error' });
        }
    };
    const selectQuote = (quote: Quote) => Alert.alert(
        'Select this supplier?',
        `Confirm ${quote.supplier?.business_name || 'this supplier'} at Rs ${quote.price}/${quote.unit || 'unit'}?`,
        [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Confirm supplier', onPress: async () => {
                try {
                    await confirmQuote.mutateAsync(quote.id);
                    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
                    showToast({ message: 'Supplier confirmed.', type: 'success' });
                } catch (error: any) {
                    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
                    showToast({ message: error?.message || 'Could not confirm supplier', type: 'error' });
                }
            } },
        ],
    );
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

    if (!isPreview && query.isLoading) return <Screen><SafeAreaView style={styles.flex} edges={['top', 'bottom']}><ChatHeader title="Request assistant" onBack={() => router.back()} /><ConversationSkeleton /></SafeAreaView></Screen>;
    if ((!isPreview && query.isError) || !request) return <Screen><SafeAreaView style={styles.flex}><ErrorState message={query.error?.message || 'Request unavailable'} onRetry={() => query.refetch()} /></SafeAreaView></Screen>;

    const state = buyerWorkflowState(request);
    const routed = ['matching', 'no_suppliers_found', 'quotes_ready', 'confirmed', 'closed'].includes(state);
    const editable = ['draft_inquiry', 'missing_specs', 'ready_to_route', 'human_review'].includes(request.status);
    const confirmed = state === 'confirmed' || Boolean(selectedId);
    const reorderable = ['confirmed', 'closed', 'expired'].includes(state);
    const prefilledReview = request.metadata_json?.prefilled_review === true;
    const noSuppliersFound = state === 'no_suppliers_found';
    const steps = [
        { label: 'Details', complete: routed, active: !routed },
        { label: noSuppliersFound ? 'No match yet' : 'Quotes', complete: quotes.length > 0, active: routed && !quotes.length && !noSuppliersFound },
        { label: 'Supplier', complete: confirmed, active: quotes.length > 0 && !confirmed },
    ];

    return (
        <Screen>
            <StatusBar style="dark" />
            <SafeAreaView style={styles.flex} edges={['top', 'bottom']}>
                <ChatHeader
                    title={headerTitle(state)}
                    subtitle={[request.code, workflowLabel(request)].filter(Boolean).join('  ·  ')}
                    onBack={() => router.back()}
                    right={<TouchableOpacity accessibilityLabel="Share request" onPress={shareRequest} style={styles.headerAction}><Share2 size={18} color={Theme.colors.text.primary} /></TouchableOpacity>}
                />
                <ScrollView
                    refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => query.refetch()} tintColor={Theme.colors.primary} colors={[Theme.colors.primary]} />}
                    contentContainerStyle={styles.content}
                >
                    <ChatBubble side="user" meta={request.source_channel === 'whatsapp' ? 'Via WhatsApp' : 'Request sent'}>
                        <View style={styles.badgeRow}><ChannelBadge channel={request.source_channel} />{request.urgency ? <StatusBadge label={request.urgency} tone="action" /> : null}</View>
                        <Text style={styles.requestText}>{request.raw_message}</Text>
                        {request.location ? <View style={styles.locationRow}><MapPin size={14} color={Theme.colors.accent} /><ResolvedLocationText value={request.location} style={styles.locationText} /></View> : null}
                    </ChatBubble>

                    {request.attachments?.length ? <ChatBubble side="user"><AttachmentGrid attachments={request.attachments} /></ChatBubble> : null}

                    {request.next_question && !prefilledReview ? (
                        <SpecificationQuestion key={request.next_question.field} question={request.next_question} loading={answerSpec.isPending} onSubmit={submitAnswer} />
                    ) : (
                        <ChatBubble key={`${state}-${quotes.length}`}>
                            <Text style={styles.assistantText}>{assistantMessage(state, quotes.length)}</Text>
                        </ChatBubble>
                    )}
                    {answerSpec.isPending ? <ChatThinkingIndicator label="Updating the request" /> : null}

                    <SpecSummary specs={request.structured_json || {}} editable={editable} onEdit={(key, value) => setEditing({ key, value: Array.isArray(value) ? value.join(', ') : String(value) })} />

                    <Text style={styles.sectionLabel}>Request progress</Text>
                    <ChatProgress steps={steps} />

                    {noSuppliersFound ? (
                        <ChatPanel style={styles.noSupplierPanel}>
                            <View style={styles.noSupplierHeading}>
                                <View style={styles.noSupplierIcon}><SearchX size={20} color={Theme.colors.primary} /></View>
                                <View style={styles.flex}>
                                    <Text style={styles.panelTitle}>No verified supplier found yet</Text>
                                    <Text style={styles.panelBody}>Yaar recently checked your product and delivery area, but no eligible supplier was available.</Text>
                                </View>
                            </View>
                            <Text style={styles.noSupplierHint}>Your request remains saved for manual review. Use Edit above to adjust a specification, or pull down to check for an updated match.</Text>
                        </ChatPanel>
                    ) : null}

                    {quotes.length ? (
                        <View style={styles.quotesSection}>
                            <View style={styles.sectionHeader}><Text style={styles.sectionLabel}>Compare quotes</Text><Text style={styles.sectionMeta}>{quotes.length} received</Text></View>
                            <Text style={styles.compareHint}>Same fields for every supplier, so you can compare price, stock, and dispatch.</Text>
                            {quotes.map(quote => (
                                <QuoteCard key={quote.id} quote={quote} cheapest={quote.id === cheapestId} fastest={quote.id === fastestId} selected={quote.id === selectedId} locked={confirmed} onSelect={() => selectQuote(quote)} />
                            ))}
                        </View>
                    ) : null}

                    {request.shared_contact ? <SharedContactCard role="supplier" name={request.shared_contact.name} businessName={request.shared_contact.business_name} phone={request.shared_contact.phone} /> : null}

                    {reorderable ? (
                        <ChatPanel style={styles.reorderPanel}>
                            <Text style={styles.panelTitle}>Need the same items again?</Text>
                            <Text style={styles.panelBody}>Copy these details into a new draft, then change quantity, location, or urgency.</Text>
                            <ActionButton label="Order again" icon={RotateCcw} onPress={orderAgain} loading={reorder.isPending} />
                        </ChatPanel>
                    ) : null}
                </ScrollView>

                {request.status === 'ready_to_route' ? (
                    <ChatDock label="All required details are captured" actionLabel="Find suppliers" onPress={routeRequest} loading={approve.isPending} />
                ) : null}

                <Modal visible={Boolean(editing)} transparent animationType="fade" onRequestClose={() => setEditing(null)}>
                    <View style={styles.modalBackdrop}>
                        <View style={styles.modalCard}>
                            <View style={styles.modalHeader}><Text style={styles.modalTitle}>Edit {editing?.key.replace(/_/g, ' ')}</Text><TouchableOpacity accessibilityLabel="Close edit" onPress={() => setEditing(null)} style={styles.closeButton}><X size={19} color={Theme.colors.text.muted} /></TouchableOpacity></View>
                            <FormField label="Value" value={editing?.value || ''} onChangeText={value => setEditing(current => current ? { ...current, value } : null)} />
                            <ActionButton label="Save change" onPress={saveEdit} loading={updateSpecs.isPending} />
                        </View>
                    </View>
                </Modal>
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
    badgeRow: { flexDirection: 'row', gap: 6, marginBottom: 9, flexWrap: 'wrap' },
    requestText: { color: Theme.colors.text.primary, fontSize: 15, lineHeight: 21, fontWeight: '700' },
    locationRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 9 },
    locationText: { flex: 1, color: Theme.colors.text.muted, fontSize: 11, lineHeight: 16, fontWeight: '600' },
    assistantText: { color: Theme.colors.text.secondary, fontSize: 14, lineHeight: 20, fontWeight: '500' },
    questionHeading: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 8 },
    questionEyebrow: { flex: 1, color: Theme.colors.primary, fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
    questionProgress: { color: Theme.colors.text.dim, fontSize: 10, fontWeight: '700' },
    questionText: { color: Theme.colors.text.primary, fontSize: 17, lineHeight: 23, fontWeight: '800' },
    progressTrack: { height: 4, borderRadius: 2, backgroundColor: Theme.colors.elevated, marginTop: 12, overflow: 'hidden' },
    progressFill: { height: '100%', borderRadius: 2, backgroundColor: Theme.colors.primary },
    questionPanel: { marginLeft: 43 },
    optionRow: { minHeight: 52, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 11, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle },
    optionRowSelected: { backgroundColor: Theme.colors.primarySoft },
    optionMark: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: Theme.colors.border.medium, alignItems: 'center', justifyContent: 'center' },
    optionMarkSquare: { borderRadius: 5 },
    optionMarkSelected: { borderColor: Theme.colors.primary, backgroundColor: Theme.colors.primary },
    optionText: { flex: 1, color: Theme.colors.text.primary, fontSize: 13, fontWeight: '700' },
    optionTextSelected: { color: Theme.colors.primary },
    questionAction: { padding: 12 },
    textAction: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14 },
    textActionLabel: { color: Theme.colors.primary, fontSize: 12, fontWeight: '700' },
    customAnswer: { padding: 14, borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle },
    unknownAction: { minHeight: 44, alignItems: 'center', justifyContent: 'center', borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle },
    unknownActionLabel: { color: Theme.colors.text.muted, fontSize: 12, fontWeight: '700' },
    panelHeader: { minHeight: 48, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle },
    panelTitle: { color: Theme.colors.text.primary, fontSize: 14, lineHeight: 19, fontWeight: '800' },
    specHeading: { flex: 1, minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 8 },
    specCount: { color: Theme.colors.text.muted, fontSize: 11, marginTop: 2 },
    specPreview: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, padding: 12 },
    specPreviewItem: { maxWidth: '100%', paddingHorizontal: 9, paddingVertical: 7, backgroundColor: Theme.colors.elevated, borderRadius: 6 },
    specPreviewText: { color: Theme.colors.text.secondary, fontSize: 12, fontWeight: '700' },
    panelMeta: { color: Theme.colors.text.dim, fontSize: 10, fontWeight: '700' },
    panelBody: { color: Theme.colors.text.muted, fontSize: 11, lineHeight: 17, marginTop: 5, marginBottom: 14, fontWeight: '500' },
    editModeButton: { minHeight: 36, paddingHorizontal: 10, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Theme.colors.elevated },
    editModeLabel: { color: Theme.colors.text.muted, fontSize: 11, fontWeight: '800' },
    editModeLabelActive: { color: Theme.colors.actionPrimary },
    specRow: { minHeight: 48, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
    rowDivider: { borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle },
    specKey: { width: '32%', color: Theme.colors.text.muted, fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
    specValue: { flex: 1, color: Theme.colors.text.primary, fontSize: 12, lineHeight: 16, textAlign: 'right', fontWeight: '800' },
    sectionLabel: { color: Theme.colors.text.secondary, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', marginBottom: 10 },
    sectionMeta: { color: Theme.colors.text.dim, fontSize: 10, fontWeight: '700' },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: 2 },
    approvalPanel: { padding: 15 },
    waitingPanel: { padding: 15, backgroundColor: Theme.colors.infoSoft, borderColor: 'rgba(21,101,192,0.18)' },
    waitingRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
    noSupplierPanel: { padding: 15, borderColor: 'rgba(244,81,30,0.22)', backgroundColor: Theme.colors.primarySoft },
    noSupplierHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
    noSupplierIcon: { width: 38, height: 38, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: Theme.colors.card },
    noSupplierHint: { color: Theme.colors.text.muted, fontSize: 12, lineHeight: 18, marginTop: 12 },
    quotesSection: { marginBottom: 18 },
    compareHint: { color: Theme.colors.text.muted, fontSize: 12, lineHeight: 17, marginBottom: 12 },
    quoteCard: { width: '100%', borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.border.default, backgroundColor: Theme.colors.card, padding: 15, marginBottom: 10 },
    quoteCardSelected: { borderColor: Theme.colors.success, backgroundColor: Theme.colors.successSoft },
    quoteHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
    quoteSupplier: { color: Theme.colors.text.primary, fontSize: 15, fontWeight: '800' },
    quoteLocation: { color: Theme.colors.text.dim, fontSize: 12, marginTop: 3, fontWeight: '600' },
    quoteHighlight: { color: Theme.colors.success, fontSize: 12, fontWeight: '800', marginTop: 8, marginBottom: 3 },
    quoteComparisonRow: { minHeight: 39, borderBottomWidth: 1, borderBottomColor: Theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 },
    quoteComparisonLabel: { width: 104, color: Theme.colors.text.muted, fontSize: 12, fontWeight: '700' },
    quoteComparisonValue: { flex: 1, color: Theme.colors.text.primary, fontSize: 13, fontWeight: '700', textAlign: 'right' },
    quotePrice: { flex: 1, color: Theme.colors.success, fontSize: 20, lineHeight: 27, fontWeight: '900', textAlign: 'right' },
    quoteUnit: { color: Theme.colors.text.secondary, fontSize: 12, fontWeight: '700' },
    quoteFacts: { flexDirection: 'row', gap: 8, marginTop: 8, marginBottom: 11 },
    quoteFact: { flex: 1, color: Theme.colors.text.secondary, fontSize: 11, lineHeight: 15, fontWeight: '700' },
    quoteNotes: { color: Theme.colors.text.muted, fontSize: 11, lineHeight: 16, borderTopWidth: 1, borderTopColor: Theme.colors.border.subtle, paddingTop: 10, marginBottom: 12 },
    reorderPanel: { padding: 15 },
    modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,18,20,0.62)', justifyContent: 'flex-end' },
    modalCard: { borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: Theme.colors.card, borderWidth: 1, borderColor: Theme.colors.border.default, padding: 18, paddingBottom: 28 },
    modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
    modalTitle: { color: Theme.colors.text.primary, fontSize: 17, fontWeight: '800', textTransform: 'capitalize' },
    closeButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: Theme.colors.elevated, alignItems: 'center', justifyContent: 'center' },
});
