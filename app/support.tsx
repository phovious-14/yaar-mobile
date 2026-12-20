import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, CheckCircle2, Clock3, Send } from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, RefreshControl, ScrollView, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '@/components/ui/Typography';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useToast } from '../components/providers/ToastProvider';
import { Screen } from '../components/work/DesignSystem';
import theme from '../constants/Theme';
import { createSupportRequest, fetchSupportRequests, replyToSupportRequest, SupportRequest } from '../lib/api/support';

export default function SupportScreen() {
    const router = useRouter();
    const { showToast } = useToast();
    const [pending, setPending] = useState(false);
    const [question, setQuestion] = useState('');
    const [tickets, setTickets] = useState<SupportRequest[]>([]);
    const [loadingTickets, setLoadingTickets] = useState(true);
    const [refreshingTickets, setRefreshingTickets] = useState(false);
    const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
    const [replyingId, setReplyingId] = useState<string | null>(null);

    const loadTickets = useCallback(async () => {
        try {
            setTickets(await fetchSupportRequests());
        } catch {
            // The request form remains usable if history cannot be refreshed.
        } finally {
            setLoadingTickets(false);
        }
    }, []);

    const refreshTickets = useCallback(async () => {
        setRefreshingTickets(true);
        try {
            await loadTickets();
        } finally {
            setRefreshingTickets(false);
        }
    }, [loadTickets]);

    useEffect(() => { void loadTickets(); }, [loadTickets]);

    const requestSupport = async () => {
        const message = question.trim();
        if (pending) return;
        if (message.length < 10) {
            showToast({ message: 'Tell us what you need help with.', type: 'error' });
            return;
        }
        setPending(true);
        try {
            const request = await createSupportRequest(message);
            setQuestion('');
            await loadTickets();
            Alert.alert('Request received', request.message);
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not send your support request', type: 'error' });
        } finally {
            setPending(false);
        }
    };
    const reply = async (ticket: SupportRequest) => {
        const message = (replyDrafts[ticket.id] || '').trim();
        if (message.length < 2) return;
        setReplyingId(ticket.id);
        try {
            await replyToSupportRequest(ticket.id, message);
            setReplyDrafts(current => ({ ...current, [ticket.id]: '' }));
            await loadTickets();
            showToast({ message: 'Reply sent to the Yaar team.', type: 'success' });
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not send your reply', type: 'error' });
        } finally {
            setReplyingId(null);
        }
    };
    return (
        <Screen>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
                <View style={{ minHeight: 70, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><TouchableOpacity accessibilityLabel="Go back" onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={21} color={theme.colors.text.primary} /></TouchableOpacity><View><Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.primary, fontSize: 10, textTransform: 'uppercase' }}>Help</Text><Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.primary, fontSize: 20 }}>Contact Yaar</Text></View></View>
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                    <ScrollView keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={refreshingTickets} onRefresh={refreshTickets} tintColor={theme.colors.primary} colors={[theme.colors.primary]} />} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
                        <View style={{ borderWidth: 1, borderColor: theme.colors.border.default, borderRadius: 8, backgroundColor: theme.colors.card, padding: 16 }}>
                            <Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.primary, fontSize: 17 }}>How can we help?</Text>
                            <Text style={{ fontFamily: 'System', fontWeight: '400', color: theme.colors.text.secondary, fontSize: 12, lineHeight: 18, marginTop: 5 }}>Describe the issue in your own words. This creates an in-app ticket for the Yaar team.</Text>
                            <Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.secondary, fontSize: 11, marginTop: 18, marginBottom: 8 }}>Your question</Text>
                            <TextInput
                                value={question}
                                onChangeText={setQuestion}
                                placeholder="What do you need help with?"
                                placeholderTextColor={theme.colors.text.dim}
                                multiline
                                maxLength={1000}
                                textAlignVertical="top"
                                style={{ minHeight: 128, padding: 14, borderWidth: 1, borderColor: theme.colors.border.medium, borderRadius: 8, backgroundColor: '#FFFFFF', color: theme.colors.text.primary, fontFamily: 'System', fontSize: 14, lineHeight: 20 }}
                            />
                            <Text style={{ color: question.trim().length >= 10 ? theme.colors.success : theme.colors.text.muted, fontFamily: 'System', fontWeight: '500', fontSize: 11, marginTop: 8 }}>{question.trim().length >= 10 ? 'Ready to send' : 'Add at least 10 characters'}</Text>
                        </View>
                        <TouchableOpacity disabled={pending || question.trim().length < 10} activeOpacity={0.86} onPress={requestSupport} style={{ marginTop: 18, minHeight: 52, borderRadius: 8, backgroundColor: pending || question.trim().length < 10 ? theme.colors.border.medium : theme.colors.primary, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 9 }}>
                            {pending ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Send size={18} color="#FFFFFF" />}
                            <Text style={{ fontFamily: 'System', fontWeight: '800', color: '#FFFFFF', fontSize: 14 }}>{pending ? 'Sending request...' : 'Send support request'}</Text>
                        </TouchableOpacity>
                        <Text style={{ color: theme.colors.text.secondary, fontFamily: 'System', fontWeight: '500', fontSize: 12, lineHeight: 18, marginTop: 14 }}>Yaar team will contact you from the admin support queue. For email follow-up, use krishn@yaar.buzz.</Text>
                        <Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.primary, fontSize: 17, marginTop: 30, marginBottom: 8 }}>Your requests</Text>
                        {loadingTickets ? <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 20 }} /> : tickets.length ? tickets.map(ticket => (
                            <View key={ticket.id} style={{ borderTopWidth: 1, borderTopColor: theme.colors.border.default, paddingVertical: 15 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                                    {ticket.status === 'resolved' ? <CheckCircle2 size={16} color={theme.colors.success} /> : <Clock3 size={16} color={theme.colors.primary} />}
                                    <Text style={{ color: theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 12 }}>{ticket.status === 'waiting_for_user' ? 'Your reply needed' : ticket.status === 'in_progress' ? 'Yaar is reviewing' : ticket.status === 'resolved' ? 'Resolved' : 'Received'}</Text>
                                </View>
                                {(ticket.messages?.length ? ticket.messages : [{ id: `${ticket.id}-initial`, sender: 'user' as const, message: ticket.message }]).map(message => <View key={message.id} style={{ borderLeftWidth: 2, borderLeftColor: message.sender === 'admin' ? theme.colors.primary : theme.colors.border.medium, paddingLeft: 12, marginTop: 12 }}><Text style={{ color: theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 11 }}>{message.sender === 'admin' ? 'Yaar team' : 'You'}</Text><Text style={{ color: theme.colors.text.secondary, fontFamily: 'System', fontWeight: '400', fontSize: 12, lineHeight: 18, marginTop: 3 }}>{message.message}</Text></View>)}
                                {ticket.status === 'waiting_for_user' ? <View style={{ marginTop: 14 }}><TextInput value={replyDrafts[ticket.id] || ''} onChangeText={value => setReplyDrafts(current => ({ ...current, [ticket.id]: value }))} placeholder="Reply to the Yaar team" placeholderTextColor={theme.colors.text.dim} multiline maxLength={4000} style={{ minHeight: 84, padding: 12, borderWidth: 1, borderColor: theme.colors.border.medium, borderRadius: 8, backgroundColor: '#FFFFFF', color: theme.colors.text.primary, fontFamily: 'System', fontSize: 13, textAlignVertical: 'top' }} /><TouchableOpacity disabled={replyingId === ticket.id || !(replyDrafts[ticket.id] || '').trim()} onPress={() => reply(ticket)} style={{ minHeight: 48, borderRadius: 8, backgroundColor: (replyDrafts[ticket.id] || '').trim() ? theme.colors.primary : theme.colors.border.medium, alignItems: 'center', justifyContent: 'center', marginTop: 8 }}><Text style={{ color: '#FFFFFF', fontFamily: 'System', fontWeight: '700', fontSize: 13 }}>{replyingId === ticket.id ? 'Sending...' : 'Send reply'}</Text></TouchableOpacity></View> : null}
                            </View>
                        )) : <Text style={{ color: theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 12, marginTop: 8 }}>No support requests yet.</Text>}
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </Screen>
    );
}
