import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, Camera, Check, Plus, Search, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView,
    Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../components/providers/AuthProvider';
import { ConfirmationModal, ModalType } from '../../components/ui/ConfirmationModal';
import { useTranslation } from '../../components/providers/LanguageProvider';
import { useProfile, useUpdateProfile } from '../../hooks/use-profile';

const ALL_SKILLS = [
    'Plumbing', 'Electric', 'Cleaning', 'Carpentry', 'AC Repair', 'Painting', 'Moving', 'Driver', 'Cook', 'Maid',
    'Babysitter', 'Elderly Care', 'Patient Care', 'Security Guard', 'Labor', 'Car Mech', 'Bike Repair', 'Pest Control',
    'Gardening', 'Landscaping', 'Interior Design', 'Architecture', 'Web Dev', 'Graphic Design', 'Content Writing',
    'SEO', 'Data Entry', 'Virtual Assistant', 'Tutor', 'Music Lesson', 'Fitness Trainer', 'Yoga', 'Photography',
    'Videography', 'Event Planner', 'DJ', 'Makeup Artist', 'Hair Stylist', 'Mehandi', 'Car Wash', 'Home Salon', 'IT Support',
    'Delivery', 'Groceries', 'Medicine', 'Food', 'Ride', 'Keys/Docs', 'Pet Care', 'Laundry', 'Heavy Lifting',
    'Emergency', 'Line Standing', 'Errand', 'Vegetables', 'Fruits', 'Milk/Dairy', 'Pharmacy', 'Bandages',
    'Painkillers', 'Sanitary Pads', 'Diapers', 'Baby Food', 'Water', 'Ice', 'Snacks', 'Coffee', 'Tea',
    'Printing', 'Xerox', 'Cash', 'Fuel', 'Jump Start', 'Towing', 'Locksmith', 'Courier',
    'Study', 'Hangout', 'Travel', 'Gaming', 'Music'
].sort();

