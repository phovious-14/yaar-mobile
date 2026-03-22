
import { supabase } from '@/lib/supabase';
import { Flag, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { ActivityIndicator, Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../providers/AuthProvider';
import { useToast } from '../providers/ToastProvider';

interface ReportModalProps {
    isVisible: boolean;
    onClose: () => void;
    reportedId: string; // ID of drop or user
    type: 'drop' | 'user';
}

const REPORT_REASONS = [
    'Spam or misleading',
    'Scam or fraud',
    'Harassment or hate speech',
    'Inappropriate content',
    'Other'
];

export function ReportModal({ isVisible, onClose, reportedId, type }: ReportModalProps) {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [submitting, setSubmitting] = useState(false);
    const [reason, setReason] = useState<string | null>(null);
    const [details, setDetails] = useState('');

    const handleSubmit = async () => {
        if (!user) return;
        if (!reason) {
            showToast({ message: 'Please select a reason', type: 'error' });
            return;
        }

        setSubmitting(true);
        try {
            const { error } = await supabase.from('reports').insert({
                reporter_id: user.id,
                reported_id: reportedId,
                reason: reason,
                details: details,
                status: 'pending'
            });

            if (error) throw error;

            showToast({ message: 'Report submitted. Thank you for keeping Yaar safe!', type: 'success' });
            onClose();
        } catch (e) {
            console.error(e);
            showToast({ message: 'Failed to submit report', type: 'error' });
        } finally {
            setSubmitting(false);
            setReason(null);
            setDetails('');
        }
    };

    return (
        <Modal visible={isVisible} transparent animationType="slide" onRequestClose={onClose}>
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' }}>
                <View style={{
                    backgroundColor: '#111', borderTopLeftRadius: 24, borderTopRightRadius: 24,
                    padding: 24, maxHeight: '80%'
                }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                            <Flag size={20} color="#EF4444" />
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 18 }}>Report {type === 'drop' ? 'Drop' : 'User'}</Text>
                        </View>
                        <TouchableOpacity onPress={onClose}>
                            <X size={24} color="#bbb" />
                        </TouchableOpacity>
                    </View>

                    <Text style={{ fontFamily: 'Outfit-Medium', color: '#ddd', marginBottom: 16 }}>Select a reason</Text>
                    <View style={{ gap: 10, marginBottom: 20 }}>
                        {REPORT_REASONS.map((r) => (
                            <TouchableOpacity
                                key={r}
                                onPress={() => setReason(r)}
                                style={{
                                    padding: 16, borderRadius: 12, borderWidth: 1,
                                    borderColor: reason === r ? '#EF4444' : 'rgba(255,255,255,0.1)',
                                    backgroundColor: reason === r ? 'rgba(239,68,68,0.1)' : 'transparent',
                                }}
                            >
                                <Text style={{ fontFamily: 'Outfit-Medium', color: reason === r ? '#EF4444' : '#ccc' }}>{r}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Text style={{ fontFamily: 'Outfit-Medium', color: '#ddd', marginBottom: 8 }}>Additional Details (Optional)</Text>
                    <TextInput
                        value={details}
                        onChangeText={setDetails}
                        placeholder="Provide more context..."
                        placeholderTextColor="#aaa"
                        multiline
                        style={{
                            backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 16,
                            color: '#fff', fontFamily: 'Outfit-Regular', minHeight: 80, marginBottom: 24,
                            textAlignVertical: 'top'
                        }}
                    />

                    <TouchableOpacity
                        onPress={handleSubmit}
                        disabled={submitting}
                        style={{
                            backgroundColor: '#EF4444', borderRadius: 14, height: 50,
                            alignItems: 'center', justifyContent: 'center', opacity: submitting ? 0.7 : 1
                        }}
                    >
                        {submitting ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={{ fontFamily: 'Outfit-Bold', color: '#fff', fontSize: 16 }}>Submit Report</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}
