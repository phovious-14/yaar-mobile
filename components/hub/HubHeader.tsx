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
                        style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#F3F4F6' }}
                    />
                    <View style={{ flex: 1 }}>
                        <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18 }} numberOfLines={1}>
                            {user.user_metadata?.name || 'User'}
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                            <View style={{ backgroundColor: '#FFF3F0', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 10, letterSpacing: 0.5 }}>{profile?.reputation || 0} REP</Text>
                            </View>
                        </View>
                    </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity 
                        onPress={() => router.push('/profile/edit')} 
                        style={{ 
                            padding: 12, backgroundColor: '#F3F4F6', borderRadius: 14
                        }}
                    >
                        <Edit3 size={18} color="#111" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => router.push('/support')}
                        style={{
                            padding: 12, backgroundColor: '#F3F4F6', borderRadius: 14
                        }}
                    >
                        <HelpCircle size={18} color="#111" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => signOut()}
                        style={{
                            padding: 12, backgroundColor: '#F3F4F6', borderRadius: 14
                        }}
                    >
                        <LogOut size={18} color="#ef4444" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}
