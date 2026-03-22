import { CreditCard, Wallet } from 'lucide-react-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useProfile } from '../../hooks/use-profile';
import { useAuth } from '../providers/AuthProvider';

export function FinancialCard() {
    const { user } = useAuth();
    const { data: profile } = useProfile(user?.id);

    return (
        <View style={{
            backgroundColor: '#fff', borderRadius: 0, padding: 20,
            borderWidth: 2, borderColor: '#000',
            marginBottom: 24
        }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                <View>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, textTransform: 'uppercase', letterSpacing: 2 }}>VAULT_BALANCE</Text>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 36, marginTop: 4 }}>
                        ₹{(profile?.wallet_balance || 0).toLocaleString('en-IN')}
                    </Text>
                </View>
                <View style={{ width: 44, height: 44, borderRadius: 0, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
                    <Wallet size={20} color="#fff" />
                </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 12 }}>
                <TouchableOpacity style={{
                    flex: 1, backgroundColor: '#000', paddingVertical: 14, alignItems: 'center', borderRadius: 0,
                    borderWidth: 2, borderColor: '#000'
                }}>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 12, textTransform: 'uppercase' }}>WITHDRAW</Text>
                </TouchableOpacity>
                <TouchableOpacity style={{
                    flex: 1, backgroundColor: '#fff', paddingVertical: 14, alignItems: 'center', borderRadius: 0,
                    borderWidth: 2, borderColor: '#000'
                }}>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12, textTransform: 'uppercase' }}>DEPOSIT</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
