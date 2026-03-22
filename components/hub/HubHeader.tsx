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

    const memberYear = new Date(user.created_at).getFullYear();

    return (
        <View style={{ marginBottom: Theme.spacing[4] }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[2], flex: 1, marginRight: Theme.spacing[2] }}>
                    <Image
                        source={{ uri: user.user_metadata?.avatar_url || `https://api.dicebear.com/7.x/avataaars/png?seed=${user.email || user.id}` }}
                        style={{ width: 44, height: 44, borderRadius: Theme.radius.full, borderWidth: 1, borderColor: Theme.colors.border.default }}
                    />
                    <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Theme.spacing[1] }}>
                            <View style={{ backgroundColor: 'rgba(255,215,0,0.1)', paddingHorizontal: Theme.spacing[1], paddingVertical: Theme.spacing[0.5], borderRadius: Theme.radius.sm, borderWidth: 1, borderColor: 'rgba(255,215,0,0.2)' }}>
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FFD700', fontSize: 10 }}>{profile?.reputation || 0} REP</Text>
                            </View>
                        </View>
                    </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity onPress={() => router.push('/profile/edit')} style={{ padding: 10, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, borderWidth: 1, borderColor: Theme.colors.border.subtle }}>
                        <Edit3 size={18} color="#ddd" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => router.push('/support')} style={{ padding: 10, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, borderWidth: 1, borderColor: Theme.colors.border.subtle }}>
                        <HelpCircle size={18} color="#ddd" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => signOut()} style={{ padding: 10, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, borderWidth: 1, borderColor: Theme.colors.border.subtle }}>
                        <LogOut size={18} color="#ddd" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}
