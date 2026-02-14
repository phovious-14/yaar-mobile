import { Alert, Linking } from 'react-native';

interface UpiPaymentParams {
    upiId: string;
    amount: number;
    payeeName: string;
    note?: string;
    transactionRef?: string;
}

/**
 * Build a UPI deep link URL.
 * Format: upi://pay?pa={vpa}&pn={name}&am={amount}&cu=INR&tn={note}
 */
export function buildUpiUrl({ upiId, amount, payeeName, note, transactionRef }: UpiPaymentParams): string {
    const params = new URLSearchParams({
        pa: upiId,
        pn: payeeName,
        am: amount.toFixed(2),
        cu: 'INR',
    });

    if (note) params.set('tn', note);
    if (transactionRef) params.set('tr', transactionRef);

    return `upi://pay?${params.toString()}`;
}

/**
 * Open the native UPI app with prefilled payment details.
 * Returns true if the UPI app was opened, false otherwise.
 */
export async function openUpiPayment(params: UpiPaymentParams): Promise<boolean> {
    const url = buildUpiUrl(params);

    try {
        const canOpen = await Linking.canOpenURL(url);
        if (!canOpen) {
            Alert.alert(
                'No UPI App Found',
                'Please install a UPI-enabled app (GPay, PhonePe, Paytm) to make payments.',
                [{ text: 'OK' }]
            );
            return false;
        }

        await Linking.openURL(url);
        return true;
    } catch (error) {
        console.error('Failed to open UPI app:', error);
        Alert.alert('Error', 'Could not open UPI payment app. Please try again.');
        return false;
    }
}

/**
 * Format a UPI ID for display (mask middle part).
 * e.g. "longusername@okaxis" → "long****@okaxis"
 */
export function maskUpiId(upiId: string): string {
    const [name, provider] = upiId.split('@');
    if (!provider || name.length <= 4) return upiId;
    return `${name.slice(0, 4)}****@${provider}`;
}
