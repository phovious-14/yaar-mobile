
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
        // Simulate sending or save to DB
        try {
            // For MVP, we can save this to 'reports' as type 'support' or similar if we wanted,
            // but the prompt suggested just a contact form or email link.
            // We'll simulate a submission for now or send to email.

            // Just saving to reports table with reason 'Support' for now to leverage existing infra
            if (user) {
                await supabase.from('reports').insert({
                    reporter_id: user.id,
                    reported_id: null, // No specific target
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
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }}>
                <View style={{ paddingHorizontal: 20, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <ArrowLeft size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 20 }}>Help & Support</Text>
                </View>

                <ScrollView contentContainerStyle={{ padding: 20 }}>
                    <Text style={{ fontFamily: 'Outfit-Regular', color: '#ddd', marginBottom: 24 }}>
                        Have a question or found a bug? Let us know how we can help.
                    </Text>

                    <TouchableOpacity
                        onPress={openEmail}
                        style={{
                            flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                            backgroundColor: 'rgba(255,255,255,0.05)', padding: 16, borderRadius: 14, marginBottom: 12
                        }}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                            <Mail size={20} color="#C1FF72" />
                            <Text style={{ fontFamily: 'Outfit-Medium', color: '#fff', fontSize: 15 }}>Email Support</Text>
                        </View>
                        <ChevronRight size={20} color="#bbb" />
                    </TouchableOpacity>

                    <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.06)', marginVertical: 20 }} />

                    <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 18, marginBottom: 12 }}>Send us a message</Text>
                    <TextInput
                        value={message}
                        onChangeText={setMessage}
                        placeholder="Describe your issue..."
                        placeholderTextColor="#aaa"
                        multiline
                        style={{
                            backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, padding: 16,
                            color: '#fff', fontFamily: 'Outfit-Regular', minHeight: 120, marginBottom: 20,
                            textAlignVertical: 'top'
                        }}
                    />

                    <TouchableOpacity
                        onPress={handleSend}
                        disabled={sending}
                        style={{
                            backgroundColor: '#C1FF72', borderRadius: 14, height: 50, paddingVertical: 14,
                            alignItems: 'center', justifyContent: 'center', opacity: sending ? 0.7 : 1
                        }}
                    >
                        {sending ? (
                            <ActivityIndicator color="#000" />
                        ) : (
                            <Text style={{ fontFamily: 'Outfit-Bold', color: '#000', fontSize: 16 }}>Send Message</Text>
                        )}
                    </TouchableOpacity>

                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
