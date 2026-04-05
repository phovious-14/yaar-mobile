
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
        <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }}>
                <View style={{ paddingHorizontal: 20, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                    <TouchableOpacity onPress={() => router.back()} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
                        <ArrowLeft size={20} color="#111" />
                    </TouchableOpacity>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 28 }}>Support</Text>
                </View>

                <ScrollView contentContainerStyle={{ padding: 24 }} showsVerticalScrollIndicator={false}>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 11, marginBottom: 32, textTransform: 'uppercase', letterSpacing: 1.5, lineHeight: 18 }}>
                        Have a question or found a bug? Transmit details below.
                    </Text>

                    <TouchableOpacity
                        onPress={openEmail}
                        style={{
                            flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                            backgroundColor: '#fff', padding: 24, borderRadius: 24, marginBottom: 40,
                            shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.05, shadowRadius: 20, elevation: 5
                        }}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                            <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: '#FFF3F0', alignItems: 'center', justifyContent: 'center' }}>
                                <Mail size={20} color="#FF5733" />
                            </View>
                            <View>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 15 }}>Email Direct</Text>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 10 }}>support@yaar.buzz</Text>
                            </View>
                        </View>
                        <ChevronRight size={20} color="#9CA3AF" />
                    </TouchableOpacity>

                    <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 20, marginBottom: 20 }}>Secure Enquiry</Text>
                    <TextInput
                        value={message}
                        onChangeText={setMessage}
                        placeholder="Describe your issue..."
                        placeholderTextColor="#9CA3AF"
                        multiline
                        style={{
                            backgroundColor: '#F3F4F6', borderRadius: 20, padding: 20,
                            color: '#111', fontFamily: 'SpaceGrotesk-Bold', minHeight: 180, marginBottom: 32,
                            textAlignVertical: 'top',
                            fontSize: 15,
                        }}
                    />

                    <TouchableOpacity
                        onPress={handleSend}
                        disabled={sending}
                        activeOpacity={0.8}
                        style={{
                            backgroundColor: '#111', borderRadius: 32, height: 60,
                            alignItems: 'center', justifyContent: 'center',
                            shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 8
                        }}
                    >
                        {sending ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 16 }}>Submit Enquiry</Text>
                        )}
                    </TouchableOpacity>

                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
