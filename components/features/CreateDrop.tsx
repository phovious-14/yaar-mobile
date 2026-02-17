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
import { ConfirmationModal, ModalType } from '../ui/ConfirmationModal';

interface CreateDropProps {
    onClose: () => void;
    initialDrop?: Drop;
}

// ─── Type config ─────────────────
const DROP_TYPES = [
    { id: 'Work', label: 'Work', desc: 'Gigs, Tasks & Bounties', icon: Briefcase, color: '#C1FF72' },
    { id: 'Instant', label: 'Instant', desc: 'Quick help right now', icon: Zap, color: '#FBBF24' },
    // { id: 'Hire', label: 'Hire', desc: 'Jobs & Positions', icon: Sparkles, color: '#A78BFA' },
    // { id: 'Dating', label: 'Dating', desc: 'Meet & Hang out', icon: Heart, color: '#FB7185' },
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
    ],
    Dating: ['Coffee', 'Fitness', 'Study', 'Hangout', 'Travel', 'Gaming', 'Music', 'Food'],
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
        setScheduledAt(new Date(Date.now() + 3600000));
        setTags([]);
        setImageUrl(null);
    };

    const showModal = (config: Omit<typeof modalConfig, 'visible'>) => setModalConfig({ ...config, visible: true });
    const closeModal = () => setModalConfig(prev => ({ ...prev, visible: false }));

    const typeConfig = DROP_TYPES.find(t => t.id === selectedType)!;
    const availableTags = TAGS_BY_TYPE[selectedType] || [];

    const { session } = useAuth();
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
            } else {
                // Should not happen if protected, but good safety
                showModal({ title: 'Auth Error', message: 'You must be signed in.', type: 'error' });
                setIsLoading(false);
                return;
            }

            // 2. Proceed with Create/Update
            let coords = null;
            if (!isEditing) {
                const position = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                });
                coords = position.coords;
            }

            // Upload Image if changed/new
            let finalImageUrl = initialDrop?.image_url || null;

            // If imageUrl is different from initial, or if it's a new drop and we have an image
            if (imageUrl && imageUrl !== initialDrop?.image_url) {
                try {
                    const uploadedUrl = await uploadImage(imageUrl);
                    if (uploadedUrl) finalImageUrl = uploadedUrl;
                } catch (uploadError: any) {
                    console.error("Upload failed:", uploadError);
                    showModal({
                        title: 'Upload Failed',
                        message: 'Failed to upload image. Continuing without it.',
                        type: 'error',
                        confirmLabel: 'OK',
                        onConfirm: () => { } // Just close
                    });
                    // We can choose to return here or continue. Let's continue.
                }
            } else if (!imageUrl) {
                // User removed the image
                finalImageUrl = null;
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
                message: isEditing ? `Drop "${title}" has been updated.` : `Drop "${title}" has been created successfully.`,
                type: 'success',
                confirmLabel: 'GREAT',
                onConfirm: () => {
                    resetForm();
                    closeModal();
                    onClose();
                }
            });
        } catch (error: any) {
            if (error.message === 'RATE_LIMIT_SILENT') return;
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
        } else if (tags.length < 15) { // Increased limit
            setTags([...tags, tag]);
            setTagSearch(''); // Clear search on add
        }
    };

    const onPickerChange = (event: any, selectedDate?: Date) => {
        const currentDate = selectedDate || scheduledAt;
        setShowPicker(Platform.OS === 'ios'); // Keep open on iOS, close on Android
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
        if (!uri) return null;

        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Not authenticated");

            const response = await fetch(uri);
            const arrayBuffer = await response.arrayBuffer();

            const ext = uri.split('.').pop()?.toLowerCase() || 'jpg';
            const fileName = `${user.id}/${Date.now()}.${ext}`;

            const { data, error } = await supabase.storage
                .from('drop-images')
                .upload(fileName, arrayBuffer, {
                    contentType: `image/${ext}`,
                    upsert: true
                });

            if (error) throw error;

            const { data: { publicUrl } } = supabase.storage
                .from('drop-images')
                .getPublicUrl(fileName);

            return publicUrl;
        } catch (e) {
            console.error("Upload error detail:", e);
            throw e;
        }
    };


    const handleTypeChange = (type: 'Work' | 'Instant' | 'Hire' | 'Dating') => {
        setSelectedType(type);
        setTags([]);
        setTagSearch('');
        if (type === 'Instant') {
            setScheduledAt(new Date());
        }
    };

    const filteredTags = React.useMemo(() => {
        const unselected = availableTags.filter(t => !tags.includes(t));
        if (!tagSearch.trim()) return unselected; // Show all (scrollable)
        return unselected.filter(t => t.toLowerCase().includes(tagSearch.toLowerCase())); // Show all matches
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
                <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 18, marginBottom: 2 }}>
                    {isEditing ? 'Edit Drop' : 'New Drop'}
                </Text>
                <Text style={{ fontFamily: 'Outfit-Regular', color: '#666', fontSize: 11, marginBottom: 12 }}>
                    {isEditing ? 'Update the details of your drop' : 'What do you need help with?'}
                </Text>

                {/* Type Selection — 2x2 Grid */}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                    {DROP_TYPES.map(t => {
                        const isActive = selectedType === t.id;
                        return (
                            <TouchableOpacity
                                key={t.id}
                                disabled={isLoading}
                                onPress={() => handleTypeChange(t.id as any)}
                                style={{
                                    width: '48.5%',
                                    paddingVertical: 10,
                                    paddingHorizontal: 8,
                                    borderRadius: 12,
                                    borderWidth: 1,
                                    backgroundColor: isActive ? `${t.color}10` : 'rgba(255,255,255,0.03)',
                                    borderColor: isActive ? `${t.color}40` : 'rgba(255,255,255,0.06)',
                                    alignItems: 'center',
                                    flexDirection: 'row',
                                    gap: 8,
                                    opacity: isLoading ? 0.5 : 1
                                }}
                            >
                                <t.icon size={16} color={isActive ? t.color : '#555'} />
                                <View style={{ flex: 1 }}>
                                    <Text style={{
                                        fontFamily: 'SpaceGrotesk-Bold',
                                        fontSize: 10,
                                        color: isActive ? t.color : '#555',
                                        textTransform: 'uppercase',
                                        letterSpacing: 0.5,
                                    }}>{t.label}</Text>
                                    <Text style={{
                                        fontFamily: 'Outfit-Regular',
                                        fontSize: 7,
                                        color: isActive ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.15)',
                                    }} numberOfLines={1}>{t.desc}</Text>
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Budget Input - Condensed */}
                <View style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    borderRadius: 12, padding: 12,
                    borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
                    marginBottom: 10,
                }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Text style={{
                            fontFamily: 'SpaceGrotesk-Bold',
                            color: '#555',
                            fontSize: 9,
                            textTransform: 'uppercase',
                            letterSpacing: 1,
                        }}>{selectedType === 'Hire' ? 'Salary / Rate' : 'Amount'}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: 'rgba(255,255,255,0.2)', fontSize: 20 }}>₹</Text>
                            <TextInput
                                value={totalBudget}
                                onChangeText={setTotalBudget}
                                placeholder="0"
                                placeholderTextColor="#333"
                                keyboardType="numeric"
                                editable={!isLoading}
                                style={{ fontFamily: 'SpaceGrotesk-Bold', color: isLoading ? '#666' : '#fff', fontSize: 22, minWidth: 60, textAlign: 'right' }}
                            />
                        </View>
                    </View>
                </View>
                {/* Platform Fee Notice - UX Improved */}
                {totalBudget && !isNaN(parseFloat(totalBudget)) && (
                    <View style={{
                        marginTop: 4, marginBottom: 16,
                        marginHorizontal: 4,
                        padding: 12,
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
                        borderRadius: 12,
                    }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                            <Text style={{ fontFamily: 'Outfit-Regular', color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>
                                Total Budget
                            </Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>
                                ₹{parseFloat(totalBudget).toLocaleString()}
                            </Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                            <Text style={{ fontFamily: 'Outfit-Regular', color: '#ff6b6b', fontSize: 12 }}>
                                Platform Fee (20%)
                            </Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Regular', color: '#ff6b6b', fontSize: 12 }}>
                                - ₹{(parseFloat(totalBudget) * 0.2).toFixed(0)}
                            </Text>
                        </View>
                        <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginBottom: 8 }} />
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={{ fontFamily: 'Outfit-Bold', color: '#C1FF72', fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Seeker Receives
                            </Text>
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#C1FF72', fontSize: 16 }}>
                                ₹{(parseFloat(totalBudget) * 0.8).toFixed(0)}
                            </Text>
                        </View>
                    </View>
                )}

                {/* Title */}
                <TextInput
                    placeholder={selectedType === 'Work' ? 'Task Title (e.g., Fix Leaky Tap)' : 'What do you need? (e.g., 2 Litre Coke)'}
                    placeholderTextColor="#444"
                    value={title}
                    onChangeText={setTitle}
                    editable={!isLoading}
                    style={{
                        backgroundColor: 'rgba(255,255,255,0.03)',
                        borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10,
                        fontFamily: 'Outfit-Medium', color: isLoading ? '#888' : '#fff', fontSize: 13,
                        marginBottom: 8,
                        opacity: isLoading ? 0.7 : 1
                    }}
                />

                {/* Description - Reduced minHeight */}
                <TextInput
                    placeholder={selectedType === 'Work' ? "Describe the task, tools needed, and estimated duration..." : "Details, store preference, urgency..."}
                    placeholderTextColor="#444"
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    editable={!isLoading}
                    style={{
                        backgroundColor: 'rgba(255,255,255,0.03)',
                        borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10,
                        fontFamily: 'Outfit-Regular', color: isLoading ? '#888' : '#fff', fontSize: 12,
                        minHeight: 50, textAlignVertical: 'top',
                        marginBottom: 8,
                        opacity: isLoading ? 0.7 : 1
                    }}
                />

                {/* Image Picker */}
                <View style={{ marginBottom: 12 }}>
                    {imageUrl ? (
                        <View style={{
                            height: 160, borderRadius: 12, overflow: 'hidden',
                            borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
                            position: 'relative'
                        }}>
                            <Image source={{ uri: imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                            <TouchableOpacity
                                onPress={() => setImageUrl(null)}
                                style={{
                                    position: 'absolute', top: 10, right: 10,
                                    backgroundColor: 'rgba(0,0,0,0.6)', padding: 8, borderRadius: 20
                                }}
                            >
                                <Trash2 size={16} color="#ef4444" />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity
                            onPress={pickImage}
                            disabled={isLoading}
                            style={{
                                flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
                                paddingVertical: 14, borderRadius: 12,
                                backgroundColor: 'rgba(255,255,255,0.03)',
                                borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
                                borderStyle: 'dashed'
                            }}
                        >
                            <Camera size={18} color="#666" />
                            <Text style={{ fontFamily: 'Outfit-Medium', color: '#888', fontSize: 13 }}>
                                Add Photo (Optional)
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Location & Time Row */}
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
                    <View style={{
                        flex: 1.2,
                        backgroundColor: 'rgba(255,255,255,0.03)',
                        borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
                        flexDirection: 'row', alignItems: 'center', gap: 8,
                    }}>
                        <MapPin size={14} color="#555" />
                        <TextInput
                            placeholder="Location (e.g. Park)"
                            placeholderTextColor="#444"
                            value={locationName}
                            onChangeText={setLocationName}
                            editable={!isLoading}
                            style={{
                                flex: 1,
                                fontFamily: 'Outfit-Medium', color: isLoading ? '#888' : '#fff', fontSize: 12,
                            }}
                        />
                    </View>
                    {selectedType === 'Instant' ? (
                        <View style={{
                            flex: 1,
                            backgroundColor: 'rgba(251, 191, 36, 0.1)',
                            borderWidth: 1, borderColor: 'rgba(251, 191, 36, 0.3)',
                            borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
                            flexDirection: 'row', alignItems: 'center', gap: 8,
                            opacity: isLoading ? 0.5 : 1
                        }}>
                            <Zap size={14} color="#FBBF24" fill="#FBBF24" />
                            <Text style={{
                                flex: 1,
                                fontFamily: 'SpaceGrotesk-Bold', color: '#FBBF24', fontSize: 11,
                                letterSpacing: 0.5
                            }}>
                                ASAP (Now)
                            </Text>
                        </View>
                    ) : (
                        <TouchableOpacity
                            onPress={handleOpenPicker}
                            disabled={isLoading}
                            style={{
                                flex: 1,
                                backgroundColor: 'rgba(255,255,255,0.03)',
                                borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
                                borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
                                flexDirection: 'row', alignItems: 'center', gap: 8,
                                opacity: isLoading ? 0.5 : 1
                            }}
                        >
                            <Clock size={14} color="#555" />
                            <Text style={{
                                flex: 1,
                                fontFamily: 'Outfit-Medium', color: '#fff', fontSize: 11,
                            }}>
                                {formatScheduled(scheduledAt)}
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>

                {showPicker && (
                    <DateTimePicker
                        value={scheduledAt}
                        mode={pickerMode}
                        is24Hour={true}
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={onPickerChange}
                        accentColor={typeConfig.color}
                        textColor="#fff"
                        minimumDate={new Date()}
                    />
                )}

                {/* Tags - Selective Chip Input */}
                <View style={{ marginBottom: 16 }}>
                    {/* Selected Tags Chips */}
                    {tags.length > 0 && (
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
                            {tags.map(tag => (
                                <TouchableOpacity
                                    key={tag}
                                    onPress={() => toggleTag(tag)}
                                    disabled={isLoading}
                                    style={{
                                        paddingLeft: 10, paddingRight: 8, paddingVertical: 6,
                                        borderRadius: 20,
                                        backgroundColor: typeConfig.color,
                                        flexDirection: 'row', alignItems: 'center', gap: 4
                                    }}
                                >
                                    <Text style={{
                                        fontFamily: 'SpaceGrotesk-Bold',
                                        fontSize: 10,
                                        color: '#000',
                                        textTransform: 'uppercase',
                                    }}>{tag}</Text>
                                    <X size={12} color="#000" />
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}

                    {/* Search Input */}
                    <View style={{
                        flexDirection: 'row', alignItems: 'center',
                        backgroundColor: 'rgba(255,255,255,0.03)',
                        borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
                        marginBottom: 10
                    }}>
                        <Search size={14} color="#555" style={{ marginRight: 8 }} />
                        <TextInput
                            placeholder={tags.length === 0 ? `Search ${selectedType} tags...` : "Add more tags..."}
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

                    {/* Suggestions List - Scrollable Dropdown */}
                    <ScrollView
                        style={{
                            backgroundColor: 'rgba(255,255,255,0.03)',
                            borderRadius: 12,
                            borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
                            maxHeight: 200, // Limit height to show ~4-5 rows, scroll for rest
                        }}
                        nestedScrollEnabled={true}
                        keyboardShouldPersistTaps="handled"
                    >
                        {filteredTags.length === 0 ? (
                            <Text style={{
                                fontFamily: 'Outfit-Regular', color: '#666', fontSize: 12,
                                padding: 12, textAlign: 'center'
                            }}>
                                No tags found for "{tagSearch}"
                            </Text>
                        ) : (
                            filteredTags.map((tag, index) => (
                                <TouchableOpacity
                                    key={tag}
                                    onPress={() => toggleTag(tag)}
                                    disabled={isLoading}
                                    style={{
                                        paddingHorizontal: 16, paddingVertical: 12,
                                        borderBottomWidth: index === filteredTags.length - 1 ? 0 : 1,
                                        borderBottomColor: 'rgba(255,255,255,0.05)',
                                        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                                        opacity: isLoading ? 0.5 : 1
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

                {/* Submit - Fixed height */}
                <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={isLoading}
                    activeOpacity={0.8}
                    style={{
                        backgroundColor: typeConfig.color,
                        height: 52,
                        borderRadius: 14,
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'row',
                        gap: 10,
                        shadowColor: typeConfig.color,
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.2,
                        shadowRadius: 6,
                        elevation: 6,
                        opacity: isLoading ? 0.7 : 1,
                    }}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#000" />
                    ) : (
                        <>
                            <Text style={{
                                fontFamily: 'Outfit-Black',
                                color: '#000',
                                fontSize: 15,
                                textTransform: 'uppercase',
                                letterSpacing: 0.5
                            }}>
                                {isEditing ? 'Save Changes' : `Drop ${typeConfig.label}`}
                            </Text>
                            <Zap size={18} color="#000" fill="#000" />
                        </>
                    )}
                </TouchableOpacity>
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
