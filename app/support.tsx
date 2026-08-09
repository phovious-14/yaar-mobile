import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, ExternalLink, Mail, MessageCircle } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Linking, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../components/providers/AuthProvider';
import { useToast } from '../components/providers/ToastProvider';
import { Screen } from '../components/work/DesignSystem';
import theme from '../constants/Theme';
import { createSupportRequest, SupportChannel } from '../lib/api/support';

function ContactRow({ icon: Icon, title, detail, onPress }: { icon: any; title: string; detail: string; onPress: () => void }) {
    return <TouchableOpacity onPress={onPress} style={{ minHeight: 70, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 13 }}><Icon size={20} color={theme.colors.primary} /><View style={{ flex: 1 }}><Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.primary, fontSize: 14 }}>{title}</Text><Text style={{ fontFamily: 'System', fontWeight: '400', color: theme.colors.text.muted, fontSize: 11, marginTop: 3 }}>{detail}</Text></View><ExternalLink size={16} color={theme.colors.text.dim} /></TouchableOpacity>;
}

export default function SupportScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const [pending, setPending] = useState<SupportChannel | null>(null);
    const [question, setQuestion] = useState('');

    const requestSupport = async (channel: SupportChannel) => {
        const message = question.trim();
        if (pending) return;
        if (message.length < 10) {
            showToast({ message: 'Tell us what you need help with.', type: 'error' });
            return;
        }
        setPending(channel);
        try {
            const request = await createSupportRequest(channel, message);
            const destination = channel === 'whatsapp'
                ? `https://wa.me/919213505906?text=${encodeURIComponent(`Hi Yaar team, I need help with: ${message}\nRegistered number: ${user?.phone || 'not available'}`)}`
                : `mailto:${request.contact_email}?subject=${encodeURIComponent('Yaar support request')}&body=${encodeURIComponent(`${message}\n\nRegistered number: ${user?.phone || 'not available'}`)}`;
            setQuestion('');
            Alert.alert('Request received', request.message, [
                { text: channel === 'whatsapp' ? 'Open WhatsApp' : 'Open email', onPress: () => Linking.openURL(destination) },
            ]);
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not send your support request', type: 'error' });
        } finally {
            setPending(null);
        }
    };
    return (
        <Screen>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
                <View style={{ minHeight: 70, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><TouchableOpacity accessibilityLabel="Go back" onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={21} color={theme.colors.text.primary} /></TouchableOpacity><View><Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.primary, fontSize: 10, textTransform: 'uppercase' }}>Help</Text><Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.primary, fontSize: 20 }}>Contact Yaar</Text></View></View>
                <View style={{ padding: 20 }}>
                    <Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.primary, fontSize: 16 }}>How can we help?</Text>
                    <Text style={{ fontFamily: 'System', fontWeight: '400', color: theme.colors.text.secondary, fontSize: 12, lineHeight: 18, marginTop: 5 }}>Describe your question or issue. The Yaar team will review it and contact you.</Text>
                    <TextInput
                        value={question}
                        onChangeText={setQuestion}
                        placeholder="Type your question here"
                        placeholderTextColor={theme.colors.text.dim}
                        multiline
                        maxLength={1000}
                        textAlignVertical="top"
                        style={{ minHeight: 120, marginTop: 16, padding: 14, borderWidth: 1, borderColor: theme.colors.border.default, borderRadius: 8, backgroundColor: theme.colors.card, color: theme.colors.text.primary, fontFamily: 'System', fontSize: 14, lineHeight: 20 }}
                    />
                    <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.border.default }}>
                        <ContactRow icon={MessageCircle} title="Send and open WhatsApp" detail={pending === 'whatsapp' ? 'Sending request...' : 'Creates a ticket for the Yaar team'} onPress={() => requestSupport('whatsapp')} />
                        <ContactRow icon={Mail} title="Send and open email" detail={pending === 'email' ? 'Sending request...' : 'krishn@yaar.buzz'} onPress={() => requestSupport('email')} />
                    </View>
                </View>
            </SafeAreaView>
        </Screen>
    );
}
