import DateTimePicker from '@react-native-community/datetimepicker';

import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Briefcase, Camera, Clock, MapPin, Plus, Search, Trash2, X, Zap } from 'lucide-react-native';
import * as React from 'react';
import { useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useCreateDrop, useUpdateDrop } from '../../hooks/use-drops';
import { analyzeMission } from '../../lib/api/moderation';
import { formatScheduled } from '../../lib/date-utils';
import { supabase } from '../../lib/supabase';
import { Drop } from '../../types';
import { useAuth } from '../providers/AuthProvider';
import { useToast } from '../providers/ToastProvider';
import Theme from '../../constants/Theme';
import { ConfirmationModal, ModalType } from '../ui/ConfirmationModal';

interface CreateDropProps {
    onClose: () => void;
    initialDrop?: Drop;
}

// ─── Type config ─────────────────
const DROP_TYPES = [
    { id: 'Work', label: 'Work', desc: 'Gigs, Tasks & Bounties', icon: Briefcase, color: '#000' },
    { id: 'Instant', label: 'Instant', desc: 'Quick help right now', icon: Zap, color: '#FF5733' },
] as const;

// ─── Tags per type ─────────────────
const TAGS_BY_TYPE: Record<string, string[]> = {
    Work: [
        'Plumbing', 'Electric', 'Cleaning', 'Carpentry', 'AC Repair', 'Painting', 'Moving', 'Driver', 'Cook', 'Maid',
        'Babysitter', 'Elderly Care', 'Patient Care', 'Security Guard', 'Labor', 'Car Mech', 'Bike Repair', 'Pest Control',
        'Gardening', 'Landscaping', 'Interior Design', 'Architecture', 'Web Dev', 'Graphic Design', 'Content Writing',
        'SEO', 'Data Entry', 'Virtual Assistant', 'Tutor', 'Music Lesson', 'Fitness Trainer', 'Yoga', 'Photography',
        'Videography', 'Event Planner', 'DJ', 'Makeup Artist', 'Hair Stylist', 'Mehandi', 'Car Wash', 'Home Salon', 'IT Support'
    ],
    Instant: [
        'Delivery', 'Groceries', 'Medicine', 'Food', 'Ride', 'Keys/Docs', 'Pet Care', 'Laundry', 'Heavy Lifting',
        'Emergency', 'Line Standing', 'Errand', 'Vegetables', 'Fruits', 'Milk/Dairy', 'Pharmacy', 'Bandages',
        'Painkillers', 'Sanitary Pads', 'Diapers', 'Baby Food', 'Water', 'Ice', 'Snacks', 'Coffee', 'Tea',
        'Printing', 'Xerox', 'Cash', 'Fuel', 'Jump Start', 'Towing', 'Locksmith', 'Courier'
    ]
};

