import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { ListChecks, MessageSquareText, PackageCheck } from 'lucide-react-native';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { useAuth } from '../components/providers/AuthProvider';
import { MotionPressable, MotionView } from '../components/ui/Motion';
import { BrandLogo } from '../components/work/BrandLogo';
import { OnboardingTemplate } from '../components/work/ScreenTemplates';
import theme from '../constants/Theme';

const ONBOARDING_KEY = '@yaar_has_seen_onboarding';

export default function Onboarding() {
    const router = useRouter();
    const { user } = useAuth();
    const [index, setIndex] = useState(0);
    const slides = [
        { id: 'request', Icon: MessageSquareText, title: 'Tell us what you need', body: 'Type it the way you would send a WhatsApp message. No buyer profile setup or long form.' },
        { id: 'details', Icon: ListChecks, title: 'Answer only what is missing', body: 'Yaar structures the request and asks focused questions for size, quantity, material, or location.' },
        { id: 'quotes', Icon: PackageCheck, title: 'Choose with confidence', body: 'Compare supplier price, stock, and delivery time together before you confirm.' },
    ];

    const finish = async () => {
        await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
        router.replace(user ? (user.role === 'supplier' ? '/supplier' : '/buyer') as any : '/auth/phone' as any);
    };

    const slide = slides[index];

    return (
        <OnboardingTemplate>
            <MotionView key={slide.id} style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 30, paddingBottom: 130 }}>
                <BrandLogo size={72} style={{ marginBottom: 22 }} />
                <View style={{ width: 44, height: 44, borderRadius: 8, borderWidth: 1, borderColor: theme.colors.border.default, backgroundColor: theme.colors.card, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                    <slide.Icon size={22} color={theme.colors.primary} />
                </View>
                <Text style={{ fontFamily: 'System', fontWeight: '800', color: theme.colors.text.primary, fontSize: 30, lineHeight: 37, marginBottom: 14 }}>{slide.title}</Text>
                <Text style={{ fontFamily: 'System', fontWeight: '400', color: theme.colors.text.muted, fontSize: 15, lineHeight: 23 }}>{slide.body}</Text>
            </MotionView>
            <View style={{ position: 'absolute', left: 30, right: 30, bottom: 42 }}>
                <View style={{ flexDirection: 'row', gap: 6, marginBottom: 18 }}>{slides.map((slide, slideIndex) => <View key={slide.id} style={{ height: 3, flex: 1, backgroundColor: slideIndex <= index ? theme.colors.primary : theme.colors.border.default }} />)}</View>
                <MotionPressable onPress={index === slides.length - 1 ? finish : () => setIndex(current => current + 1)} style={{ height: 52, borderRadius: 8, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#FFFFFF', fontFamily: 'System', fontWeight: '700', fontSize: 14 }}>{index === slides.length - 1 ? 'Continue with WhatsApp' : 'Next'}</Text></MotionPressable>
            </View>
        </OnboardingTemplate>
    );
}
