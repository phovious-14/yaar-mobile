import { useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronRight, LogOut, MapPin, User, Shield, Info, Bell, Zap, Briefcase, Store, Crown } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, DeviceEventEmitter, ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../components/providers/AuthProvider';
import { usePurchases } from '../../components/providers/PurchasesProvider';
import { useToast } from '../../components/providers/ToastProvider';
import { useProfile, useUpdateProfile } from '../../hooks/use-profile';
import { seedDrops } from '../../lib/api';
import Theme from '../../constants/Theme';
import PurchasesUI from 'react-native-purchases-ui';
import { Alert } from 'react-native';

export default function SettingsTab() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user, signOut, signInWithGoogle, isLoading } = useAuth();
    const { showToast } = useToast();
    
    const { data: profile } = useProfile(user?.id);
    const updateProfile = useUpdateProfile();

    const [isTrackingEnabled, setIsTrackingEnabled] = useState(false);
    const [isSeeding, setIsSeeding] = useState(false);
    const [isSigningIn, setIsSigningIn] = useState(false);

    // ─── Tracking Preference Logic ─────────────────
    useEffect(() => {
        const checkTrackingStatus = async () => {
            try {
                const storage = await import('@react-native-async-storage/async-storage').then(m => m.default);
                const storedEnabled = await storage.getItem('@yaar_tracking_enabled');
                setIsTrackingEnabled(storedEnabled === 'true');
            } catch (e) {
                console.error('Error checking tracking status', e);
            }
        };
        checkTrackingStatus();
    }, []);

    const toggleTracking = async (value: boolean) => {
        try {
            setIsTrackingEnabled(value);
            const storage = await import('@react-native-async-storage/async-storage').then(m => m.default);
            await storage.setItem('@yaar_tracking_enabled', value ? 'true' : 'false');
            DeviceEventEmitter.emit('yaar_tracking_preference_changed');
            showToast({ 
                message: value ? 'Background monitoring enabled' : 'Background monitoring disabled', 
                type: 'success' 
            });
        } catch (e) {
            console.error('Error saving tracking status', e);
        }
    };

    const handleGoogleSignIn = async () => {
        setIsSigningIn(true);
        try {
            await signInWithGoogle();
        } catch (e) {
            showToast({ message: 'Sign in failed', type: 'error' });
        } finally {
            setIsSigningIn(false);
        }
    };

    // ─── Developer Seed Logic ─────────────────
    const handleSeed = async () => {
        setIsSeeding(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                showToast({ message: 'Location permission needed to seed drops', type: 'error' });
                return;
            }
            const loc = await Location.getCurrentPositionAsync({});
            await seedDrops(loc.coords.latitude, loc.coords.longitude);
            await seedDrops(loc.coords.latitude, loc.coords.longitude);
            showToast({ message: 'Dummy drops added to your current grid!', type: 'success' });
        } catch (e) {
            console.error(e);
            showToast({ message: 'Failed to seed drops', type: 'error' });
        } finally {
            setIsSeeding(false);
        }
    };

    // ─── Business Account Logic ─────────────────
    const isBusiness = profile?.account_type === 'business';

    const toggleBusinessAccount = (value: boolean) => {
        if (!user) return;
        updateProfile.mutate({
            id: user.id,
            updates: { account_type: value ? 'business' : 'personal' }
        }, {
            onSuccess: () => {
                showToast({ message: value ? 'Upgraded to Business Account' : 'Reverted to Personal Account', type: 'success' });
            },
            onError: () => {
                showToast({ message: 'Failed to update account type', type: 'error' });
            }
        });
    };

    const handleSignOut = async () => {
        try {
            await signOut();
            showToast({ message: 'Signed out successfully.', type: 'info' });
            router.replace('/');
        } catch (e) {
            showToast({ message: 'Error signing out', type: 'error' });
        }
    };

    const { isPro } = usePurchases();
 
    const handleManageSubscription = async () => {
        try {
            await PurchasesUI.presentCustomerCenter();
        } catch (error) {
            console.error("Customer Center error:", error);
            Alert.alert("Error", "Could not open subscription management.");
        }
    };
 
    const SettingRow = ({ icon: Icon, label, description, right, onPress, destructive, iconBg, iconColor, labelStyle, descStyle }: any) => (
        <TouchableOpacity 
            activeOpacity={onPress ? 0.7 : 1}
            onPress={onPress}
            style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: description ? 'transparent' : '#F3F4F6'
            }}
        >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                <View style={{ 
                    width: 40, height: 40, borderRadius: 12, 
                    backgroundColor: iconBg || (destructive ? '#FEF2F2' : '#F3F4F6'), 
                    alignItems: 'center', justifyContent: 'center' 
                }}>
                    <Icon size={20} color={iconColor || (destructive ? '#EF4444' : '#111')} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={[{ fontFamily: 'SpaceGrotesk-Bold', color: destructive ? '#EF4444' : '#111', fontSize: 15 }, labelStyle]}>{label}</Text>
                    {description && <Text style={[{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 11, marginTop: 2 }, descStyle]}>{description}</Text>}
                </View>
            </View>
            {right ? right : (onPress ? <ChevronRight size={18} color={labelStyle?.color || "#D1D5DB"} /> : null)}
        </TouchableOpacity>
    );

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                {/* Header (No Back Button in Tab) */}
                <View style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 24 }}>Settings</Text>
                </View>

                <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
                    {isLoading ? (
                        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 100 }}>
                            <ActivityIndicator color={Theme.colors.primary} />
                        </View>
                    ) : !user ? (
                        <View style={{ 
                            backgroundColor: '#111', 
                            borderRadius: 24, 
                            padding: 24, 
                            marginBottom: 32,
                            shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 5
                        }}>
                            <View style={{ width: 50, height: 50, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                                <Zap size={24} color="#FF5733" fill="#FF5733" />
                            </View>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 22, marginBottom: 8 }}>Join the Grid</Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: 'rgba(255,255,255,0.6)', fontSize: 13, marginBottom: 24, lineHeight: 20 }}>
                                Sign in to deploy missions, manage your shop, and track your local impact on Yaar.
                            </Text>
                            
                            <TouchableOpacity
                                onPress={handleGoogleSignIn}
                                disabled={isSigningIn}
                                activeOpacity={0.8}
                                style={{
                                    backgroundColor: '#fff',
                                    height: 56,
                                    borderRadius: 28,
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: 12
                                }}
                            >
                                {isSigningIn ? (
                                    <ActivityIndicator size="small" color="#000" />
                                ) : (
                                    <>
                                        <View style={{ width: 24, height: 24, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
                                            <Text style={{ fontSize: 18, color: '#000' }}>G</Text>
                                        </View>
                                        <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 15 }}>Continue with Google</Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <>
                            {/* Account Section */}
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18, marginBottom: 16, marginTop: 8 }}>Account</Text>
                            <View style={{ backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16, marginBottom: 32, borderWidth: 1, borderColor: '#F3F4F6' }}>
                                <SettingRow 
                                    icon={User} 
                                    label="Edit Profile" 
                                    description="Change your avatar, name, and bio"
                                    onPress={() => router.push('/profile/edit')} 
                                />
                                <SettingRow 
                                    icon={Shield} 
                                    label="Privacy & Security" 
                                    description="Manage your data and visibility"
                                    onPress={() => {}} 
                                />
                                <SettingRow 
                                    icon={LogOut} 
                                    label="Sign Out" 
                                    destructive
                                    onPress={handleSignOut} 
                                />
                            </View>

                            {/* Premium Section (Yaar Pro & Manage) */}
                            {/* 
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18, marginBottom: 16 }}>Premium</Text>
                            <TouchableOpacity 
                                activeOpacity={0.9}
                                onPress={() => router.push('/pro/subscribe' as any)}
                                style={{ 
                                    backgroundColor: '#111', 
                                    borderRadius: 24, 
                                    paddingVertical: 8,
                                    paddingHorizontal: 16, 
                                    marginBottom: 32, 
                                    borderWidth: 1, 
                                    borderColor: '#111',
                                    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 5
                                }}
                            >
                                <SettingRow 
                                    icon={Crown} 
                                    label="Yaar Pro" 
                                    description="Unlock radar boost, priority bidding & more"
                                    onPress={() => router.push('/pro/subscribe' as any)}
                                    labelStyle={{ color: '#fff' }}
                                    descStyle={{ color: 'rgba(255,255,255,0.6)' }}
                                    iconBg="rgba(255,255,255,0.1)"
                                    iconColor="#FFD700"
                                />
                                {isPro && (
                                    <>
                                        <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginLeft: 52 }} />
                                        <SettingRow 
                                            icon={Shield} 
                                            label="Manage Subscription" 
                                            description="Cancel or upgrade your current plan"
                                            onPress={handleManageSubscription}
                                            labelStyle={{ color: '#fff' }}
                                            descStyle={{ color: 'rgba(255,255,255,0.6)' }}
                                            iconBg="rgba(255,255,255,0.1)"
                                            iconColor="#fff"
                                        />
                                    </>
                                )}
                            </TouchableOpacity>
                            */}

                            {/* Business Section */}
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18, marginBottom: 16 }}>Business & Shops</Text>
                            <View style={{ backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16, marginBottom: 32, borderWidth: 1, borderColor: '#F3F4F6' }}>
                                <SettingRow 
                                    icon={Briefcase} 
                                    label="Shop / Business Account" 
                                    description="Receive direct inbound leads for Drops"
                                    right={
                                        <Switch
                                            value={isBusiness}
                                            onValueChange={toggleBusinessAccount}
                                            trackColor={{ false: '#F3F4F6', true: '#111' }}
                                            thumbColor="#fff"
                                            ios_backgroundColor="#F3F4F6"
                                            disabled={updateProfile.isPending}
                                        />
                                    }
                                />
                                {isBusiness && (
                                    <SettingRow 
                                        icon={Store} 
                                        label="Manage Catalog & Radius" 
                                        description="Update what you sell and how far you go"
                                        onPress={() => router.push('/profile/edit-business' as any)} 
                                    />
                                )}
                            </View>

                            {/* Monitoring Section */}
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18, marginBottom: 16 }}>Grid Monitoring</Text>
                            <View style={{ backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16, marginBottom: 32, borderWidth: 1, borderColor: '#F3F4F6' }}>
                                <SettingRow 
                                    icon={Bell} 
                                    label="Background Tracking" 
                                    description="Receive mission alerts when app is closed"
                                    right={
                                        <Switch
                                            value={isTrackingEnabled}
                                            onValueChange={toggleTracking}
                                            trackColor={{ false: '#F3F4F6', true: '#111' }}
                                            thumbColor="#fff"
                                            ios_backgroundColor="#F3F4F6"
                                        />
                                    }
                                />
                            </View>

                            {/* Support Section */}
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 18, marginBottom: 16 }}>Support</Text>
                            <View style={{ backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16, marginBottom: 32, borderWidth: 1, borderColor: '#F3F4F6' }}>
                                <SettingRow 
                                    icon={Info} 
                                    label="Help Center" 
                                    onPress={() => router.push('/support')} 
                                />
                                <SettingRow 
                                    icon={Shield} 
                                    label="Terms of Service" 
                                    onPress={() => {}} 
                                />
                            </View>

                            {/* Developer Options - Only in non-production */}
                            {process.env.EXPO_PUBLIC_ENVIRONMENT !== 'production' ? (
                                <>
                                    <Text style={{ fontFamily: 'Syne-Bold', color: '#6B7280', fontSize: 14, marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>Developer Sandbox</Text>
                                    <View style={{ backgroundColor: '#FAFBFB', borderRadius: 20, paddingHorizontal: 16, marginBottom: 32, borderStyle: 'dashed', borderWidth: 1, borderColor: '#D1D5DB' }}>
                                        <SettingRow 
                                            icon={Zap} 
                                            label="Seed Dummy Drops" 
                                            description="Add simulated missions to your current grid"
                                            right={isSeeding ? <ActivityIndicator size="small" color="#FF5733" /> : null}
                                            onPress={handleSeed} 
                                        />
                                    </View>
                                </>
                            ) : null}
                        </>
                    )}

                    <Text style={{ textAlign: 'center', fontFamily: 'SpaceGrotesk-Bold', color: '#D1D5DB', fontSize: 12, marginTop: 20 }}>Version 1.0.4 (Beta)</Text>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
