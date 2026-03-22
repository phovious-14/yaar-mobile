import { CheckCircle2, ShieldCheck, UserCheck } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';

export function IdentityActionCard() {
    return (
        <View style={{
            backgroundColor: '#000', borderRadius: 0, padding: 24,
            borderWidth: 2, borderColor: '#000',
            marginBottom: 16
        }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                <View style={{ width: 48, height: 48, borderRadius: 0, backgroundColor: '#FF5733', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' }}>
                    <ShieldCheck size={24} color="#000" />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 20, textTransform: 'uppercase', fontStyle: 'italic' }}>IDENTITY_SECURE</Text>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 10, letterSpacing: 1 }}>VERIFICATION_NODES_ACTIVE</Text>
                </View>
            </View>
            
            <View style={{ height: 2, backgroundColor: '#222', marginBottom: 16 }} />
            
            <View style={{ gap: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <CheckCircle2 size={16} color="#C1FF72" />
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#ddd', fontSize: 12, textTransform: 'uppercase' }}>GOVT_ID_VALIDATED</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <CheckCircle2 size={16} color="#C1FF72" />
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#ddd', fontSize: 12, textTransform: 'uppercase' }}>BIOMETRIC_SYNC_COMPLETE</Text>
                </View>
            </View>
        </View>
    );
}
