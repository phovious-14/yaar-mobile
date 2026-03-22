import { Star, User } from 'lucide-react-native';
import React from 'react';
import { Text, View } from 'react-native';

export function RatingSpotlight() {
    return (
        <View style={{
            backgroundColor: '#FF5733', borderRadius: 0, padding: 24,
            borderWidth: 2, borderColor: '#000',
            marginBottom: 16
        }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <View>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 24, textTransform: 'uppercase', fontStyle: 'italic' }}>GLOBAL_RATING</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12 }}>4.9 OUT OF 5</Text>
                    </View>
                </View>
                <View style={{ width: 56, height: 56, borderRadius: 0, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' }}>
                    <Star size={32} color="#FF5733" fill="#FF5733" />
                </View>
            </View>

            <View style={{ paddingTop: 16, borderTopWidth:1, borderTopColor: 'rgba(0,0,0,0.1)' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>// LATEST_FEEDBACK</Text>
                </View>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13, lineHeight: 18, fontStyle: 'italic' }}>
                    "EXCELLENT_SERVICE_NODE. HIGHLY_RECOMMENDED_FOR_INSTANT_DROPS."
                </Text>
            </View>
        </View>
    );
}
