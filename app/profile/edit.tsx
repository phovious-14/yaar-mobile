import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AlertCircle, ArrowLeft, Camera, Check, Plus, Search, User, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView,
    Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../components/providers/AuthProvider';
import { ConfirmationModal, ModalType } from '../../components/ui/ConfirmationModal';
import { useProfile, useUpdateProfile } from '../../hooks/use-profile';

const ALL_SKILLS = [
    // Work
    'Plumbing', 'Electric', 'Cleaning', 'Carpentry', 'AC Repair', 'Painting', 'Moving', 'Driver', 'Cook', 'Maid',
    'Babysitter', 'Elderly Care', 'Patient Care', 'Security Guard', 'Labor', 'Car Mech', 'Bike Repair', 'Pest Control',
    'Gardening', 'Landscaping', 'Interior Design', 'Architecture', 'Web Dev', 'Graphic Design', 'Content Writing',
    'SEO', 'Data Entry', 'Virtual Assistant', 'Tutor', 'Music Lesson', 'Fitness Trainer', 'Yoga', 'Photography',
    'Videography', 'Event Planner', 'DJ', 'Makeup Artist', 'Hair Stylist', 'Mehandi', 'Car Wash', 'Home Salon', 'IT Support',
    // Instant
    'Delivery', 'Groceries', 'Medicine', 'Food', 'Ride', 'Keys/Docs', 'Pet Care', 'Laundry', 'Heavy Lifting',
    'Emergency', 'Line Standing', 'Errand', 'Vegetables', 'Fruits', 'Milk/Dairy', 'Pharmacy', 'Bandages',
    'Painkillers', 'Sanitary Pads', 'Diapers', 'Baby Food', 'Water', 'Ice', 'Snacks', 'Coffee', 'Tea',
    'Printing', 'Xerox', 'Cash', 'Fuel', 'Jump Start', 'Towing', 'Locksmith', 'Courier',
    // Social
    'Study', 'Hangout', 'Travel', 'Gaming', 'Music'
].sort();

