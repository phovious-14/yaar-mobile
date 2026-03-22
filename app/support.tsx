
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, ChevronRight, Mail } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../components/providers/AuthProvider';
import { useToast } from '../components/providers/ToastProvider';
import { supabase } from '../lib/supabase';

export default function SupportScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);

    const handleSend = async () => {
        if (!message.trim()) {
            showToast({ message: 'Please enter a message', type: 'error' });
            return;
        }

        setSending(true);
        try {
            if (user) {
                await supabase.from('reports').insert({
                    reporter_id: user.id,
                    reported_id: null,
                    reason: 'General Support',
                    details: message,
                    status: 'pending'
                });
            }

            showToast({ message: 'Message sent! We\'ll get back to you soon.', type: 'success' });
            setMessage('');
        } catch (e) {
            showToast({ message: 'Failed to send message', type: 'error' });
        } finally {
            setSending(false);
        }
    };

    const openEmail = () => {
        Linking.openURL('mailto:support@yaar.buzz');
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }}>
                <View style={{ padding: 20, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: '#000' }}>
                    <TouchableOpacity onPress={() => router.back()} style={{ width: 44, height: 44, backgroundColor: '#fff', borderWidth: 1, borderColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
                        <ArrowLeft size={24} color="#000" />
                    </TouchableOpacity>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 24, textTransform: 'uppercase', fontStyle: 'italic' }}>HELP_SUPPORT</Text>
                </View>

                <ScrollView contentContainerStyle={{ padding: 24 }} showsVerticalScrollIndicator={false}>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, marginBottom: 32, textTransform: 'uppercase', letterSpacing: 2, lineHeight: 18 }}>
                        HAVE_A_QUESTION_OR_FOUND_A_BUG? TRANSMIT_DETAILS_BELOW.
                    </Text>

                    <TouchableOpacity
                        onPress={openEmail}
                        style={{
                            flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                            backgroundColor: '#fff', paddingVertical: 24, borderRadius: 0, marginBottom: 40,
                            borderBottomWidth: 1, borderColor: '#000'
                        }}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                            <View style={{ backgroundColor: '#000', padding: 8 }}>
                                <Mail size={18} color="#FF5733" />
                            </View>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 14, textTransform: 'uppercase', letterSpacing: 1 }}>EMAIL_DIRECT_NODE</Text>
                        </View>
                        <ChevronRight size={20} color="#000" />
                    </TouchableOpacity>

                    <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 20, marginBottom: 20, textTransform: 'uppercase', fontStyle: 'italic' }}>SECURE_ENQUIRY</Text>
                    <TextInput
                        value={message}
                        onChangeText={setMessage}
                        placeholder="DESCRIBE_YOUR_ISSUE_UID"
                        placeholderTextColor="#999"
                        multiline
                        style={{
                            backgroundColor: '#fff', borderRadius: 0, padding: 20,
                            color: '#000', fontFamily: 'SpaceGrotesk-Bold', minHeight: 180, marginBottom: 24,
                            textAlignVertical: 'top', borderWidth: 1, borderColor: '#000',
                            fontSize: 14, textTransform: 'uppercase'
                        }}
                    />

                    <TouchableOpacity
                        onPress={handleSend}
                        disabled={sending}
                        style={{
                            backgroundColor: '#FF5733', borderRadius: 0, height: 60,
                            alignItems: 'center', justifyContent: 'center',
                            borderWidth: 1, borderColor: '#000'
                        }}
                    >
                        {sending ? (
                            <ActivityIndicator color="#000" />
                        ) : (
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 16, textTransform: 'uppercase' }}>SUBMIT_ENQUIRY</Text>
                        )}
                    </TouchableOpacity>

                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
