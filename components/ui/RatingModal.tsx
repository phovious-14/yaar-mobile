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

    const labels = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'];

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
            <View style={{
                flex: 1, backgroundColor: 'rgba(0,0,0,0.85)',
                justifyContent: 'center', alignItems: 'center', padding: 24,
            }}>
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                    <View style={{
                        backgroundColor: '#111', borderRadius: 20, padding: 28, width: '100%', maxWidth: 340,
                        borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
                    }}>
                        {/* Title */}
                        <Text style={{
                            fontFamily: 'Syne-Bold', color: '#fff', fontSize: 20,
                            textAlign: 'center', marginBottom: 6,
                        }}>
                            Rate {targetName}
                        </Text>
                        <Text style={{
                            fontFamily: 'Outfit-Regular', color: '#666', fontSize: 13,
                            textAlign: 'center', marginBottom: 24,
                        }}>
                            How was your experience?
                        </Text>

                        {/* Stars */}
                        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
                            {[1, 2, 3, 4, 5].map(i => (
                                <TouchableOpacity key={i} onPress={() => setRating(i)} activeOpacity={0.7}>
                                    <Star
                                        size={36}
                                        color={i <= rating ? '#FBBF24' : 'rgba(255,255,255,0.1)'}
                                        fill={i <= rating ? '#FBBF24' : 'transparent'}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>

                        {/* Label */}
                        <Text style={{
                            fontFamily: 'SpaceGrotesk-Bold', color: '#FBBF24', fontSize: 12,
                            textAlign: 'center', marginBottom: 20, letterSpacing: 1,
                            opacity: rating > 0 ? 1 : 0,
                        }}>
                            {labels[rating] || ''}
                        </Text>

                        {/* Comment */}
                        <TextInput
                            value={comment}
                            onChangeText={setComment}
                            placeholder="Add a comment (optional)"
                            placeholderTextColor="#444"
                            multiline
                            maxLength={200}
                            style={{
                                fontFamily: 'Outfit-Regular', color: '#fff', fontSize: 14,
                                backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 12,
                                borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
                                padding: 14, minHeight: 70, textAlignVertical: 'top',
                                marginBottom: 20,
                            }}
                        />

                        {/* Buttons */}
                        <View style={{ flexDirection: 'row', gap: 10 }}>
                            <TouchableOpacity
                                onPress={handleClose}
                                style={{
                                    flex: 1, paddingVertical: 13, borderRadius: 12,
                                    backgroundColor: 'rgba(255,255,255,0.05)',
                                    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
                                    alignItems: 'center',
                                }}
                            >
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 12 }}>SKIP</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handleSubmit}
                                disabled={rating === 0 || submitting}
                                style={{
                                    flex: 1, paddingVertical: 13, borderRadius: 12,
                                    backgroundColor: rating > 0 ? '#FBBF24' : 'rgba(251,191,36,0.15)',
                                    alignItems: 'center',
                                    opacity: rating === 0 ? 0.4 : 1,
                                }}
                            >
                                {submitting ? (
                                    <ActivityIndicator size="small" color="#000" />
                                ) : (
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12 }}>SUBMIT</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}
