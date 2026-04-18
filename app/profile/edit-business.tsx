import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Check, Plus, Search, X, MapPin } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
    Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../components/providers/AuthProvider';
import { useTranslation } from '../../components/providers/LanguageProvider';
import { ConfirmationModal, ModalType } from '../../components/ui/ConfirmationModal';
import { useProfile, useUpdateProfile } from '../../hooks/use-profile';

const ALL_SERVICES = [
    'Plumbing', 'Electric', 'Cleaning', 'Carpentry', 'AC Repair', 'Painting', 'Moving', 'Driver', 'Cook', 'Maid',
    'Babysitter', 'Elderly Care', 'Patient Care', 'Security Guard', 'Labor', 'Car Mech', 'Bike Repair', 'Pest Control',
    'Gardening', 'Landscaping', 'Interior Design', 'Architecture', 'Web Dev', 'Graphic Design', 'Content Writing',
    'SEO', 'Data Entry', 'Virtual Assistant', 'Tutor', 'Music Lesson', 'Fitness Trainer', 'Yoga', 'Photography',
    'Videography', 'Event Planner', 'DJ', 'Makeup Artist', 'Hair Stylist', 'Mehandi', 'Car Wash', 'Home Salon', 'IT Support',
    'Delivery', 'Groceries', 'Medicine', 'Food', 'Ride', 'Keys/Docs', 'Pet Care', 'Laundry', 'Heavy Lifting',
    'Emergency', 'Locksmith', 'Courier', 'Printing', 'Xerox', 'Cash', 'Fuel', 'Jump Start', 'Towing'
].sort();

