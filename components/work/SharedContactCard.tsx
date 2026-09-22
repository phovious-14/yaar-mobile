import { Phone, ShieldCheck } from 'lucide-react-native';
import { Linking, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import Theme from '../../constants/Theme';
import { ActionButton } from './DesignSystem';

function callablePhone(phone: string) {
    const digits = phone.replace(/\D/g, '');
    return phone.trim().startsWith('+') ? `+${digits}` : `+${digits}`;
}

function displayPhone(phone: string) {
    const normalized = callablePhone(phone);
    if (/^\+91\d{10}$/.test(normalized)) {
        return `${normalized.slice(0, 3)} ${normalized.slice(3, 8)} ${normalized.slice(8)}`;
    }
    return normalized;
}

export function SharedContactCard({
    role,
    name,
    businessName,
    phone,
}: {
    role: 'buyer' | 'supplier';
    name?: string | null;
    businessName?: string | null;
    phone: string;
}) {
    const label = role === 'supplier' ? 'Supplier contact' : 'Buyer contact';
    const primaryName = businessName || name || (role === 'supplier' ? 'Selected supplier' : 'Buyer');
    const secondaryName = businessName && name && businessName !== name ? name : null;

    return (
        <View style={{ borderRadius: 8, borderWidth: 1, borderColor: Theme.colors.success, backgroundColor: Theme.colors.card, padding: 16, marginBottom: 24 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 13 }}>
                <View style={{ width: 34, height: 34, borderRadius: 7, backgroundColor: '#EAF7EE', alignItems: 'center', justifyContent: 'center' }}>
                    <ShieldCheck size={18} color={Theme.colors.success} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={{ color: Theme.colors.success, fontFamily: 'System', fontWeight: '700', fontSize: 10, textTransform: 'uppercase' }}>Contact unlocked</Text>
                    <Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 16, marginTop: 2 }}>{label}</Text>
                </View>
            </View>
            <Text style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 15 }}>{primaryName}</Text>
            {secondaryName ? <Text style={{ color: Theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 11, marginTop: 3 }}>{secondaryName}</Text> : null}
            <Text selectable style={{ color: Theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 18, marginTop: 10, marginBottom: 14 }}>{displayPhone(phone)}</Text>
            <ActionButton label={`Call ${role}`} icon={Phone} onPress={() => Linking.openURL(`tel:${callablePhone(phone)}`)} />
            <Text style={{ color: Theme.colors.text.dim, fontFamily: 'System', fontWeight: '400', fontSize: 10, lineHeight: 15, marginTop: 10 }}>Shared only after the buyer accepted this quote. Confirm delivery and payment directly.</Text>
        </View>
    );
}
