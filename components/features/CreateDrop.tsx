import DateTimePicker from '@react-native-community/datetimepicker';
import * as Location from 'expo-location';
import { Briefcase, Clock, Heart, MapPin, Sparkles, Zap } from 'lucide-react-native';
import * as React from 'react';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useCreateDrop, useUpdateDrop } from '../../hooks/use-drops';
import { analyzeMission } from '../../lib/api/moderation';
import { formatScheduled } from '../../lib/date-utils';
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
    { id: 'Hire', label: 'Hire', desc: 'Jobs & Positions', icon: Sparkles, color: '#A78BFA' },
    { id: 'Dating', label: 'Dating', desc: 'Meet & Hang out', icon: Heart, color: '#FB7185' },
] as const;

// ─── Tags per type ─────────────────
const TAGS_BY_TYPE: Record<string, string[]> = {
    Work: ['Plumbing', 'Electric', 'Cleaning', 'Moving', 'Painting', 'Carpentry', 'Gardening', 'Repair'],
    Instant: ['Delivery', 'Errand', 'Pet Care', 'Pickup', 'Quick Fix', 'Laundry', 'Groceries', 'Transport'],
    Hire: ['Tech', 'Driving', 'Marketing', 'Cooking', 'Design', 'Writing', 'Teaching', 'Sales'],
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
        } else if (tags.length < 4) {
            setTags([...tags, tag]);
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


    // Reset tags when type changes
    const handleTypeChange = (type: 'Work' | 'Instant' | 'Hire' | 'Dating') => {
        setSelectedType(type);
        setTags([]);
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
            style={{ flex: 1 }}
        >
            <View style={{ flex: 1 }}>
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
                                    gap: 8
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
                                style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 22, minWidth: 60, textAlign: 'right' }}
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
                    placeholder={selectedType === 'Hire' ? 'Role Title' : selectedType === 'Dating' ? 'What are you up for?' : 'What do you need?'}
                    placeholderTextColor="#444"
                    value={title}
                    onChangeText={setTitle}
                    style={{
                        backgroundColor: 'rgba(255,255,255,0.03)',
                        borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10,
                        fontFamily: 'Outfit-Medium', color: '#fff', fontSize: 13,
                        marginBottom: 8,
                    }}
                />

                {/* Description - Reduced minHeight */}
                <TextInput
                    placeholder="Add details, requirements…"
                    placeholderTextColor="#444"
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    style={{
                        backgroundColor: 'rgba(255,255,255,0.03)',
                        borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10,
                        fontFamily: 'Outfit-Regular', color: '#fff', fontSize: 12,
                        minHeight: 50, textAlignVertical: 'top',
                        marginBottom: 8,
                    }}
                />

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
                            style={{
                                flex: 1,
                                fontFamily: 'Outfit-Medium', color: '#fff', fontSize: 12,
                            }}
                        />
                    </View>
                    <TouchableOpacity
                        onPress={handleOpenPicker}
                        style={{
                            flex: 1,
                            backgroundColor: 'rgba(255,255,255,0.03)',
                            borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
                            borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
                            flexDirection: 'row', alignItems: 'center', gap: 8,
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

                {/* Tags - Compact row */}
                <View style={{ marginBottom: 12 }}>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
                        {availableTags.slice(0, 6).map(tag => {
                            const isSelected = tags.includes(tag);
                            return (
                                <TouchableOpacity
                                    key={tag}
                                    onPress={() => toggleTag(tag)}
                                    style={{
                                        paddingHorizontal: 10, paddingVertical: 4,
                                        borderRadius: 6, borderWidth: 1,
                                        backgroundColor: isSelected ? typeConfig.color : 'rgba(255,255,255,0.03)',
                                        borderColor: isSelected ? typeConfig.color : 'rgba(255,255,255,0.06)',
                                    }}
                                >
                                    <Text style={{
                                        fontFamily: 'SpaceGrotesk-Bold',
                                        fontSize: 9,
                                        color: isSelected ? '#000' : '#777',
                                        textTransform: 'uppercase',
                                    }}>{tag}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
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
        </KeyboardAvoidingView >
    );
}
