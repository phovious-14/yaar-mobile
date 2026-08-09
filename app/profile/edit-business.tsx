import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, LocateFixed, Plus, Save, Store, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../components/providers/AuthProvider';
import { useToast } from '../../components/providers/ToastProvider';
import { ActionButton, EmptyState, FormField, Screen } from '../../components/work/DesignSystem';
import theme from '../../constants/Theme';
import { useProfile, useUpdateProfile } from '../../hooks/use-profile';

const SUGGESTED_CATEGORIES = ['Fasteners', 'Hardware', 'Tools', 'Electrical', 'Plumbing', 'Steel', 'Aluminium', 'Brass', 'Plastics', 'Chemicals', 'Packaging', 'Bearings', 'Motors', 'Pumps', 'Machining', 'Fabrication', 'Safety'];

export default function EditBusinessScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const profileQuery = useProfile(user?.id);
    const update = useUpdateProfile();
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [radius, setRadius] = useState('50');
    const [catalog, setCatalog] = useState<string[]>([]);
    const [categoryInput, setCategoryInput] = useState('');
    const [locating, setLocating] = useState(false);

    useEffect(() => {
        if (!profileQuery.data) return;
        setName(profileQuery.data.business_name || '');
        setAddress(profileQuery.data.business_address || '');
        setRadius(String(profileQuery.data.service_radius_km || 50));
        setCatalog(profileQuery.data.catalog || []);
    }, [profileQuery.data]);

    const suggestions = useMemo(() => SUGGESTED_CATEGORIES.filter(item => !catalog.includes(item) && (!categoryInput || item.toLowerCase().includes(categoryInput.toLowerCase()))).slice(0, 6), [catalog, categoryInput]);
    const addCategory = (value: string) => {
        const clean = value.trim();
        if (!clean || catalog.some(item => item.toLowerCase() === clean.toLowerCase()) || catalog.length >= 30) return;
        setCatalog(current => [...current, clean]);
        setCategoryInput('');
    };

    const useLocation = async () => {
        setLocating(true);
        try {
            const permission = await Location.requestForegroundPermissionsAsync();
            if (permission.status !== 'granted') {
                showToast({ message: 'Location permission is needed only to fill your business address.', type: 'info' });
                return;
            }
            const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
            const results = await Location.reverseGeocodeAsync(position.coords);
            const place = results[0];
            if (place) setAddress([place.name, place.street, place.district, place.city, place.region, place.postalCode].filter(Boolean).filter((item, index, list) => list.indexOf(item) === index).join(', '));
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not read current location', type: 'error' });
        } finally {
            setLocating(false);
        }
    };

    const save = async () => {
        const serviceRadius = Number(radius);
        if (!user || !name.trim() || !address.trim() || !catalog.length || !Number.isFinite(serviceRadius) || serviceRadius < 1 || serviceRadius > 500) {
            showToast({ message: 'Add a business name, address, catalog category, and radius from 1 to 500 km.', type: 'error' });
            return;
        }
        try {
            await update.mutateAsync({ id: user.id, updates: { business_name: name.trim(), business_address: address.trim(), service_radius_km: serviceRadius, catalog } });
            showToast({ message: 'Supplier profile updated.', type: 'success' });
            router.back();
        } catch (error: any) {
            showToast({ message: error?.message || 'Could not update supplier profile', type: 'error' });
        }
    };

    if (user?.role !== 'supplier') return <Screen><SafeAreaView style={{ flex: 1 }}><EmptyState icon={Store} title="Supplier profile unavailable" message="This account is currently set up as a buyer." actionLabel="Go back" onAction={() => router.back()} /></SafeAreaView></Screen>;

    return (
        <Screen>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
                <View style={{ minHeight: 70, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 }}><TouchableOpacity accessibilityLabel="Go back" onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><ArrowLeft size={21} color={theme.colors.text.primary} /></TouchableOpacity><View><Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.primary, fontSize: 10, textTransform: 'uppercase' }}>Routing profile</Text><Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.primary, fontSize: 20 }}>Supplier setup</Text></View></View>
                {profileQuery.isLoading ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={theme.colors.primary} /></View> : (
                    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: 30 }}>
                            <View style={{ borderLeftWidth: 2, borderLeftColor: theme.colors.primary, paddingLeft: 13, marginBottom: 20 }}><Text style={{ color: theme.colors.text.primary, fontFamily: 'System', fontWeight: '700', fontSize: 13 }}>Admin-managed profile</Text><Text style={{ color: theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 12, lineHeight: 18, marginTop: 4 }}>Contact Yaar support to change verified business or catalog details.</Text></View>
                            <FormField label="Business name" value={name} onChangeText={setName} placeholder="Registered or trading name" editable={false} />
                            <FormField label="Business address" value={address} onChangeText={setAddress} multiline placeholder="Area, city, and postal code" editable={false} />
                            <View style={{ marginTop: -6, marginBottom: 18 }}><ActionButton icon={LocateFixed} label={locating ? 'Finding location...' : 'Location managed by Yaar'} tone="secondary" onPress={useLocation} loading={locating} disabled /></View>
                            <FormField label="Service radius (km)" value={radius} onChangeText={setRadius} keyboardType="numeric" placeholder="50" helper="Used with your address to route geographically relevant requests." editable={false} />
                            <Text style={{ fontFamily: 'System', fontWeight: '700', color: theme.colors.text.dim, fontSize: 10, textTransform: 'uppercase', marginBottom: 9 }}>Catalog categories</Text>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 12 }}>{catalog.map(item => <TouchableOpacity disabled key={item} onPress={() => setCatalog(current => current.filter(value => value !== item))} style={{ minHeight: 34, borderRadius: 6, paddingHorizontal: 10, backgroundColor: theme.colors.foreground, flexDirection: 'row', alignItems: 'center', gap: 6 }}><Text style={{ color: theme.colors.background, fontFamily: 'System', fontWeight: '700', fontSize: 11 }}>{item}</Text><X size={13} color={theme.colors.background} /></TouchableOpacity>)}</View>
                            <View style={{ height: 48, borderRadius: 8, borderWidth: 1, borderColor: theme.colors.border.default, backgroundColor: theme.colors.elevated, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, marginBottom: 9 }}><TextInput editable={false} value={categoryInput} onChangeText={setCategoryInput} onSubmitEditing={() => addCategory(categoryInput)} placeholder="Catalog managed by Yaar" placeholderTextColor={theme.colors.text.dim} style={{ flex: 1, color: theme.colors.text.muted, fontFamily: 'System', fontWeight: '400', fontSize: 13 }} /><TouchableOpacity disabled accessibilityLabel="Add category" onPress={() => addCategory(categoryInput)}><Plus size={18} color={theme.colors.text.dim} /></TouchableOpacity></View>
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 24 }}>{suggestions.map(item => <TouchableOpacity disabled key={item} onPress={() => addCategory(item)} style={{ minHeight: 34, borderRadius: 6, borderWidth: 1, borderColor: theme.colors.border.default, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 5 }}><Plus size={12} color={theme.colors.text.dim} /><Text style={{ color: theme.colors.text.muted, fontFamily: 'System', fontWeight: '700', fontSize: 11 }}>{item}</Text></TouchableOpacity>)}</View>
                            <ActionButton icon={Save} label="Profile changes require admin" onPress={save} loading={update.isPending} disabled />
                        </ScrollView>
                    </KeyboardAvoidingView>
                )}
            </SafeAreaView>
        </Screen>
    );
}
