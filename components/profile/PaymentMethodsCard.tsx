import { CreditCard, ExternalLink, Plus } from 'lucide-react-native';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

export function PaymentMethodsCard() {
    return (
        <View style={{
            backgroundColor: '#fff', borderRadius: 0, padding: 24,
            borderWidth: 3, borderColor: '#000',
            shadowColor: '#000', shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0
        }}>
            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 20, textTransform: 'uppercase', fontStyle: 'italic', marginBottom: 20 }}>PAYMENT_CHANNELS</Text>
            
            <View style={{ gap: 12 }}>
                <View style={{
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                    padding: 16, backgroundColor: '#f9f9f9', borderWidth: 2, borderColor: '#000'
                }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        <View style={{ width: 32, height: 20, backgroundColor: '#000', borderRadius: 0, alignItems: 'center', justifyContent: 'center' }}>
                            <Text style={{ color: '#fff', fontSize: 6, fontWeight: 'bold' }}>VISA</Text>
                        </View>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13 }}>•••• 4242</Text>
                    </View>
                    <ExternalLink size={14} color="#888" />
                </View>

                <TouchableOpacity style={{
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
                    padding: 16, borderWidth: 2, borderColor: '#000', borderStyle: 'dotted'
                }}>
                    <Plus size={16} color="#000" />
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12, textTransform: 'uppercase' }}>LINK_NEW_NODE</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
