import { useRouter } from 'expo-router';
import { ArrowLeft, Phone, ShieldCheck } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../components/providers/AuthProvider';
import { toast } from '../../components/providers/ToastProvider';
import { isValidIndianMobile, normalizePhone } from '../../lib/utils/phone';

type Stage = 'phone' | 'otp';

export default function PhoneAuthScreen() {
    const router = useRouter();
    const { sendPhoneOtp, verifyPhoneOtp } = useAuth();

    const [stage, setStage] = useState<Stage>('phone');
    const [rawPhone, setRawPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const phoneE164Ref = useRef<string | null>(null);

    const handleSendOtp = async () => {
        const normalized = normalizePhone(rawPhone);
        if (!isValidIndianMobile(normalized)) {
            toast.error('Enter a valid 10-digit Indian mobile number');
            return;
        }
        setSubmitting(true);
        const { error } = await sendPhoneOtp(normalized!);
        setSubmitting(false);
        if (error) {
            toast.error(error);
            return;
        }
        phoneE164Ref.current = normalized;
        setStage('otp');
        toast.info(`OTP sent to ${normalized}`);
    };

    const handleVerify = async () => {
        if (otp.trim().length < 4) {
            toast.error('Enter the OTP you received');
            return;
        }
        const phoneE164 = phoneE164Ref.current;
        if (!phoneE164) {
            setStage('phone');
            return;
        }
        setSubmitting(true);
        const { error } = await verifyPhoneOtp(phoneE164, otp.trim());
        setSubmitting(false);
        if (error) {
            toast.error(error);
            return;
        }
        // Session is now set; AuthProvider's onAuthStateChange handles profile + claim.
        router.replace('/(tabs)');
    };

    return (
        <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <View style={styles.header}>
                    <Pressable
                        onPress={() => (stage === 'otp' ? setStage('phone') : router.back())}
                        hitSlop={12}
                    >
                        <ArrowLeft size={24} color="#111" />
                    </Pressable>
                </View>

                <View style={styles.body}>
                    <View style={styles.iconWrap}>
                        {stage === 'phone' ? (
                            <Phone size={36} color="#FF5733" strokeWidth={1.8} />
                        ) : (
                            <ShieldCheck size={36} color="#FF5733" strokeWidth={1.8} />
                        )}
                    </View>

                    <Text style={styles.headline}>
                        {stage === 'phone' ? 'Sign in with phone' : 'Enter the code'}
                    </Text>
                    <Text style={styles.sub}>
                        {stage === 'phone'
                            ? 'We\'ll send a one-time code via SMS to verify your number.'
                            : `Sent to ${phoneE164Ref.current}`}
                    </Text>

                    {stage === 'phone' ? (
                        <View style={styles.inputWrap}>
                            <Text style={styles.prefix}>+91</Text>
                            <TextInput
                                value={rawPhone}
                                onChangeText={setRawPhone}
                                placeholder="98765 43210"
                                placeholderTextColor="#9CA3AF"
                                keyboardType="phone-pad"
                                maxLength={15}
                                style={styles.input}
                                autoFocus
                            />
                        </View>
                    ) : (
                        <View style={styles.inputWrap}>
                            <TextInput
                                value={otp}
                                onChangeText={setOtp}
                                placeholder="6-digit code"
                                placeholderTextColor="#9CA3AF"
                                keyboardType="number-pad"
                                maxLength={6}
                                style={[styles.input, styles.otpInput]}
                                autoFocus
                            />
                        </View>
                    )}

                    <Pressable
                        style={[styles.btn, submitting && styles.btnDisabled]}
                        disabled={submitting}
                        onPress={stage === 'phone' ? handleSendOtp : handleVerify}
                    >
                        {submitting ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.btnText}>
                                {stage === 'phone' ? 'Send code' : 'Verify & continue'}
                            </Text>
                        )}
                    </Pressable>

                    {stage === 'otp' && (
                        <Pressable onPress={handleSendOtp} disabled={submitting} style={styles.resend}>
                            <Text style={styles.resendText}>Resend code</Text>
                        </Pressable>
                    )}
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#fff' },
    flex: { flex: 1 },
    header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
    body: { flex: 1, paddingHorizontal: 28, paddingTop: 40 },
    iconWrap: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: 'rgba(255, 87, 51, 0.08)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 28,
    },
    headline: {
        fontFamily: 'Syne-Bold',
        fontSize: 26,
        color: '#111',
        marginBottom: 10,
    },
    sub: {
        fontFamily: 'SpaceGrotesk-Regular',
        fontSize: 14,
        color: '#6B7280',
        lineHeight: 22,
        marginBottom: 32,
    },
    inputWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 14,
        paddingHorizontal: 16,
        height: 56,
        marginBottom: 20,
    },
    prefix: {
        fontFamily: 'SpaceGrotesk-Bold',
        fontSize: 16,
        color: '#111',
        marginRight: 10,
    },
    input: {
        flex: 1,
        fontFamily: 'SpaceGrotesk-Bold',
        fontSize: 16,
        color: '#111',
    },
    otpInput: { letterSpacing: 6 },
    btn: {
        height: 54,
        backgroundColor: '#FF5733',
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    btnDisabled: { opacity: 0.6 },
    btnText: {
        fontFamily: 'Syne-Bold',
        color: '#fff',
        fontSize: 16,
        letterSpacing: 0.4,
    },
    resend: { alignItems: 'center', marginTop: 20 },
    resendText: {
        fontFamily: 'SpaceGrotesk-Bold',
        color: '#6B7280',
        fontSize: 13,
    },
});
