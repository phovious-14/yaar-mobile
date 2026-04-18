import DateTimePicker from '@react-native-community/datetimepicker';

import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Camera, Clock, MapPin, Trash2, Zap, Mic } from 'lucide-react-native';
import * as React from 'react';
import { useState, useRef, useEffect } from 'react';
import { ActivityIndicator, Animated, Easing, Image, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useCreateDrop, useUpdateDrop } from '../../hooks/use-drops';
import { analyzeMission, estimateBounty, transcribeAudio } from '../../lib/api/moderation';
import { Audio } from 'expo-av';
import { formatScheduled } from '../../lib/date-utils';
import { supabase } from '../../lib/supabase';
import { Drop } from '../../types';
import { useAuth } from '../providers/AuthProvider';
import { useTranslation } from '../providers/LanguageProvider';
import { useToast } from '../providers/ToastProvider';
import { ConfirmationModal, ModalType } from '../ui/ConfirmationModal';

interface CreateDropProps {
    onClose: () => void;
    initialDrop?: Drop;
}

export function CreateDrop({ onClose, initialDrop }: CreateDropProps) {
    const isEditing = !!initialDrop;

    const [totalBudget, setTotalBudget] = useState(initialDrop?.bounty?.toString() || '');
    const [title, setTitle] = useState(initialDrop?.title || '');
    const [description, setDescription] = useState(initialDrop?.description || '');
    const [locationName, setLocationName] = useState(initialDrop?.location_name || '');
    const [scheduledAt, setScheduledAt] = useState(initialDrop?.scheduled_at ? new Date(initialDrop.scheduled_at) : new Date(Date.now() + 3600000)); // Default +1hr
    const [showPicker, setShowPicker] = useState(false);
    const [pickerMode, setPickerMode] = useState<'date' | 'time'>('date');
    const [imageUrl, setImageUrl] = useState(initialDrop?.image_url || null);
    const [isLoading, setIsLoading] = useState(false);
    const [isEstimatingBounty, setIsEstimatingBounty] = useState(false);
    
    // Voice & Location state
    const [recording, setRecording] = useState<Audio.Recording | null>(null);
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [locationCoords, setLocationCoords] = useState<{lat: number, lng: number} | null>(
        (initialDrop && initialDrop.location_lat !== undefined && initialDrop.location_lng !== undefined) 
        ? {lat: initialDrop.location_lat, lng: initialDrop.location_lng} : null
    );
    const hasSpoken = useRef(false);

    const pulseAnim = useRef(new Animated.Value(1)).current;
    useEffect(() => {
        if (recording) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1.2, duration: 400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
                    Animated.timing(pulseAnim, { toValue: 1, duration: 400, easing: Easing.inOut(Easing.ease), useNativeDriver: true })
                ])
            ).start();
        } else {
            pulseAnim.setValue(1);
        }
    }, [recording]);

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
        setTotalBudget('');
        setTitle('');
        setDescription('');
        setLocationName('');
        setScheduledAt(new Date(Date.now() + 3600000));
        setImageUrl(null);
    };

    const showModal = (config: Omit<typeof modalConfig, 'visible'>) => setModalConfig({ ...config, visible: true });
    const closeModal = () => setModalConfig(prev => ({ ...prev, visible: false }));

    const { session } = useAuth();
    const { t } = useTranslation();
    const { showToast } = useToast();
    const createMutation = useCreateDrop();
    const updateMutation = useUpdateDrop();

    const handleEstimateBounty = async () => {
        if (!title.trim() || !description.trim()) {
            showModal({
                title: t.create.needDetails,
                message: t.create.needDetailsMsg,
                type: 'info',
                confirmLabel: t.common.ok,
                onConfirm: closeModal
            });
            return;
        }

        setIsEstimatingBounty(true);
        try {
            if (!session?.access_token) throw new Error('Not authenticated');
            const result = await estimateBounty(title, description, session.access_token);
            setTotalBudget(result.suggested_bounty.toString());
            showModal({
                title: t.create.aiEstimateLoaded,
                message: `Suggested: ₹${result.suggested_bounty}\nReason: ${result.reasoning}`,
                type: 'success',
                confirmLabel: 'APPLY',
                onConfirm: closeModal
            });
        } catch (error: any) {
            console.error('Estimate bounty error:', error);
            showModal({
                title: t.create.estimateFailed,
                message: t.create.estimateFailedMsg,
                type: 'error',
                confirmLabel: t.common.ok,
                onConfirm: closeModal
            });
        } finally {
            setIsEstimatingBounty(false);
        }
    };

    const silenceTimer = useRef<NodeJS.Timeout | null>(null);

    const clearSilenceTimer = () => {
        if (silenceTimer.current) {
            clearTimeout(silenceTimer.current);
            silenceTimer.current = null;
        }
    };

    const startRecording = async () => {
        try {
            hasSpoken.current = false;
            console.log('Requesting mic permissions...');
            const perm = await Audio.requestPermissionsAsync();
            if (perm.status === 'granted') {
                await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
                const { recording: newRecording } = await Audio.Recording.createAsync({
                    ...Audio.RecordingOptionsPresets.HIGH_QUALITY,
                    isMeteringEnabled: true,
                });
                
                newRecording.setProgressUpdateInterval(200);
                newRecording.setOnRecordingStatusUpdate((status) => {
                    if (status.isRecording) {
                        const db = status.metering ?? -160;
                        if (db > -40) {
                            hasSpoken.current = true;
                        }
                        
                        if (db < -45) {
                            if (!silenceTimer.current) {
                                silenceTimer.current = setTimeout(() => {
                                    console.log('Silence detected! Auto-stopping...');
                                    stopRecording(newRecording);
                                }, 3000);
                            }
                        } else {
                            clearSilenceTimer();
                        }
                    }
                });

                setRecording(newRecording);
            } else {
                showModal({ title: t.create.permissionDenied, message: t.create.micAccess, type: 'error', confirmLabel: t.common.ok, onConfirm: closeModal });
            }
        } catch (err: any) {
            console.error('Failed to start recording', err);
            showModal({ title: t.create.hardwareError, message: `Could not start mic: ${err.message}`, type: 'error', confirmLabel: t.common.ok, onConfirm: closeModal });
        }
    };

    const stopRecording = async (activeRec: Audio.Recording | null = null) => {
        const recToStop = activeRec || recording;
        if (!recToStop) return;
        
        clearSilenceTimer();
        setRecording(null);
        
        try {
            const status = await recToStop.stopAndUnloadAsync();
            const uri = recToStop.getURI();
            
            // Check if user actually spoke or if recording is too short
            const duration = status.durationMillis || 0;
            if (!hasSpoken.current || duration < 800) {
                console.log('No speech detected or recording too short. Skipping API.');
                return;
            }

            if (uri && session?.access_token) {
                setIsTranscribing(true);
                const result = await transcribeAudio(uri, session.access_token);
                
                if (!result.title?.trim() || !result.description?.trim()) {
                    showModal({ title: t.create.nothingHeard, message: t.create.nothingHeardMsg, type: 'info', confirmLabel: t.common.retry, onConfirm: closeModal });
                } else {
                    setTitle(result.title);
                    setDescription(result.description);
                    showModal({ title: t.create.magicTranscribed, message: t.create.voiceProcessed, type: 'success', confirmLabel: 'GREAT', onConfirm: closeModal });
                }
            }
        } catch (err: any) {
            console.error('Failed to stop recording', err);
            showModal({ title: t.create.transcriptionError, message: `Could not process audio: ${err.message}`, type: 'error', confirmLabel: t.common.ok, onConfirm: closeModal });
        } finally {
            setIsTranscribing(false);
        }
    };

    const toggleMicrophone = () => {
        if (recording) stopRecording();
        else startRecording();
    };

    const handleSubmit = async () => {
        if (!title.trim() || !totalBudget) {
            showModal({
                title: t.create.missingInfo,
                message: t.create.missingInfoMsg,
                type: 'error',
                confirmLabel: t.common.ok,
                onConfirm: closeModal
            });
            return;
        }

        setIsLoading(true);
        try {
            // 1. AI Content Moderation & Intent Extraction
            let aiMetadata: any = null;
            if (session?.access_token) {
                const moderation = await analyzeMission(title, description, session.access_token);

                if (!moderation.is_safe) {
                    showModal({
                        title: t.create.contentRejected,
                        message: `Your drop was flagged as ${moderation.category}.\nReason: ${moderation.reason}`,
                        type: 'error',
                        confirmLabel: t.common.edit,
                        onConfirm: closeModal
                    });
                    setIsLoading(false);
                    return;
                }
                aiMetadata = moderation;
            }

            // 2. Proceed with Create/Update
            let finalLat = locationCoords?.lat || initialDrop?.location_lat || 0;
            let finalLng = locationCoords?.lng || initialDrop?.location_lng || 0;
            if (!locationCoords && !isEditing) {
                const position = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                });
                finalLat = position.coords.latitude;
                finalLng = position.coords.longitude;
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
                type: isEditing ? initialDrop.type : (aiMetadata?.urgency_level === 'High' ? 'Instant' : 'Work'), // Legacy DB schema fallback
                tags: aiMetadata?.skills_required || (isEditing ? initialDrop.tags : []), // Legacy schema sync
                scheduled_at: scheduledAt.toISOString(),
                location_name: locationName.trim() || 'Current Location',
                location_lat: finalLat,
                location_lng: finalLng,
                host_id: isEditing ? initialDrop.host_id : '',
                image_url: finalImageUrl || undefined,
                ...(aiMetadata && {
                    dynamic_category: aiMetadata.dynamic_category,
                    skills_required: aiMetadata.skills_required,
                    hard_constraints: aiMetadata.hard_constraints,
                    urgency_level: aiMetadata.urgency_level,
                    vector_embedding: aiMetadata.vector_embedding,
                })
            } as any;

            if (isEditing) {
                await updateMutation.mutateAsync({ id: initialDrop.id, data: dropData });
            } else {
                await createMutation.mutateAsync(dropData);
            }

            showModal({
                title: t.common.success + '!',
                message: isEditing ? t.create.dropUpdated.replace('{{title}}', title) : t.create.dropCreated.replace('{{title}}', title),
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
                title: t.common.error,
                message: error.message || `Failed to ${isEditing ? 'update' : 'create'} drop`,
                type: 'error',
                confirmLabel: t.common.ok,
                onConfirm: closeModal
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Tags are now dynamically generated by AI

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




    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
            style={{ flex: 1 }}
        >
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 150, paddingHorizontal: 2, flexGrow: 1 }}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 26, marginBottom: 4 }}>
                    {isEditing ? t.create.editMission : t.create.newMission}
                </Text>
                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', fontSize: 13, marginBottom: 24 }}>
                    {isEditing ? t.create.editMissionDesc : t.create.newMissionDesc}
                </Text>

                {/* Budget Input: Lifted Card */}
                <View style={{
                    backgroundColor: '#fff',
                    borderRadius: 20, padding: 20,
                    marginBottom: 16,
                    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 3
                }}>
                        <Text style={{
                            fontFamily: 'SpaceGrotesk-Bold',
                            color: '#9CA3AF',
                            fontSize: 10,
                            textTransform: 'uppercase',
                            letterSpacing: 1,
                            marginBottom: 8
                        }}>{t.create.bountyAmount}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', flex: 1 }}>
                                <Text style={{ fontFamily: 'Syne-Bold', color: '#111', fontSize: 32 }}>₹</Text>
                                <TextInput
                                    value={totalBudget}
                                    onChangeText={setTotalBudget}
                                    placeholder="0"
                                    placeholderTextColor="#D1D5DB"
                                    keyboardType="numeric"
                                    editable={!isLoading && !isEstimatingBounty}
                                    style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 32, flex: 1, marginLeft: 8, padding: 0 }}
                                />
                            </View>
                            <TouchableOpacity
                                onPress={handleEstimateBounty}
                                disabled={isLoading || isEstimatingBounty}
                                style={{
                                    backgroundColor: '#111', paddingHorizontal: 16, paddingVertical: 10,
                                    borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 6,
                                    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 2
                                }}
                            >
                                {isEstimatingBounty ? <ActivityIndicator size="small" color="#fff" /> : <Zap size={14} color="#FF5733" fill="#FF5733" />}
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', fontSize: 11, color: '#fff' }}>{t.create.aiEstimate}</Text>
                            </TouchableOpacity>
                        </View>
                </View>

                {/* Title and Voice */}
                <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16, alignItems: 'stretch' }}>
                    <TextInput
                        placeholder={recording ? t.create.listening : t.create.missionTitle}
                        placeholderTextColor={recording ? "#FF5733" : "#9CA3AF"}
                        value={title}
                        onChangeText={setTitle}
                        editable={!isLoading && !isTranscribing}
                        style={{
                            flex: 1,
                            backgroundColor: recording ? '#FFF3F0' : '#F3F4F6',
                            borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14,
                            fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 16,
                            borderWidth: 1, borderColor: recording ? '#FF5733' : 'transparent',
                        }}
                    />
                    <TouchableOpacity
                        onPress={toggleMicrophone}
                        disabled={isLoading || isTranscribing}
                        style={{
                            backgroundColor: recording ? '#FF5733' : '#111',
                            justifyContent: 'center', alignItems: 'center',
                            width: 56, borderRadius: 16,
                            shadowColor: recording ? '#FF5733' : '#000',
                            shadowOffset: { width: 0, height: 4 },
                            shadowOpacity: recording ? 0.3 : 0.1,
                            shadowRadius: 12,
                            elevation: 4
                        }}
                    >
                        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                            {isTranscribing ? <ActivityIndicator color="#fff" /> : <Mic size={22} color="#fff" />}
                        </Animated.View>
                    </TouchableOpacity>
                </View>

                {/* Description */}
                <TextInput
                    placeholder={t.create.descriptionPlaceholder}
                    placeholderTextColor="#9CA3AF"
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    editable={!isLoading && !isTranscribing}
                    style={{
                        backgroundColor: '#F3F4F6',
                        borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14,
                        fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 14,
                        minHeight: 120, textAlignVertical: 'top',
                        marginBottom: 16,
                    }}
                />

                {/* Image Picker */}
                <View style={{ marginBottom: 16 }}>
                    {imageUrl ? (
                        <View style={{
                            height: 180, borderRadius: 20, overflow: 'hidden',
                        }}>
                            <Image source={{ uri: imageUrl }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                            <TouchableOpacity
                                onPress={() => setImageUrl(null)}
                                style={{
                                    position: 'absolute', top: 12, right: 12,
                                    backgroundColor: 'rgba(0,0,0,0.6)', padding: 10, borderRadius: 20
                                }}
                            >
                                <Trash2 size={18} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity
                            onPress={pickImage}
                            disabled={isLoading}
                            style={{
                                flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
                                paddingVertical: 20, borderRadius: 16,
                                backgroundColor: '#F3F4F6',
                                borderStyle: 'dashed', borderWidth: 1, borderColor: '#D1D5DB'
                            }}
                        >
                            <Camera size={20} color="#6B7280" />
                            <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', fontSize: 13 }}>
                                {t.create.addVisualRef}
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Location & Time */}
                <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
                    <View style={{
                        flex: 1,
                        backgroundColor: '#F3F4F6',
                        borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14,
                        flexDirection: 'row', alignItems: 'center', gap: 10,
                    }}>
                        <MapPin size={18} color="#6B7280" />
                        <TextInput
                            placeholder={t.create.location}
                            placeholderTextColor="#9CA3AF"
                            value={locationName}
                            onChangeText={setLocationName}
                            editable={!isLoading && !isTranscribing}
                            style={{
                                flex: 1, padding: 0,
                                fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 14,
                            }}
                        />
                    </View>
                    <TouchableOpacity
                        onPress={handleOpenPicker}
                        disabled={isLoading}
                        style={{
                            flex: 0.9,
                            backgroundColor: '#F3F4F6',
                            borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14,
                            flexDirection: 'row', alignItems: 'center', gap: 10,
                        }}
                    >
                        <Clock size={16} color="#6B7280" />
                        <Text style={{
                            flex: 1,
                            fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 12,
                        }}>
                            {formatScheduled(scheduledAt)}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Submit Button */}
                <View style={{ paddingBottom: 20 }}>
                    <TouchableOpacity
                        onPress={handleSubmit}
                        disabled={isLoading}
                        style={{
                            backgroundColor: '#111',
                            height: 60,
                            borderRadius: 30,
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexDirection: 'row',
                            gap: 12,
                            marginTop: 8,
                            shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 8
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
                                }}>{isEditing ? t.create.updateDrop : t.create.publishMission}</Text>
                                <Zap size={20} color="#FF5733" fill="#FF5733" />
                            </>
                        )}
                    </TouchableOpacity>
                </View>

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
