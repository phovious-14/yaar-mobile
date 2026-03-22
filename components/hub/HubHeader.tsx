import { useRouter } from 'expo-router';
import { Edit3, HelpCircle, LogOut } from 'lucide-react-native';
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import Theme from '../../constants/Theme';
import { useAuth } from '../providers/AuthProvider';
import { useProfile } from '../../hooks/use-profile';

export function HubHeader() {
    const router = useRouter();
    const { user, signOut } = useAuth();
    const { data: profile } = useProfile(user?.id);

    if (!user) return null;

    return (
        <View style={{ marginBottom: 24 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, marginRight: 12 }}>
                    <Image
                        source={{ uri: user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${user.email || user.id}` }}
                        style={{ width: 52, height: 52, borderRadius: 0, borderWidth: 1, borderColor: '#000' }}
                    />
                    <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 20, textTransform: 'uppercase', fontStyle: 'italic' }} numberOfLines={1}>
                            {user.user_metadata?.name || 'ANON_USER'}
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 10, letterSpacing: 1 }}>{profile?.reputation || 0} REP</Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 10, letterSpacing: 1 }}>/ LVL 1</Text>
                        </View>
                    </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity 
                        onPress={() => router.push('/profile/edit')} 
                        style={{ 
                            padding: 10, backgroundColor: '#fff', borderRadius: 0, borderWidth: 1, borderColor: '#000'
                        }}
                    >
                        <Edit3 size={18} color="#000" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => router.push('/support')}
                        style={{
                            padding: 10, backgroundColor: '#fff', borderRadius: 0, borderWidth: 1, borderColor: '#000'
                        }}
                    >
                        <HelpCircle size={18} color="#000" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => signOut()}
                        style={{
                            paddingHorizontal: 16, paddingVertical: 10, borderRadius: 0,
                            backgroundColor: '#FF5733',
                            borderWidth: 1, borderColor: '#000',
                        }}
                    >
                        <LogOut size={18} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}
