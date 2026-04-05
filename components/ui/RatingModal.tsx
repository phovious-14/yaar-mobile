import { Star } from 'lucide-react-native';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface RatingModalProps {
    visible: boolean;
    targetName: string;
    onSubmit: (rating: number, comment?: string) => Promise<void>;
    onClose: () => void;
}

export function RatingModal({ visible, targetName, onSubmit, onClose }: RatingModalProps) {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (rating === 0) return;
        setSubmitting(true);
        try {
            await onSubmit(rating, comment.trim() || undefined);
            setRating(0);
            setComment('');
        } finally {
            setSubmitting(false);
        }
    };

    const handleClose = () => {
        setRating(0);
        setComment('');
        onClose();
    };

    const labels = ['', 'POOR', 'FAIR', 'GOOD', 'GREAT', 'EXCELLENT'];

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
            <View style={{
                flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
                justifyContent: 'center', alignItems: 'center', padding: 24,
            }}>
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%', alignItems: 'center' }}>
                    <View style={{
                        backgroundColor: '#fff', borderRadius: 32, padding: 32, width: '100%', maxWidth: 360,
                        shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 5
                    }}>
                        {/* Title */}
                        <Text style={{
                            fontFamily: 'Syne-Bold', color: '#111', fontSize: 28,
                            textAlign: 'center', marginBottom: 12
                        }}>
                            Rate {targetName}
                        </Text>
                        <Text style={{
                            fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 13,
                            textAlign: 'center', marginBottom: 32
                        }}>
                            How was your experience?
                        </Text>

                        {/* Stars */}
                        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 12 }}>
                            {[1, 2, 3, 4, 5].map(i => (
                                <TouchableOpacity key={i} onPress={() => setRating(i)} activeOpacity={0.7}>
                                    <View style={{ 
                                        padding: 10, 
                                        backgroundColor: i <= rating ? '#FFEDE6' : '#F3F4F6',
                                        borderRadius: 16,
                                    }}>
                                        <Star
                                            size={28}
                                            color={i <= rating ? '#FF5733' : '#D1D5DB'}
                                            fill={i <= rating ? '#FF5733' : 'transparent'}
                                        />
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Label */}
                        <Text style={{
                            fontFamily: 'SpaceGrotesk-Bold', color: '#FF5733', fontSize: 13,
                            textAlign: 'center', marginBottom: 24, letterSpacing: 2,
                            opacity: rating > 0 ? 1 : 0,
                        }}>
                            {labels[rating] || ''}
                        </Text>

                        {/* Comment */}
                        <TextInput
                            value={comment}
                            onChangeText={setComment}
                            placeholder="Add an optional comment..."
                            placeholderTextColor="#9CA3AF"
                            multiline
                            maxLength={200}
                            style={{
                                fontFamily: 'SpaceGrotesk-Bold', color: '#111', fontSize: 14,
                                backgroundColor: '#F3F4F6', borderRadius: 16,
                                padding: 20, minHeight: 120, textAlignVertical: 'top',
                                marginBottom: 24,
                            }}
                        />

                        {/* Buttons */}
                        <View style={{ flexDirection: 'row', gap: 12 }}>
                            <TouchableOpacity
                                onPress={handleClose}
                                style={{
                                    flex: 1, paddingVertical: 18, borderRadius: 24,
                                    backgroundColor: '#F3F4F6',
                                    alignItems: 'center',
                                }}
                            >
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#6B7280', fontSize: 14 }}>Skip</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handleSubmit}
                                disabled={rating === 0 || submitting}
                                style={{
                                    flex: 1, paddingVertical: 18, borderRadius: 24,
                                    backgroundColor: rating > 0 ? '#111' : '#E5E7EB',
                                    alignItems: 'center',
                                    shadowColor: rating > 0 ? '#000' : 'transparent', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: rating > 0 ? 5 : 0
                                }}
                            >
                                {submitting ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 14 }}>Submit</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}