export default function EditProfileScreen() {
    const router = useRouter();
    const { user, signInWithGoogle } = useAuth();
    const { data: profile, isLoading: loading } = useProfile(user?.id || '');
    const updateMutation = useUpdateProfile();

    // Modal state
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

    // Form State
    const [name, setName] = useState('');
    const [bio, setBio] = useState('');
    const [mobile, setMobile] = useState('');
    const [upiId, setUpiId] = useState('');
    const [gender, setGender] = useState('');
    const [availableFor, setAvailableFor] = useState<string[]>([]);
    const [tagSearch, setTagSearch] = useState('');
    const [avatarUrl, setAvatarUrl] = useState('');

    // Validation State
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

        if (!name.trim()) {
            newErrors.name = 'Name is required';
            isValid = false;
        }

        if (!mobile.trim()) {
            newErrors.mobile = 'Mobile number is required';
            isValid = false;
        } else if (!/^\d{10}$/.test(mobile.replace(/\s/g, '').replace('+91', ''))) {
            newErrors.mobile = 'Enter a valid 10-digit mobile number';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    async function handleSave() {
        if (!user) return;

        if (!validate()) {
            // Haptic feedback for error?
            return;
        }

        try {
            await updateMutation.mutateAsync({
                id: user.id,
                updates: {
                    name,
                    bio,
                    mobile,
                    upi_id: upiId,
                    gender,
                    available_for: availableFor,
                }
            });
            showModal({
                title: 'Success!',
                message: 'Profile updated successfully.',
                type: 'success',
                confirmLabel: 'OK',
                onConfirm: () => {
                    closeModal();
                    router.back();
                }
            });
        } catch (e: any) {
            if (e.message === 'RATE_LIMIT_SILENT') return;
            showModal({
                title: 'Error',
                message: e.message || 'Failed to update profile',
                type: 'error',
                confirmLabel: 'OK',
                onConfirm: closeModal
            });
        }
    }

    const toggleTag = (tag: string) => {
        if (availableFor.includes(tag)) {
            setAvailableFor(availableFor.filter(t => t !== tag));
        } else if (availableFor.length < 15) {
            setAvailableFor([...availableFor, tag]);
            setTagSearch(''); // Clear search logic
        }
    };

    const filteredTags = React.useMemo(() => {
        const unselected = ALL_SKILLS.filter(t => !availableFor.includes(t));
        if (!tagSearch.trim()) return unselected;
        return unselected.filter(t => t.toLowerCase().includes(tagSearch.toLowerCase()));
    }, [availableFor, tagSearch]);

    if (loading) {
        return (
            <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator size="small" color="#C1FF72" />
            </View>
        );
    }

    if (!user) {
        return (
            <View style={{ flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
                <StatusBar style="light" />
                <View style={{
                    width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.04)',
                    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
                    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
                }}>
                    <User size={28} color="#666" />
                </View>
                <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 22, textAlign: 'center', marginBottom: 6 }}>Edit Profile</Text>
                <Text style={{ fontFamily: 'Outfit-Regular', color: '#555', fontSize: 13, textAlign: 'center', marginBottom: 28, maxWidth: 260 }}>
                    Sign in to manage your public profile and identity.
                </Text>
                <TouchableOpacity
                    onPress={() => signInWithGoogle()}
                    style={{
                        width: '100%', height: 50, borderRadius: 14,
                        backgroundColor: '#fff', flexDirection: 'row',
                        alignItems: 'center', justifyContent: 'center', gap: 10,
                    }}
                >
                    <Image source={{ uri: "https://www.google.com/favicon.ico" }} style={{ width: 18, height: 18 }} />
                    <Text style={{ fontFamily: 'Outfit-Bold', color: '#000', fontSize: 14 }}>Sign in with Google</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <StatusBar style="light" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>

                {/* Header */}
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14 }}>
                    <TouchableOpacity onPress={() => router.back()} style={{ padding: 4 }}>
                        <ArrowLeft size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 18, marginLeft: 16 }}>Edit Profile</Text>
                </View>

                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{ flex: 1 }}
                >
                    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>

                        {/* Avatar */}
                        <View style={{ alignItems: 'center', marginBottom: 30 }}>
                            <View style={{ width: 100, height: 100, borderRadius: 30, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(255,255,255,0.1)' }}>
                                <Image
                                    source={{ uri: avatarUrl || 'https://api.dicebear.com/7.x/avataaars/png?seed=User' }}
                                    style={{ width: '100%', height: '100%' }}
                                />
                                <View style={{
                                    position: 'absolute', bottom: 0, left: 0, right: 0,
                                    height: 30, backgroundColor: 'rgba(0,0,0,0.6)',
                                    alignItems: 'center', justifyContent: 'center'
                                }}>
                                    <Camera size={14} color="rgba(255,255,255,0.8)" />
                                </View>
                            </View>
                        </View>

                        {/* Fields */}
                        <View style={{ gap: 20 }}>

                            {/* Name */}
                            <View>
                                <Text style={labelStyle}>Full Name</Text>
                                <TextInput
                                    value={name}
                                    onChangeText={(text) => { setName(text); if (errors.name) setErrors({ ...errors, name: undefined }); }}
                                    style={[inputStyle, errors.name && { borderColor: '#FF5733' }]}
                                    placeholder="Enter your name"
                                    placeholderTextColor="#444"
                                />
                                {errors.name && (
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
                                        <AlertCircle size={12} color="#FF5733" />
                                        <Text style={{ fontFamily: 'Outfit-Regular', color: '#FF5733', fontSize: 12 }}>{errors.name}</Text>
                                    </View>
                                )}
                            </View>

                            {/* Bio */}
                            <View>
                                <Text style={labelStyle}>Bio</Text>
                                <TextInput
                                    value={bio}
                                    onChangeText={setBio}
                                    style={[inputStyle, { height: 80, textAlignVertical: 'top', paddingTop: 14 }]}
                                    placeholder="Tell us about yourself..."
                                    placeholderTextColor="#444"
                                    multiline
                                    numberOfLines={3}
                                />
                            </View>

                            {/* Mobile */}
                            <View>
                                <Text style={labelStyle}>Mobile Number</Text>
                                <TextInput
                                    value={mobile}
                                    onChangeText={(text) => { setMobile(text); if (errors.mobile) setErrors({ ...errors, mobile: undefined }); }}
                                    style={[inputStyle, errors.mobile && { borderColor: '#FF5733' }]}
                                    placeholder="+91 00000 00000"
                                    placeholderTextColor="#444"
                                    keyboardType="phone-pad"
                                />
                                {errors.mobile && (
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
                                        <AlertCircle size={12} color="#FF5733" />
                                        <Text style={{ fontFamily: 'Outfit-Regular', color: '#FF5733', fontSize: 12 }}>{errors.mobile}</Text>
                                    </View>
                                )}
                            </View>

                            {/* UPI ID */}
                            <View>
                                <Text style={labelStyle}>UPI ID (for payments)</Text>
                                <TextInput
                                    value={upiId}
                                    onChangeText={setUpiId}
                                    style={inputStyle}
                                    placeholder="user@upi"
                                    placeholderTextColor="#444"
                                    autoCapitalize="none"
                                />
                            </View>

                            {/* Gender */}
                            <View>
                                <Text style={labelStyle}>Gender</Text>
                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                    {['Male', 'Female', 'Other'].map(g => {
                                        const selected = gender === g;
                                        return (
                                            <TouchableOpacity
                                                key={g}
                                                onPress={() => setGender(g)}
                                                style={{
                                                    flex: 1, paddingVertical: 12, borderRadius: 12,
                                                    backgroundColor: selected ? 'rgba(193,255,114,0.1)' : 'rgba(255,255,255,0.03)',
                                                    borderWidth: 1,
                                                    borderColor: selected ? 'rgba(193,255,114,0.3)' : 'rgba(255,255,255,0.06)',
                                                    alignItems: 'center'
                                                }}
                                            >
                                                <Text style={{
                                                    fontFamily: 'SpaceGrotesk-Bold',
                                                    fontSize: 13,
                                                    color: selected ? '#C1FF72' : '#666'
                                                }}>{g}</Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </View>

                            {/* Available For */}
                            {/* Available For - Selective Chip Search */}
                            <View>
                                <Text style={labelStyle}>Expertise & Skills</Text>
                                <View style={{ marginBottom: 16 }}>
                                    {/* Selected Chips */}
                                    {availableFor.length > 0 && (
                                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                                            {availableFor.map(tag => (
                                                <TouchableOpacity
                                                    key={tag}
                                                    onPress={() => toggleTag(tag)}
                                                    style={{
                                                        paddingLeft: 10, paddingRight: 8, paddingVertical: 6,
                                                        borderRadius: 20,
                                                        backgroundColor: 'rgba(193,255,114,0.2)',
                                                        flexDirection: 'row', alignItems: 'center', gap: 4,
                                                        borderWidth: 1, borderColor: 'rgba(193,255,114,0.4)'
                                                    }}
                                                >
                                                    <Text style={{
                                                        fontFamily: 'SpaceGrotesk-Bold',
                                                        fontSize: 10,
                                                        color: '#C1FF72',
                                                        textTransform: 'uppercase',
                                                    }}>{tag}</Text>
                                                    <X size={12} color="#C1FF72" />
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    )}

                                    {/* Search Input */}
                                    <View style={{
                                        flexDirection: 'row', alignItems: 'center',
                                        backgroundColor: 'rgba(255,255,255,0.03)',
                                        borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
                                        borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10,
                                        marginBottom: 10
                                    }}>
                                        <Search size={14} color="#555" style={{ marginRight: 8 }} />
                                        <TextInput
                                            placeholder={availableFor.length === 0 ? "Search skills (e.g. Plumbing)..." : "Add more skills..."}
                                            placeholderTextColor="#444"
                                            value={tagSearch}
                                            onChangeText={setTagSearch}
                                            style={{
                                                flex: 1,
                                                fontFamily: 'Outfit-Regular', color: '#fff', fontSize: 13,
                                                padding: 0
                                            }}
                                        />
                                    </View>

                                    {/* Suggestions - Scrollable Dropdown */}
                                    <ScrollView
                                        style={{
                                            backgroundColor: 'rgba(255,255,255,0.03)',
                                            borderRadius: 12,
                                            borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
                                            maxHeight: 200,
                                        }}
                                        nestedScrollEnabled={true}
                                        keyboardShouldPersistTaps="handled"
                                    >
                                        {filteredTags.length === 0 ? (
                                            <Text style={{
                                                fontFamily: 'Outfit-Regular', color: '#666', fontSize: 12,
                                                padding: 12, textAlign: 'center'
                                            }}>
                                                No skills found for "{tagSearch}"
                                            </Text>
                                        ) : (
                                            filteredTags.map((tag, index) => (
                                                <TouchableOpacity
                                                    key={tag}
                                                    onPress={() => toggleTag(tag)}
                                                    style={{
                                                        paddingHorizontal: 16, paddingVertical: 12,
                                                        borderBottomWidth: index === filteredTags.length - 1 ? 0 : 1,
                                                        borderBottomColor: 'rgba(255,255,255,0.05)',
                                                        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                                                    }}
                                                >
                                                    <Text style={{
                                                        fontFamily: 'SpaceGrotesk-Medium',
                                                        fontSize: 13,
                                                        color: '#ddd',
                                                    }}>{tag}</Text>
                                                    <Plus size={14} color="#666" />
                                                </TouchableOpacity>
                                            ))
                                        )}
                                    </ScrollView>
                                </View>
                            </View>

                        </View>

                    </ScrollView>
                </KeyboardAvoidingView>

                {/* Save Button */}
                <View style={{ padding: 20, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' }}>
                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={updateMutation.isPending}
                        style={{
                            backgroundColor: '#C1FF72',
                            height: 54, borderRadius: 14,
                            alignItems: 'center', justifyContent: 'center',
                            flexDirection: 'row', gap: 8,
                            opacity: updateMutation.isPending ? 0.7 : 1
                        }}
                    >
                        {updateMutation.isPending ? (
                            <ActivityIndicator color="#000" />
                        ) : (
                            <>
                                <Check size={18} color="#000" />
                                <Text style={{ fontFamily: 'Outfit-Bold', color: '#000', fontSize: 16 }}>Save Changes</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>

                <ConfirmationModal
                    isVisible={modalConfig.visible}
                    onClose={closeModal}
                    onConfirm={modalConfig.onConfirm}
                    title={modalConfig.title}
                    message={modalConfig.message}
                    confirmLabel={modalConfig.confirmLabel}
                    type={modalConfig.type}
                />
            </SafeAreaView>
        </View>
    );
}

const labelStyle = {
    fontFamily: 'SpaceGrotesk-Bold',
    color: '#666',
    fontSize: 11,
    textTransform: 'uppercase' as const,
    letterSpacing: 1,
    marginBottom: 8
};

const inputStyle = {
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14,
    fontFamily: 'Outfit-Medium', color: '#fff', fontSize: 15
};
