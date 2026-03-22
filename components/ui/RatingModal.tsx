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
                flex: 1, backgroundColor: 'rgba(0,0,0,0.9)',
                justifyContent: 'center', alignItems: 'center', padding: 24,
            }}>
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ width: '100%', alignItems: 'center' }}>
                    <View style={{
                        backgroundColor: '#fff', borderRadius: 0, padding: 32, width: '100%', maxWidth: 360,
                        borderWidth: 4, borderColor: '#000',
                        shadowColor: '#000', shadowOffset: { width: 10, height: 10 }, shadowOpacity: 1, shadowRadius: 0
                    }}>
                        {/* Title */}
                        <Text style={{
                            fontFamily: 'Syne-Bold', color: '#000', fontSize: 24,
                            textAlign: 'center', marginBottom: 8, textTransform: 'uppercase', fontStyle: 'italic', tracking: -1
                        }}>
                            RATE_{targetName}
                        </Text>
                        <Text style={{
                            fontFamily: 'SpaceGrotesk-Bold', color: '#888', fontSize: 11,
                            textAlign: 'center', marginBottom: 32, textTransform: 'uppercase', tracking: 1
                        }}>
                            How was your experience?
                        </Text>

                        {/* Stars */}
                        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 12 }}>
                            {[1, 2, 3, 4, 5].map(i => (
                                <TouchableOpacity key={i} onPress={() => setRating(i)} activeOpacity={0.7}>
                                    <View style={{ 
                                        padding: 8, 
                                        backgroundColor: i <= rating ? '#FF5733' : '#fff',
                                        borderWidth: 2, 
                                        borderColor: '#000'
                                    }}>
                                        <Star
                                            size={28}
                                            color={i <= rating ? '#000' : '#ddd'}
                                            fill={i <= rating ? '#000' : 'transparent'}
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
                            placeholder="ADD_OPTIONAL_LOG..."
                            placeholderTextColor="#999"
                            multiline
                            maxLength={200}
                            style={{
                                fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13,
                                backgroundColor: '#f9f9f9', borderRadius: 0,
                                borderWidth: 2, borderColor: '#000',
                                padding: 16, minHeight: 100, textAlignVertical: 'top',
                                marginBottom: 24, textTransform: 'uppercase'
                            }}
                        />

                        {/* Buttons */}
                        <View style={{ flexDirection: 'row', gap: 12 }}>
                            <TouchableOpacity
                                onPress={handleClose}
                                style={{
                                    flex: 1, paddingVertical: 16, borderRadius: 0,
                                    backgroundColor: '#fff',
                                    borderWidth: 2, borderColor: '#000',
                                    alignItems: 'center',
                                }}
                            >
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 11, textTransform: 'uppercase' }}>SKIP</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handleSubmit}
                                disabled={rating === 0 || submitting}
                                style={{
                                    flex: 1, paddingVertical: 16, borderRadius: 0,
                                    backgroundColor: rating > 0 ? '#000' : '#eee',
                                    borderWidth: 2, borderColor: '#000',
                                    alignItems: 'center',
                                    opacity: rating === 0 ? 0.5 : 1,
                                }}
                            >
                                {submitting ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 11, textTransform: 'uppercase' }}>SUBMIT</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}
