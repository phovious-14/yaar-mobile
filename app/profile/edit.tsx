import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Save } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, RefreshControl, ScrollView, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../components/providers/AuthProvider';
import { useToast } from '../../components/providers/ToastProvider';
import { ActionButton, FormField, Screen } from '../../components/work/DesignSystem';
import theme from '../../constants/Theme';
import { useProfile, useUpdateProfile } from '../../hooks/use-profile';

export default function EditProfileScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const profileQuery = useProfile(user?.id);
    const update = useUpdateProfile();
    const [name, setName] = useState('');
    const [businessName, setBusinessName] = useState('');
    const [bio, setBio] = useState('');

    useEffect(() => {
        if (!profileQuery.data) return;
        setName(profileQuery.data.name || '');
        setBusinessName(profileQuery.data.business_name || '');
        setBio(profileQuery.data.bio || '');
    }, [profileQuery.data]);

    const save = async () => {
        if (!user || !name.trim()) {
            showToast({ message: 'Add your name before saving.', type: 'error' });
            return;
        }
        try {
            await update.mutateAsync({ id: user.id, updates: { name: name.trim(), business_name: businessName.trim() || undefined, bio: bio.trim() || undefined } });
            showToast({ message: 'Profile updated.', type: 'success' });
            router.back();
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not update profile', type: 'error' });
        }
    };

    return (
        <Screen>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
                <View style={{ minHeight: 70, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <TouchableOpacity accessibilityLabel="Go back" onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={21} color={theme.colors.text.primary} /></TouchableOpacity>
                    <View><Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.primary, fontSize: 10, textTransform: 'uppercase' }}>Account identity</Text><Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.primary, fontSize: 20 }}>Personal profile</Text></View>
                </View>
                {profileQuery.isLoading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={theme.colors.primary} /></View> : (
                    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                        <ScrollView keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={profileQuery.isRefetching} onRefresh={() => profileQuery.refetch()} tintColor={theme.colors.primary} colors={[theme.colors.primary]} />} contentContainerStyle={{ padding: 20, paddingBottom: 30 }}>
                            <FormField label="Full name" value={name} onChangeText={setName} placeholder="Your name" />
                            <FormField label="Company or organisation" value={businessName} onChangeText={setBusinessName} placeholder="Optional" />
                            <FormField label="WhatsApp number" value={user?.phone || ''} onChangeText={() => undefined} editable={false} helper="Your verified WhatsApp number is the login identity for this account." />
                            <FormField label="About" value={bio} onChangeText={setBio} multiline placeholder="What does your business source or supply?" />
                            <ActionButton icon={Save} label="Save profile" onPress={save} loading={update.isPending} disabled={!name.trim()} />
                        </ScrollView>
                    </KeyboardAvoidingView>
                )}
            </SafeAreaView>
        </Screen>
    );
}
