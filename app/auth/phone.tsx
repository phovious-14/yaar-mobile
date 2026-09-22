import { useRouter } from 'expo-router';
import { ArrowLeft, MessageCircle, ShieldCheck } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Linking, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { Button, Checkbox, IconButton, TextInput, TouchableRipple } from 'react-native-paper';
import { useAuth } from '../../components/providers/AuthProvider';
import { toast } from '../../components/providers/ToastProvider';
import { BrandLogo } from '../../components/work/BrandLogo';
import { AuthTemplate } from '../../components/work/ScreenTemplates';
import { YaarRole } from '../../lib/auth/session';
import { isValidIndianMobile, normalizePhone } from '../../lib/utils/phone';
import Theme from '../../constants/Theme';

type Stage = 'phone' | 'otp';

export default function PhoneAuthScreen() {
    const router = useRouter();
    const { sendWhatsAppOtp, verifyWhatsAppOtp } = useAuth();

    const [stage, setStage] = useState<Stage>('phone');
    const [rawPhone, setRawPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [accountRole, setAccountRole] = useState<YaarRole>('buyer');
    const [submitting, setSubmitting] = useState(false);
    const [privacyConsentAccepted, setPrivacyConsentAccepted] = useState(false);
    const [resendSeconds, setResendSeconds] = useState(0);
    const phoneE164Ref = useRef<string | null>(null);
    const scrollRef = useRef<ScrollView>(null);

    useEffect(() => {
        if (resendSeconds <= 0) return;
        const timer = setInterval(() => setResendSeconds(value => Math.max(value - 1, 0)), 1000);
        return () => clearInterval(timer);
    }, [resendSeconds]);

    const revealInput = (y: number) => {
        setTimeout(() => scrollRef.current?.scrollTo({ y, animated: true }), 120);
    };

    const handleSendOtp = async () => {
        const normalized = normalizePhone(rawPhone);
        if (!isValidIndianMobile(normalized)) {
            toast.error('Enter a valid 10-digit Indian mobile number');
            return;
        }
        setSubmitting(true);
        const { error, debugOtp, accountRole } = await sendWhatsAppOtp(
            normalized!,
            stage === 'otp' && privacyConsentAccepted,
        );
        setSubmitting(false);
        if (error) {
            toast.error(error);
            return;
        }
        phoneE164Ref.current = normalized;
        if (accountRole) setAccountRole(accountRole);
        if (stage === 'phone') setPrivacyConsentAccepted(false);
        setStage('otp');
        setResendSeconds(60);
        if (debugOtp) setOtp(debugOtp);
        toast.info(`Code sent on WhatsApp to ${normalized}`);
    };

    const handleVerify = async () => {
        if (!privacyConsentAccepted) {
            toast.error('Accept the Privacy Policy and Terms to continue');
            return;
        }
        if (!/^\d{6}$/.test(otp.trim())) {
            toast.error('Enter the 6-digit code you received');
            return;
        }
        const phoneE164 = phoneE164Ref.current;
        if (!phoneE164) {
            setStage('phone');
            return;
        }
        setSubmitting(true);
        const { error, role: verifiedRole } = await verifyWhatsAppOtp(
            phoneE164,
            otp.trim(),
            accountRole,
            privacyConsentAccepted,
        );
        setSubmitting(false);
        if (error) {
            toast.error(error);
            return;
        }
        router.replace((verifiedRole === 'supplier' ? '/supplier' : '/buyer') as any);
    };

    return (
        <AuthTemplate>
                <View style={styles.header}>
                    <IconButton
                        icon={({ size, color }) => <ArrowLeft size={size} color={color} />}
                        iconColor={Theme.colors.text.primary}
                        size={22}
                        onPress={() => (stage === 'otp' ? setStage('phone') : router.back())}
                        accessibilityLabel="Go back"
                    />
                </View>

                <ScrollView
                    ref={scrollRef}
                    style={styles.flex}
                    contentContainerStyle={styles.body}
                    keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <BrandLogo size={72} style={styles.logo} />
                    <View style={styles.iconWrap}>
                        {stage === 'phone' ? (
                            <MessageCircle size={36} color="#25D366" strokeWidth={1.8} />
                        ) : (
                            <ShieldCheck size={36} color="#F4511E" strokeWidth={1.8} />
                        )}
                    </View>

                    <Text style={styles.headline}>
                        {stage === 'phone' ? 'Continue with WhatsApp' : 'Check WhatsApp'}
                    </Text>
                    <Text style={styles.sub}>
                        {stage === 'phone'
                            ? 'Yaar will send a private 6-digit login code to your WhatsApp number.'
                            : `Enter or paste the code sent to ${phoneE164Ref.current}. Yaar continues only after the code appears here.`}
                    </Text>

                    {stage === 'phone' ? (
                        <>
                            <Text style={styles.label}>WhatsApp number</Text>
                            <View style={styles.phoneRow}>
                                <View style={styles.countryCode}><Text style={styles.prefix}>+91</Text></View>
                                <TextInput
                                    mode="outlined"
                                    value={rawPhone}
                                    onChangeText={setRawPhone}
                                    placeholder="98765 43210"
                                    keyboardType="phone-pad"
                                    maxLength={15}
                                    outlineColor={Theme.colors.border.default}
                                    activeOutlineColor={Theme.colors.accent}
                                    textColor={Theme.colors.text.primary}
                                    style={styles.phoneInput}
                                    onFocus={() => revealInput(170)}
                                    autoFocus
                                />
                            </View>
                            <View style={styles.accessNote}>
                                <ShieldCheck size={18} color="#087F8C" />
                                <Text style={styles.accessText}>Buyers start instantly. Supplier access appears automatically for businesses added by Yaar.</Text>
                            </View>
                        </>
                    ) : (
                        <>
                            <TextInput
                                mode="outlined"
                                label="WhatsApp verification code"
                                value={otp}
                                onChangeText={setOtp}
                                placeholder="6-digit code"
                                keyboardType="number-pad"
                                autoComplete="one-time-code"
                                textContentType="oneTimeCode"
                                accessibilityLabel="WhatsApp verification code"
                                maxLength={6}
                                outlineColor={Theme.colors.border.default}
                                activeOutlineColor={Theme.colors.accent}
                                textColor={Theme.colors.text.primary}
                                style={styles.otpInput}
                                contentStyle={styles.otpInputContent}
                                onFocus={() => revealInput(150)}
                                autoFocus
                            />
                            <TouchableRipple
                                accessibilityRole="checkbox"
                                accessibilityLabel="Accept Yaar Privacy Policy and Terms"
                                accessibilityState={{ checked: privacyConsentAccepted }}
                                onPress={() => setPrivacyConsentAccepted(value => !value)}
                                style={[styles.consentRow, privacyConsentAccepted && styles.consentRowChecked]}
                            >
                                <View style={styles.consentContent}>
                                    <Checkbox.Android status={privacyConsentAccepted ? 'checked' : 'unchecked'} color={Theme.colors.primary} uncheckedColor={Theme.colors.text.secondary} />
                                    <Text style={styles.consentText}>
                                        I agree to Yaar&apos;s <Text style={styles.link} onPress={() => Linking.openURL('https://www.yaar.buzz/privacy-policy')}>Privacy Policy</Text> and <Text style={styles.link} onPress={() => Linking.openURL('https://www.yaar.buzz/terms')}>Terms</Text>.
                                    </Text>
                                </View>
                            </TouchableRipple>
                        </>
                    )}

                    <Button
                        mode="contained"
                        buttonColor={Theme.colors.primary}
                        textColor="#FFFFFF"
                        loading={submitting}
                        disabled={submitting || (stage === 'otp' && (!privacyConsentAccepted || !/^\d{6}$/.test(otp.trim())))}
                        onPress={stage === 'phone' ? handleSendOtp : handleVerify}
                        contentStyle={styles.btnContent}
                        labelStyle={styles.btnText}
                        style={styles.btn}
                    >
                        {stage === 'phone' ? 'Send WhatsApp code' : 'Verify and continue'}
                    </Button>

                    {stage === 'otp' && (
                        <Button mode="text" compact onPress={handleSendOtp} disabled={submitting || resendSeconds > 0} style={styles.resend} labelStyle={styles.resendText}>
                            {resendSeconds > 0 ? `Send again in ${resendSeconds}s` : 'Send a new WhatsApp code'}
                        </Button>
                    )}
                </ScrollView>
        </AuthTemplate>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#FFFFFF' },
    flex: { flex: 1 },
    header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
    body: { flexGrow: 1, paddingHorizontal: 28, paddingTop: 24, paddingBottom: 32 },
    logo: { marginBottom: 20 },
    iconWrap: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#EAF8EF',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 28,
    },
    headline: {
        fontFamily: 'System', fontWeight: '700',
        fontSize: 26,
        color: '#15171A',
        marginBottom: 10,
    },
    sub: {
        fontFamily: 'System', fontWeight: '400',
        fontSize: 14,
        color: '#68717D',
        lineHeight: 22,
        marginBottom: 32,
    },
    phoneRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 20,
    },
    countryCode: { height: 56, minWidth: 66, borderWidth: 1, borderColor: Theme.colors.border.default, borderRadius: 8, backgroundColor: Theme.colors.card, alignItems: 'center', justifyContent: 'center' },
    prefix: {
        fontFamily: 'System', fontWeight: '700',
        fontSize: 16,
        color: Theme.colors.text.primary,
    },
    phoneInput: { flex: 1, height: 56, backgroundColor: Theme.colors.card, fontSize: 16 },
    otpInput: { height: 58, backgroundColor: Theme.colors.card, marginBottom: 20 },
    otpInputContent: { textAlign: 'center', fontWeight: '700', letterSpacing: 3 },
    btn: {
        borderRadius: 8,
    },
    btnContent: { minHeight: 54 },
    btnText: {
        fontFamily: 'System', fontWeight: '700',
        fontSize: 16,
        letterSpacing: 0,
    },
    resend: { alignItems: 'center', marginTop: 20 },
    resendText: {
        fontFamily: 'System', fontWeight: '700',
        color: '#68717D',
        fontSize: 13,
    },
    label: {
        color: '#3F4650',
        fontFamily: 'System', fontWeight: '700',
        fontSize: 12,
        marginBottom: 8,
    },
    accessNote: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#CFE8EA',
        backgroundColor: '#F1FAFB',
        padding: 13,
        marginBottom: 24,
    },
    accessText: {
        flex: 1,
        color: '#315D62',
        fontFamily: 'System', fontWeight: '400',
        fontSize: 12,
        lineHeight: 18,
    },
    consentRow: {
        minHeight: 60,
        borderWidth: 1,
        borderColor: '#DDE1E6',
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
        padding: 14,
        marginBottom: 20,
    },
    consentContent: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
    consentRowChecked: {
        borderColor: '#F7B29C',
        backgroundColor: '#FFF7F4',
    },
    consentText: {
        flex: 1,
        color: '#68717D',
        fontFamily: 'System',
        fontWeight: '400',
        fontSize: 12,
        lineHeight: 18,
    },
    link: { color: '#F4511E', fontWeight: '700' },
});
