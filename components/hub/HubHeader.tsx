import { useRouter } from 'expo-router';
import { Edit3, LogOut } from 'lucide-react-native';
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../components/providers/AuthProvider';
import { useProfile } from '../../hooks/use-profile';

export function HubHeader() {
    const router = useRouter();
    const { user, signOut } = useAuth();
    const { data: profile } = useProfile(user?.id);

    if (!user) return null;

    const memberYear = new Date(user.created_at).getFullYear();

    return (
        <View style={{ marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, marginRight: 8 }}>
                    <Image
                        source={{ uri: user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${user.email || user.id}` }}
                        style={{ width: 44, height: 44, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' }}
                    />
                    <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text numberOfLines={1} style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 16, flexShrink: 1 }}>
                                {user.user_metadata?.full_name || 'Nomad'}
                            </Text>
                            <View style={{ backgroundColor: 'rgba(255,215,0,0.1)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(255,215,0,0.2)' }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FFD700', fontSize: 10 }}>{profile?.reputation || 0} REP</Text>
                            </View>
                        </View>
                        <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#666', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 }}>
                            Member Since {memberYear}
                        </Text>
                    </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity onPress={() => router.push('/profile/edit')} style={{ padding: 10, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }}>
                        <Edit3 size={18} color="#888" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => signOut()} style={{ padding: 10, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' }}>
                        <LogOut size={18} color="#888" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}
