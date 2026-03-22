import { Clock, Tag } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';

export function ActivityList() {
    return (
        <View style={{
            backgroundColor: '#fff', borderRadius: 0, padding: 24,
            borderWidth: 3, borderColor: '#000',
            shadowColor: '#000', shadowOffset: { width: 4, height: 4 }, shadowOpacity: 1, shadowRadius: 0
        }}>
            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 20, textTransform: 'uppercase', fontStyle: 'italic', marginBottom: 20 }}>ACTIVITY_LOG</Text>
            
            <View style={{ gap: 16 }}>
                {[
                    { action: 'CREDIT_ADDED', target: 'VAULT_01', time: '2H_AGO', color: '#FF5733' },
                    { action: 'MISSION_ACCEPTED', target: 'DROP_X42', time: '5H_AGO', color: '#000' },
                    { action: 'REPUTATION_GAIN', target: 'GLOBAL_NODE', time: '1D_AGO', color: '#000' },
                ].map((item, i) => (
                    <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        <View style={{ width: 8, height: 8, borderRadius: 0, backgroundColor: item.color }} />
                        <View style={{ flex: 1 }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12, textTransform: 'uppercase' }}>{item.action}</Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 9 }}>{item.target}</Text>
                        </View>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#bbb', fontSize: 9 }}>{item.time}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
}