export default function EditBusinessScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { data: profile, isLoading: loading } = useProfile(user?.id || '');
    const updateMutation = useUpdateProfile();
    const { t } = useTranslation();

    const [modalConfig, setModalConfig] = useState<{
        visible: boolean;
        title: string;
        message: string;
        confirmLabel?: string;
        type: ModalType;
        onConfirm?: () => void;
    }>({
        visible: false,
        title: '',
        message: '',
        type: 'info',
    });

    const showModal = (config: Omit<typeof modalConfig, 'visible'>) => setModalConfig({ ...config, visible: true });
    const closeModal = () => setModalConfig(prev => ({ ...prev, visible: false }));

    const [businessName, setBusinessName] = useState('');
    const [catalog, setCatalog] = useState<string[]>([]);
    const [businessAddress, setBusinessAddress] = useState('');
    const [businessLat, setBusinessLat] = useState<number | undefined>();
    const [businessLng, setBusinessLng] = useState<number | undefined>();
    const [isFetchingLocation, setIsFetchingLocation] = useState(false);
    
    const [tagSearch, setTagSearch] = useState('');
    const [errors, setErrors] = useState<{ businessName?: string; location?: string }>({});

    useEffect(() => {
        if (profile) {
            setBusinessName(profile.business_name || '');
            setCatalog(profile.catalog || profile.available_for || []);
            setBusinessAddress(profile.business_address || '');
            setBusinessLat(profile.business_lat);
            setBusinessLng(profile.business_lng);
        }
    }, [profile]);

    const handleFetchLocation = async () => {
        setIsFetchingLocation(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                showModal({ title: t.editBusiness.permissionDenied, message: t.editBusiness.locationPermissionMsg, type: 'error', confirmLabel: t.common.ok });
                return;
            }
            const location = await Location.getCurrentPositionAsync({});
            setBusinessLat(location.coords.latitude);
            setBusinessLng(location.coords.longitude);
            
            const geocode = await Location.reverseGeocodeAsync({
                latitude: location.coords.latitude,
                longitude: location.coords.longitude
            });
            if (geocode.length > 0) {
                const addr = `${geocode[0].street || ''} ${geocode[0].city || ''} ${geocode[0].region || ''}`.trim();
                setBusinessAddress(addr);
            }
        } catch (e: any) {
            showModal({ title: t.common.error, message: e.message || 'Failed to fetch location', type: 'error', confirmLabel: t.common.ok });
        } finally {
            setIsFetchingLocation(false);
        }
    };

    const validate = () => {
        const newErrors: { businessName?: string; location?: string } = {};
        let isValid = true;
        if (!businessName.trim()) { newErrors.businessName = t.editBusiness.businessNameRequired; isValid = false; }

        if (!businessLat || !businessLng) { newErrors.location = t.editBusiness.locationRequired; isValid = false; }

        setErrors(newErrors);
        return isValid;
    };

    async function handleSave() {
        if (!user || !validate()) return;
        try {
            await updateMutation.mutateAsync({
                id: user.id,
                updates: { 
                    business_name: businessName, 
                    service_radius_km: 5, 
                    catalog: catalog,
                    business_address: businessAddress,
                    business_lat: businessLat,
                    business_lng: businessLng
                }
            });
            showModal({ title: t.common.success, message: t.editBusiness.businessUpdated, type: 'success', confirmLabel: t.common.ok, onConfirm: () => { closeModal(); router.back(); } });
        } catch (e: any) {
            showModal({ title: t.common.error, message: e.message || t.editBusiness.failedToUpdate, type: 'error', confirmLabel: t.common.ok, onConfirm: closeModal });
        }
    }

    const toggleTag = (tag: string) => {
        if (catalog.includes(tag)) {
            setCatalog(catalog.filter(t => t !== tag));
        } else if (catalog.length < 20) {
            setCatalog([...catalog, tag]);
            setTagSearch('');
        }
    };

    const handleAddCustomTag = () => {
        const trimmed = tagSearch.trim();
        if (trimmed && !catalog.includes(trimmed) && catalog.length < 20) {
            setCatalog([...catalog, trimmed]);
            setTagSearch('');
        }
    };

    const filteredTags = React.useMemo(() => {
        const unselected = ALL_SERVICES.filter(t => !catalog.includes(t));
        if (!tagSearch.trim()) return unselected.slice(0, 5);
        return unselected.filter(t => t.toLowerCase().includes(tagSearch.toLowerCase())).slice(0, 5);
    }, [catalog, tagSearch]);

    if (loading) {
        return (
            <View style={{ flex: 1, backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator size="large" color="#111" />
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 }}>
                    <TouchableOpacity onPress={() => router.back()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
                        <ArrowLeft size={20} color="#111" />
                    </TouchableOpacity>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 24, marginLeft: 16 }}>{t.editBusiness.title}</Text>
                </View>

                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>

                        {/* Help Text */}
                        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 24, borderWidth: 1, borderColor: '#F3F4F6' }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 13, lineHeight: 20 }}>
                                {t.editBusiness.helpText}
                            </Text>
                        </View>

                        {/* Fields */}
                        <View style={{ gap: 24 }}>
                            <View>
                                <Text style={labelStyle}>{t.editBusiness.businessName}</Text>
                                <TextInput
                                    value={businessName}
                                    onChangeText={(text) => { setBusinessName(text); if (errors.businessName) setErrors({ ...errors, businessName: undefined }); }}
                                    style={[inputStyle, errors.businessName && { borderColor: '#ef4444', backgroundColor: '#fef2f2' }]}
                                    placeholder={t.editBusiness.businessNamePlaceholder} placeholderTextColor="#9CA3AF"
                                />
                                {errors.businessName && <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#ef4444', fontSize: 10, marginTop: 4 }}>{errors.businessName}</Text>}
                            </View>

                            <View>
                                <Text style={labelStyle}>{t.editBusiness.businessLocation}</Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12 }}>
                                    <TextInput
                                        value={businessAddress}
                                        onChangeText={setBusinessAddress}
                                        style={{ flex: 1, fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 13 }}
                                        placeholder={t.editBusiness.locationPlaceholder} placeholderTextColor="#9CA3AF"
                                        multiline
                                    />
                                    <TouchableOpacity 
                                        style={{ backgroundColor: '#111', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, marginLeft: 12, opacity: isFetchingLocation ? 0.7 : 1 }}
                                        onPress={handleFetchLocation}
                                        disabled={isFetchingLocation}
                                    >
                                        {isFetchingLocation ? <ActivityIndicator size="small" color="#fff" /> : <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 11 }}>{t.editBusiness.useGPS}</Text>}
                                    </TouchableOpacity>
                                </View>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                                    {errors.location ? (
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#ef4444', fontSize: 10 }}>{errors.location}</Text>
                                    ) : (
                                        <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: businessLat ? '#10B981' : '#9CA3AF', fontSize: 10 }}>
                                            {businessLat ? `✔ ${t.editBusiness.latLngCached} (${businessLat.toFixed(4)}, ${businessLng!.toFixed(4)})` : t.editBusiness.requiresGPS}
                                        </Text>
                                    )}
                                </View>
                            </View>

                             <View>
                                <Text style={labelStyle}>{t.editBusiness.serviceCatalog}</Text>
                                {catalog.length === 0 && (
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 12, color: '#F59E0B', marginBottom: 8 }}>
                                        {t.editBusiness.catalogEmptyWarning}
                                    </Text>
                                )}
                                <View style={{ marginBottom: 16 }}>
                                    
                                    {/* Selected Tags */}
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                                        {catalog.map(tag => (
                                            <TouchableOpacity key={tag} onPress={() => toggleTag(tag)} style={{
                                                paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12,
                                                backgroundColor: '#111', flexDirection: 'row', alignItems: 'center', gap: 8,
                                                shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2
                                            }}>
                                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 11, color: '#fff' }}>{tag}</Text>
                                                <X size={14} color="#fff" />
                                            </TouchableOpacity>
                                        ))}
                                    </View>

                                    {/* Search Input */}
                                    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 12 }}>
                                        <Search size={18} color="#9CA3AF" style={{ marginRight: 10 }} />
                                        <TextInput 
                                            placeholder={t.editBusiness.searchOrTypeService}
                                            placeholderTextColor="#9CA3AF" 
                                            value={tagSearch} 
                                            onChangeText={setTagSearch} 
                                            onSubmitEditing={handleAddCustomTag}
                                            returnKeyType="done"
                                            style={{ flex: 1, fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 14, padding: 0 }} 
                                        />
                                        {tagSearch.trim().length > 0 && (
                                            <TouchableOpacity onPress={handleAddCustomTag} style={{ backgroundColor: '#111', padding: 4, borderRadius: 6 }}>
                                                <Plus size={14} color="#fff" />
                                            </TouchableOpacity>
                                        )}
                                    </View>

                                    {/* Suggestions Grid */}
                                    {filteredTags.length > 0 && (
                                        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3 }}>
                                            {filteredTags.map((tag, index) => (
                                                <TouchableOpacity key={tag} onPress={() => toggleTag(tag)} style={{
                                                    paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: index === filteredTags.length - 1 ? 0 : 1, borderBottomColor: '#F3F4F6',
                                                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                                                }}>
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 13, color: '#111' }}>{tag}</Text>
                                                    <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' }}>
                                                        <Plus size={14} color="#111" />
                                                    </View>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    )}
                                </View>
                            </View>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>

                <View style={{ padding: 20, paddingBottom: Platform.OS === 'ios' ? 40 : 20, backgroundColor: 'transparent', position: 'absolute', bottom: 0, left: 0, right: 0 }}>
                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={updateMutation.isPending}
                        activeOpacity={0.8}
                        style={{
                            height: 64, backgroundColor: '#111',
                            borderRadius: 32, flexDirection: 'row',
                            alignItems: 'center', justifyContent: 'center', gap: 12,
                            shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 8
                        }}
                    >
                        {updateMutation.isPending ? <ActivityIndicator color="#fff" /> : (
                            <>
                                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }}>
                                    <Check size={18} color="#fff" />
                                </View>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 18 }}>{t.editBusiness.saveCatalog}</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>

                <ConfirmationModal isVisible={modalConfig.visible} onClose={closeModal} onConfirm={modalConfig.onConfirm} title={modalConfig.title} message={modalConfig.message} confirmLabel={modalConfig.confirmLabel} type={modalConfig.type} />
            </SafeAreaView>
        </View>
    );
}

const labelStyle = { fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 11, textTransform: 'uppercase' as const, letterSpacing: 1.5, marginBottom: 10, marginLeft: 4 };
const inputStyle = { backgroundColor: '#F3F4F6', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 16, fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 15 };
