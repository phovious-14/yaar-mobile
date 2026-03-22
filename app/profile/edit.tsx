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
import Theme from '../../constants/Theme';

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
        if (!name.trim()) { newErrors.name = 'Name is required'; isValid = false; }
        if (!mobile.trim()) { newErrors.mobile = 'Mobile is required'; isValid = false; }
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
            showModal({ title: 'SUCCESS', message: 'PROFILE_UPDATED_SYNCED', type: 'success', confirmLabel: 'OK', onConfirm: () => { closeModal(); router.back(); } });
        } catch (e: any) {
            showModal({ title: 'ERROR', message: e.message || 'FAILED_TO_UPDATE', type: 'error', confirmLabel: 'OK', onConfirm: closeModal });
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
            <View style={{ flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
                <ActivityIndicator size="small" color="#000" />
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <View style={{ height: 4, backgroundColor: '#000' }} />
                
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#000' }}>
                    <TouchableOpacity onPress={() => router.back()} style={{ padding: 4 }}>
                        <ArrowLeft size={24} color="#000" />
                    </TouchableOpacity>
                    <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 20, marginLeft: 16, textTransform: 'uppercase', fontStyle: 'italic' }}>EDIT_IDENTITY</Text>
                </View>

                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
                        
                        {/* Avatar */}
                        <View style={{ alignItems: 'center', marginBottom: 30 }}>
                            <View style={{ width: 100, height: 100, borderRadius: 0, overflow: 'hidden', borderWidth: 1, borderColor: '#000', backgroundColor: '#fff' }}>
                                <Image source={{ uri: avatarUrl || 'https://api.dicebear.com/7.x/avataaars/png?seed=User' }} style={{ width: '100%', height: '100%' }} />
                                <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 30, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
                                    <Camera size={14} color="#fff" />
                                </View>
                            </View>
                        </View>

                        {/* Fields */}
                        <View style={{ gap: 24 }}>
                            <View>
                                <Text style={labelStyle}>FULL_NAME</Text>
                                <TextInput
                                    value={name}
                                    onChangeText={(text) => { setName(text); if (errors.name) setErrors({ ...errors, name: undefined }); }}
                                    style={[inputStyle, errors.name && { borderColor: '#FF5733' }]}
                                    placeholder="NODE_NAME" placeholderTextColor="#aaa"
                                />
                                {errors.name && <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 10, marginTop: 4 }}>{errors.name.toUpperCase()}</Text>}
                            </View>

                            <View>
                                <Text style={labelStyle}>BIOGRAPHY_LOG</Text>
                                <TextInput
                                    value={bio} onChangeText={setBio}
                                    style={[inputStyle, { height: 100, textAlignVertical: 'top' }]}
                                    placeholder="SYSTEM_BIO" placeholderTextColor="#aaa" multiline
                                />
                            </View>

                            <View>
                                <Text style={labelStyle}>MOBILE_UID</Text>
                                <TextInput
                                    value={mobile}
                                    onChangeText={(text) => { setMobile(text); if (errors.mobile) setErrors({ ...errors, mobile: undefined }); }}
                                    style={[inputStyle, errors.mobile && { borderColor: '#FF5733' }]}
                                    placeholder="+91 00000 00000" placeholderTextColor="#aaa" keyboardType="phone-pad"
                                />
                            </View>

                            <View>
                                <Text style={labelStyle}>UPI_ENDPOINT</Text>
                                <TextInput value={upiId} onChangeText={setUpiId} style={inputStyle} placeholder="USER@UPI" placeholderTextColor="#aaa" autoCapitalize="none" />
                            </View>

                            <View>
                                <Text style={labelStyle}>GENDER_NODE</Text>
                                <View style={{ flexDirection: 'row', gap: 10 }}>
                                    {['Male', 'Female', 'Other'].map(g => {
                                        const selected = gender === g;
                                        return (
                                            <TouchableOpacity key={g} onPress={() => setGender(g)} style={{
                                                flex: 1, paddingVertical: 12, borderRadius: 0,
                                                backgroundColor: selected ? '#FF5733' : '#fff', borderWidth: 1, borderColor: '#000', alignItems: 'center'
                                            }}>
                                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 13, color: selected ? '#000' : '#000' }}>{g.toUpperCase()}</Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </View>

                            <View>
                                <Text style={labelStyle}>EXPERTISE_STACK</Text>
                                <View style={{ marginBottom: 16 }}>
                                    {/* Selected Tags */}
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                                        {availableFor.map(tag => (
                                            <TouchableOpacity key={tag} onPress={() => toggleTag(tag)} style={{
                                                paddingHorizontal: 10, paddingVertical: 6, borderRadius: 0,
                                                backgroundColor: '#000', flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: '#000'
                                            }}>
                                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 9, color: '#fff', textTransform: 'uppercase' }}>{tag}</Text>
                                                <X size={12} color="#fff" />
                                            </TouchableOpacity>
                                        ))}
                                    </View>

                                    {/* Search */}
                                    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#000', borderRadius: 0, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 10 }}>
                                        <Search size={16} color="#000" style={{ marginRight: 8 }} />
                                        <TextInput placeholder="SEARCH_SKILLS" placeholderTextColor="#aaa" value={tagSearch} onChangeText={setTagSearch} style={{ flex: 1, fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13, padding: 0 }} />
                                    </View>

                                    {/* Suggestions: Flattened */}
                                    <View style={{ backgroundColor: '#fff', borderRadius: 0, borderBottomWidth: 1, borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#000', maxHeight: 200 }}>
                                        <ScrollView nestedScrollEnabled={true} keyboardShouldPersistTaps="handled">
                                            {filteredTags.map((tag, index) => (
                                                <TouchableOpacity key={tag} onPress={() => toggleTag(tag)} style={{
                                                    paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: index === filteredTags.length - 1 ? 0 : 1, borderBottomColor: '#eee',
                                                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                                                }}>
                                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 12, color: '#000', textTransform: 'uppercase' }}>{tag}</Text>
                                                    <Plus size={14} color="#000" />
                                                </TouchableOpacity>
                                            ))}
                                        </ScrollView>
                                    </View>
                                </View>
                            </View>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>

                <View style={{ padding: 20, borderTopWidth: 1, borderTopColor: '#000', backgroundColor: '#fff' }}>
                    <TouchableOpacity
                        onPress={handleSave}
                        disabled={updateMutation.isPending}
                        style={{
                            height: 56, backgroundColor: '#000',
                            alignItems: 'center', justifyContent: 'center',
                            borderWidth: 1, borderColor: '#000',
                        }}
                    >
                        {updateMutation.isPending ? <ActivityIndicator color="#fff" /> : (
                            <>
                                <Check size={20} color="#fff" />
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 18, textTransform: 'uppercase' }}>COMMIT_CHANGES</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>

                <ConfirmationModal isVisible={modalConfig.visible} onClose={closeModal} onConfirm={modalConfig.onConfirm} title={modalConfig.title} message={modalConfig.message} confirmLabel={modalConfig.confirmLabel} type={modalConfig.type} />
            </SafeAreaView>
        </View>
    );
}

const labelStyle = { fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 10, textTransform: 'uppercase' as const, letterSpacing: 2, marginBottom: 8 };
const inputStyle = { backgroundColor: '#fff', borderWidth: 1, borderColor: '#000', borderRadius: 0, paddingHorizontal: 16, paddingVertical: 14, fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 15 };
