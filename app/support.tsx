import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, ExternalLink, Mail, MessageCircle } from 'lucide-react-native';
import React from 'react';
import { Linking, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Screen } from '../components/work/DesignSystem';
import theme from '../constants/Theme';

function ContactRow({ icon: Icon, title, detail, onPress }: { icon: any; title: string; detail: string; onPress: () => void }) {
    return <TouchableOpacity onPress={onPress} style={{ minHeight: 70, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 13 }}><Icon size={20} color={theme.colors.primary} /><View style={{ flex: 1 }}><Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: theme.colors.text.primary, fontSize: 14 }}>{title}</Text><Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: theme.colors.text.muted, fontSize: 11, marginTop: 3 }}>{detail}</Text></View><ExternalLink size={16} color={theme.colors.text.dim} /></TouchableOpacity>;
}

export default function SupportScreen() {
    const router = useRouter();
    return (
        <Screen>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
                <View style={{ minHeight: 70, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><TouchableOpacity accessibilityLabel="Go back" onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={21} color={theme.colors.text.primary} /></TouchableOpacity><View><Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: theme.colors.primary, fontSize: 10, textTransform: 'uppercase' }}>Help</Text><Text style={{ fontFamily: 'Syne-Bold', color: theme.colors.text.primary, fontSize: 20 }}>Contact Yaar</Text></View></View>
                <View style={{ padding: 20 }}>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: theme.colors.text.secondary, fontSize: 13, lineHeight: 20, marginBottom: 18 }}>Include the request code when your question is about a sourcing request or supplier quote.</Text>
                    <View style={{ borderTopWidth: 1, borderTopColor: theme.colors.border.default }}>
                        <ContactRow icon={MessageCircle} title="WhatsApp support" detail="Chat with the Yaar team" onPress={() => Linking.openURL('https://wa.me/919213505906?text=Hi%20Yaar%2C%20I%20need%20help%20with%20the%20mobile%20app.')} />
                        <ContactRow icon={Mail} title="Email support" detail="support@yaar.buzz" onPress={() => Linking.openURL('mailto:support@yaar.buzz?subject=Yaar%20mobile%20support')} />
                    </View>
                </View>
            </SafeAreaView>
        </Screen>
    );
}