export function CreateDrop({ onClose, initialDrop }: CreateDropProps) {
    const isEditing = !!initialDrop;

    const [selectedType, setSelectedType] = useState<'Work' | 'Instant' | 'Hire' | 'Dating'>(initialDrop?.type || 'Work');
    const [totalBudget, setTotalBudget] = useState(initialDrop?.bounty?.toString() || '');
    const [title, setTitle] = useState(initialDrop?.title || '');
    const [description, setDescription] = useState(initialDrop?.description || '');
    const [locationName, setLocationName] = useState(initialDrop?.location_name || '');
    const [scheduledAt, setScheduledAt] = useState(initialDrop?.scheduled_at ? new Date(initialDrop.scheduled_at) : new Date(Date.now() + 3600000)); // Default +1hr
    const [showPicker, setShowPicker] = useState(false);
    const [pickerMode, setPickerMode] = useState<'date' | 'time'>('date');
    const [tags, setTags] = useState<string[]>(initialDrop?.tags || []);
    const [tagSearch, setTagSearch] = useState('');
    const [imageUrl, setImageUrl] = useState(initialDrop?.image_url || null);
    const [isLoading, setIsLoading] = useState(false);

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

    const resetForm = () => {
        setSelectedType('Work');
        setTotalBudget('');
        setTitle('');
        setDescription('');
        setLocationName('');
        setScheduledAt(new Date(Date.now() + 3600000));
        setTags([]);
        setImageUrl(null);
    };

    const showModal = (config: Omit<typeof modalConfig, 'visible'>) => setModalConfig({ ...config, visible: true });
    const closeModal = () => setModalConfig(prev => ({ ...prev, visible: false }));

    const typeConfig = DROP_TYPES.find(t => t.id === selectedType)!;
    const availableTags = TAGS_BY_TYPE[selectedType] || [];

    const { session } = useAuth();
    const { showToast } = useToast();
    const createMutation = useCreateDrop();
    const updateMutation = useUpdateDrop();

    const handleSubmit = async () => {
        if (!title.trim() || !totalBudget) {
            showModal({
                title: 'Missing Info',
                message: 'Please add a title and bounty amount.',
                type: 'error',
                confirmLabel: 'OK',
                onConfirm: closeModal
            });
            return;
        }

        setIsLoading(true);
        try {
            // 1. AI Content Moderation
            if (session?.access_token) {
                const moderation = await analyzeMission(title, description, session.access_token);

                if (!moderation.is_safe) {
                    showModal({
                        title: 'Content Rejected',
                        message: `Your drop was flagged as ${moderation.category}.\nReason: ${moderation.reason}`,
                        type: 'error',
                        confirmLabel: 'Edit Content',
                        onConfirm: closeModal
                    });
                    setIsLoading(false);
                    return;
                }
            }

            // 2. Proceed with Create/Update
            let coords = null;
            if (!isEditing) {
                const position = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                });
                coords = position.coords;
            }

            let finalImageUrl = initialDrop?.image_url || null;
            if (imageUrl && imageUrl !== initialDrop?.image_url) {
                try {
                    const uploadedUrl = await uploadImage(imageUrl);
                    if (uploadedUrl) finalImageUrl = uploadedUrl;
                } catch (uploadError: any) {
                    console.error("Upload failed:", uploadError);
                }
            }

            const dropData = {
                title,
                description,
                bounty: parseFloat(totalBudget),
                currency: 'INR',
                type: selectedType,
                tags,
                scheduled_at: scheduledAt.toISOString(),
                location_name: locationName.trim() || 'Current Location',
                location_lat: isEditing ? initialDrop.location_lat : coords?.latitude || 0,
                location_lng: isEditing ? initialDrop.location_lng : coords?.longitude || 0,
                host_id: isEditing ? initialDrop.host_id : '',
                image_url: finalImageUrl || undefined,
            };

            if (isEditing) {
                await updateMutation.mutateAsync({ id: initialDrop.id, data: dropData });
            } else {
                await createMutation.mutateAsync(dropData);
            }

            showModal({
                title: 'Success!',
                message: isEditing ? `Drop "${title}" updated.` : `Drop "${title}" created successfully.`,
                type: 'success',
                confirmLabel: 'GREAT',
                onConfirm: () => {
                    resetForm();
                    closeModal();
                    onClose();
                }
            });
        } catch (error: any) {
            console.error("Drop creation error:", error);
            showModal({
                title: 'Error',
                message: error.message || `Failed to ${isEditing ? 'update' : 'create'} drop`,
                type: 'error',
                confirmLabel: 'OK',
                onConfirm: closeModal
            });
        } finally {
            setIsLoading(false);
        }
    };

    const toggleTag = (tag: string) => {
        if (tags.includes(tag)) {
            setTags(tags.filter(t => t !== tag));
        } else if (tags.length < 15) {
            setTags([...tags, tag]);
            setTagSearch('');
        }
    };

    const onPickerChange = (event: any, selectedDate?: Date) => {
        const currentDate = selectedDate || scheduledAt;
        setShowPicker(Platform.OS === 'ios');
        setScheduledAt(currentDate);

        if (Platform.OS === 'android' && event.type === 'set' && pickerMode === 'date') {
            setPickerMode('time');
            setShowPicker(true);
        }
    };

    const handleOpenPicker = () => {
        setPickerMode('date');
        setShowPicker(true);
    };

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.5,
        });

        if (!result.canceled) {
            setImageUrl(result.assets[0].uri);
        }
    };

    const uploadImage = async (uri: string) => {
        const response = await fetch(uri);
        const arrayBuffer = await response.arrayBuffer();
        const ext = uri.split('.').pop()?.toLowerCase() || 'jpg';
        const fileName = `${session?.user?.id}/${Date.now()}.${ext}`;

        const { data, error } = await supabase.storage
            .from('drop-images')
            .upload(fileName, arrayBuffer, {
                contentType: `image/${ext}`,
                upsert: true
            });

        if (error) throw error;
        const { data: { publicUrl } } = supabase.storage.from('drop-images').getPublicUrl(fileName);
        return publicUrl;
    };

    const handleTypeChange = (type: 'Work' | 'Instant' | 'Hire' | 'Dating') => {
        setSelectedType(type);
        setTags([]);
        setTagSearch('');
    };

    const filteredTags = React.useMemo(() => {
        const unselected = availableTags.filter(t => !tags.includes(t));
        if (!tagSearch.trim()) return unselected;
        return unselected.filter(t => t.toLowerCase().includes(tagSearch.toLowerCase()));
    }, [availableTags, tagSearch, tags]);

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
            style={{ flex: 1 }}
        >
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 150, flexGrow: 1 }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 32, textTransform: 'uppercase', fontStyle: 'italic', marginBottom: 4, letterSpacing: -1 }}>
                    {isEditing ? 'EDIT_DROP' : 'NEW_DROP'}
                </Text>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 11, textTransform: 'uppercase', marginBottom: 32, letterSpacing: 1 }}>
                    {isEditing ? 'UPDATE_GRID_ID' : 'POST_TO_THE_GRID'}
                </Text>

                {/* Type Selection */}
                <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
                    {DROP_TYPES.map(t => {
                        const isActive = selectedType === t.id;
                        return (
                            <TouchableOpacity
                                key={t.id}
                                disabled={isLoading}
                                onPress={() => handleTypeChange(t.id as any)}
                                style={{
                                    flex: 1,
                                    paddingVertical: 16,
                                    paddingHorizontal: 12,
                                    borderRadius: 0,
                                    borderWidth: 1,
                                    backgroundColor: isActive ? t.color : '#fff',
                                    borderColor: '#000',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    opacity: isLoading ? 0.5 : 1,
                                }}
                            >
                                <t.icon size={20} color={isActive ? (t.color === '#000' ? '#fff' : '#000') : '#000'} />
                                <Text style={{
                                    fontFamily: 'SpaceGrotesk-Bold',
                                    fontSize: 10,
                                    color: isActive ? (t.color === '#000' ? '#fff' : '#000') : '#000',
                                    textTransform: 'uppercase',
                                    marginTop: 8,
                                    letterSpacing: 1,
                                }}>{t.label}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Budget Input */}
                <View style={{
                    backgroundColor: '#fff',
                    borderRadius: 0, padding: 24,
                    borderWidth: 1, borderColor: '#000',
                    marginBottom: 24,
                }}>
                        <Text style={{
                            fontFamily: 'SpaceGrotesk-Bold',
                            color: '#888',
                            fontSize: 10,
                            textTransform: 'uppercase',
                            letterSpacing: 2,
                            marginBottom: 4
                        }}>BOUNTY_AMOUNT</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 42, fontStyle: 'italic' }}>₹</Text>
                            <TextInput
                                value={totalBudget}
                                onChangeText={setTotalBudget}
                                placeholder="0"
                                placeholderTextColor="#ccc"
                                keyboardType="numeric"
                                editable={!isLoading}
                                style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 48, flex: 1, marginLeft: 12 }}
                            />
                        </View>
                </View>

                {/* Title */}
                <TextInput
                    placeholder="DROP_TITLE..."
                    placeholderTextColor="#aaa"
                    value={title}
                    onChangeText={setTitle}
                    editable={!isLoading}
                    style={{
                        backgroundColor: '#fff',
                        borderWidth: 1, borderColor: '#000',
                        borderRadius: 0, paddingHorizontal: 20, paddingVertical: 16,
                        fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 16,
                        marginBottom: 16,
                    }}
                />

                {/* Description */}
                <TextInput
                    placeholder="DROP_DESCRIPTION_AND_DETAILS..."
                    placeholderTextColor="#aaa"
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    editable={!isLoading}
                    style={{
                        backgroundColor: '#fff',
                        borderWidth: 1, borderColor: '#000',
                        borderRadius: 0, paddingHorizontal: 20, paddingVertical: 16,
                        fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12,
                        minHeight: 100, textAlignVertical: 'top',
                        marginBottom: 24,
                    }}
                />

                {/* Image Picker */}
                <View style={{ marginBottom: 24 }}>
                    {imageUrl ? (
                        <View style={{
                            height: 200, borderRadius: 0, overflow: 'hidden',
                            borderWidth: 1, borderColor: '#000',
                        }}>
                            <Image source={{ uri: imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                            <TouchableOpacity
                                onPress={() => setImageUrl(null)}
                                style={{
                                    position: 'absolute', top: 12, right: 12,
                                    backgroundColor: '#000', padding: 12, borderWidth: 1, borderColor: '#fff'
                                }}
                            >
                                <Trash2 size={20} color="#FF5733" />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity
                            onPress={pickImage}
                            disabled={isLoading}
                            style={{
                                flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12,
                                paddingVertical: 24, borderRadius: 0,
                                backgroundColor: '#fff',
                                borderWidth: 1, borderColor: '#000',
                                borderStyle: 'dashed'
                            }}
                        >
                            <Camera size={24} color="#000" />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
                                ADD_VISUAL_REF
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Location & Time */}
                <View style={{ flexDirection: 'row', gap: 12, marginBottom: 32 }}>
                    <View style={{
                        flex: 1,
                        backgroundColor: '#fff',
                        borderWidth: 1, borderColor: '#000',
                        borderRadius: 0, paddingHorizontal: 16, paddingVertical: 12,
                        flexDirection: 'row', alignItems: 'center', gap: 10,
                    }}>
                        <MapPin size={18} color="#000" />
                        <TextInput
                            placeholder="LOCATION_REF"
                            placeholderTextColor="#ccc"
                            value={locationName}
                            onChangeText={setLocationName}
                            editable={!isLoading}
                            style={{
                                flex: 1,
                                fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 11,
                            }}
                        />
                    </View>
                    <TouchableOpacity
                        onPress={handleOpenPicker}
                        disabled={isLoading || selectedType === 'Instant'}
                        style={{
                            flex: 0.8,
                            backgroundColor: selectedType === 'Instant' ? '#FF5733' : '#fff',
                            borderWidth: 1, borderColor: '#000',
                            borderRadius: 0, paddingHorizontal: 16, paddingVertical: 12,
                            flexDirection: 'row', alignItems: 'center', gap: 10,
                        }}
                    >
                        {selectedType === 'Instant' ? <Zap size={18} color="#000" fill="#000" /> : <Clock size={14} color="#000" />}
                        <Text style={{
                            flex: 1,
                            fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 10,
                            textTransform: 'uppercase'
                        }}>
                            {selectedType === 'Instant' ? 'ASAP_GRID' : formatScheduled(scheduledAt)}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={isLoading}
                    style={{
                        backgroundColor: '#000',
                        height: 72,
                        borderRadius: 0,
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'row',
                        gap: 16,
                        borderWidth: 1,
                        borderColor: '#000',
                        marginTop: 12,
                    }}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Text style={{
                                fontFamily: 'Syne-Bold',
                                color: '#fff',
                                fontSize: 18,
                                textTransform: 'uppercase',
                                fontStyle: 'italic',
                                letterSpacing: 2
                            }}>{isEditing ? 'COMMIT_CHANGES' : 'PUBLISH_TO_GRID'}</Text>
                            <Zap size={24} color="#FF5733" fill="#FF5733" />
                        </>
                    )}
                </TouchableOpacity>

                {showPicker && (
                    <DateTimePicker
                        value={scheduledAt}
                        mode={pickerMode}
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={onPickerChange}
                        minimumDate={new Date()}
                    />
                )}
            </ScrollView>

            <ConfirmationModal
                isVisible={modalConfig.visible}
                onClose={closeModal}
                onConfirm={modalConfig.onConfirm}
                title={modalConfig.title}
                message={modalConfig.message}
                confirmLabel={modalConfig.confirmLabel}
                type={modalConfig.type}
            />
        </KeyboardAvoidingView >
    );
}