export default function EditProfileScreen() {
    const router = useRouter();
    const { user, signInWithGoogle } = useAuth();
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

    const [name, setName] = useState('');
    const [bio, setBio] = useState('');
    const [mobile, setMobile] = useState('');
    const [upiId, setUpiId] = useState('');
    const [gender, setGender] = useState('');
    const [availableFor, setAvailableFor] = useState<string[]>([]);
    const [tagSearch, setTagSearch] = useState('');
    const [avatarUrl, setAvatarUrl] = useState('');
    const [errors, setErrors] = useState<{ name?: string; mobile?: string }>({});

    useEffect(() => {
        if (profile) {
            setName(profile.name || user?.user_metadata?.full_name || '');
            setBio(profile.bio || '');
            setMobile(profile.mobile || '');
            setUpiId(profile.upi_id || '');
            setGender(profile.gender || '');
            setAvailableFor(profile.available_for || []);
            setAvatarUrl(profile.avatar_url || user?.user_metadata?.avatar_url || '');
        }
    }, [profile, user]);

    const validate = () => {
        const newErrors: { name?: string; mobile?: string } = {};
        let isValid = true;
        if (!name.trim()) { newErrors.name = t.editProfile.nameRequired; isValid = false; }
        if (!mobile.trim()) { newErrors.mobile = t.editProfile.mobileRequired; isValid = false; }
        setErrors(newErrors);
        return isValid;
    };

    async function handleSave() {
        if (!user || !validate()) return;
        try {
            await updateMutation.mutateAsync({
                id: user.id,
                updates: { name, bio, mobile, upi_id: upiId, gender, available_for: availableFor }
            });
            showModal({ title: t.common.success, message: t.editProfile.profileUpdated, type: 'success', confirmLabel: t.common.ok, onConfirm: () => { closeModal(); router.back(); } });
        } catch (e: any) {
            showModal({ title: t.common.error, message: e.message || t.editProfile.failedToUpdate, type: 'error', confirmLabel: t.common.ok, onConfirm: closeModal });
        }
    }

    const toggleTag = (tag: string) => {
        if (availableFor.includes(tag)) {
            setAvailableFor(availableFor.filter(t => t !== tag));
        } else if (availableFor.length < 15) {
            setAvailableFor([...availableFor, tag]);
            setTagSearch('');
        }
    };

    const filteredTags = React.useMemo(() => {
        const unselected = ALL_SKILLS.filter(t => !availableFor.includes(t));
        if (!tagSearch.trim()) return unselected.slice(0, 10);
        return unselected.filter(t => t.toLowerCase().includes(tagSearch.toLowerCase())).slice(0, 10);
    }, [availableFor, tagSearch]);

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
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 24, marginLeft: 16 }}>{t.editProfile.title}</Text>
                </View>

                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>

                        {/* Avatar */}
                        <View style={{ alignItems: 'center', marginBottom: 40, marginTop: 10 }}>
                            <TouchableOpacity activeOpacity={0.9} style={{ 
                                width: 120, height: 120, borderRadius: 60, 
                                backgroundColor: '#fff', padding: 4,
                                shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 16, elevation: 5,
                            }}>
                                <Image source={{ uri: avatarUrl || 'https://api.dicebear.com/7.x/avataaars/png?seed=User' }} style={{ width: '100%', height: '100%', borderRadius: 56 }} />
                                <View style={{ position: 'absolute', bottom: 4, right: 4, width: 36, height: 36, borderRadius: 18, backgroundColor: '#111', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff' }}>
                                    <Camera size={16} color="#fff" />
                                </View>
                            </TouchableOpacity>
                        </View>

                        {/* Fields */}
                        <View style={{ gap: 24 }}>
                            <View>
                                <Text style={labelStyle}>{t.editProfile.fullName}</Text>
                                <TextInput
                                    value={name}
                                    onChangeText={(text) => { setName(text); if (errors.name) setErrors({ ...errors, name: undefined }); }}
                                    style={[inputStyle, errors.name && { borderColor: '#ef4444', backgroundColor: '#fef2f2' }]}
                                    placeholder={t.editProfile.namePlaceholder} placeholderTextColor="#9CA3AF"
                                />
                                {errors.name && <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#ef4444', fontSize: 10, marginTop: 4 }}>{errors.name}</Text>}
                            </View>

                            <View>
                                <Text style={labelStyle}>{t.editProfile.aboutYou}</Text>
                                <TextInput
                                    value={bio} onChangeText={setBio}
                                    style={[inputStyle, { height: 120, textAlignVertical: 'top', paddingTop: 16 }]}
                                    placeholder={t.editProfile.bioPlaceholder} placeholderTextColor="#9CA3AF" multiline
                                />
                            </View>

                            <View>
                                <Text style={labelStyle}>{t.editProfile.mobileNumber}</Text>
                                <TextInput
                                    value={mobile}
                                    onChangeText={(text) => { setMobile(text); if (errors.mobile) setErrors({ ...errors, mobile: undefined }); }}
                                    style={[inputStyle, errors.mobile && { borderColor: '#ef4444', backgroundColor: '#fef2f2' }]}
                                    placeholder={t.editProfile.mobilePlaceholder} placeholderTextColor="#9CA3AF" keyboardType="phone-pad"
                                />
                                {errors.mobile && <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#ef4444', fontSize: 10, marginTop: 4 }}>{errors.mobile}</Text>}
                            </View>

                            <View>
                                <Text style={labelStyle}>{t.editProfile.upiIdentifier}</Text>
                                <TextInput value={upiId} onChangeText={setUpiId} style={inputStyle} placeholder={t.editProfile.upiPlaceholder} placeholderTextColor="#9CA3AF" autoCapitalize="none" />
                            </View>

                            <View>
                                <Text style={labelStyle}>{t.editProfile.gender}</Text>
                                <View style={{ flexDirection: 'row', gap: 12 }}>
                                    {[{ key: 'Male', label: t.editProfile.male }, { key: 'Female', label: t.editProfile.female }, { key: 'Other', label: t.editProfile.other }].map(({ key: g, label: gLabel }) => {
                                        const selected = gender === g;
                                        return (
                                            <TouchableOpacity key={g} onPress={() => setGender(g)} style={{
                                                flex: 1, paddingVertical: 14, borderRadius: 16,
                                                backgroundColor: selected ? '#111' : '#F3F4F6', alignItems: 'center',
                                                shadowColor: selected ? '#000' : 'transparent', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: selected ? 2 : 0
                                            }}>
                                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 13, color: selected ? '#fff' : '#6B7280' }}>{gLabel}</Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </View>

                            <View>
                                <Text style={labelStyle}>{t.editProfile.expertiseStack}</Text>
                                {availableFor.length === 0 && (
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 12, color: '#F59E0B', marginBottom: 8 }}>
                                        {t.editProfile.expertiseEmptyWarning}
                                    </Text>
                                )}
                                <View style={{ marginBottom: 16 }}>
                                    {/* Selected Tags */}
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                                        {availableFor.map(tag => (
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
                                        <TextInput placeholder={t.editProfile.searchSkills} placeholderTextColor="#9CA3AF" value={tagSearch} onChangeText={setTagSearch} style={{ flex: 1, fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 14, padding: 0 }} />
                                    </View>

                                    {/* Suggestions Grid */}
                                    {filteredTags.length > 0 && (
                                        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3, maxHeight: 200 }}>
                                            <ScrollView nestedScrollEnabled={true} keyboardShouldPersistTaps="handled">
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
                                            </ScrollView>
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
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 18 }}>{t.editProfile.saveChanges}</Text>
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
