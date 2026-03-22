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
    'SPAM_OR_MISLEADING',
    'SCAM_OR_FRAUD',
    'HARASSMENT_OR_HATE',
    'INAPPROPRIATE_CONTENT',
    'OTHER_VIOLATION'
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
            showToast({ message: 'SELECT_REASON', type: 'error' });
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

            showToast({ message: 'REPORT_FILED_FOR_REVIEW', type: 'success' });
            onClose();
        } catch (e) {
            console.error(e);
            showToast({ message: 'FILING_FAILED', type: 'error' });
        } finally {
            setSubmitting(false);
            setReason(null);
            setDetails('');
        }
    };

    return (
        <Modal visible={isVisible} transparent animationType="none" onRequestClose={onClose}>
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' }}>
                <View style={{
                    backgroundColor: '#fff', 
                    borderRadius: 0,
                    padding: 24, 
                    maxHeight: '85%',
                    borderTopWidth: 10,
                    borderTopColor: '#000',
                }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                            <Flag size={24} color="#000" fill="#000" />
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#000', fontSize: 22, textTransform: 'uppercase', fontStyle: 'italic' }}>REPORT_{type.toUpperCase()}</Text>
                        </View>
                        <TouchableOpacity onPress={onClose} style={{ padding: 4, borderWidth: 2, borderColor: '#000' }}>
                            <X size={20} color="#000" />
                        </TouchableOpacity>
                    </View>

                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 10, textTransform: 'uppercase', marginBottom: 12, letterSpacing: 1 }}>SELECT_REASON_CODE</Text>
                    <View style={{ gap: 8, marginBottom: 24 }}>
                        {REPORT_REASONS.map((r) => (
                            <TouchableOpacity
                                key={r}
                                onPress={() => setReason(r)}
                                style={{
                                    padding: 16, borderRadius: 0, borderWidth: 2,
                                    borderColor: '#000',
                                    backgroundColor: reason === r ? '#FF5733' : '#fff',
                                    shadowColor: '#000',
                                    shadowOffset: { width: reason === r ? 0 : 2, height: reason === r ? 0 : 2 },
                                    shadowOpacity: 1,
                                    shadowRadius: 0,
                                    transform: reason === r ? [{ translateX: 1 }, { translateY: 1 }] : []
                                }}
                            >
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13 }}>{r}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 10, textTransform: 'uppercase', marginBottom: 8, letterSpacing: 1 }}>ADDITIONAL_INTEL</Text>
                    <TextInput
                        value={details}
                        onChangeText={setDetails}
                        placeholder="PROVIDE_CONTEXT..."
                        placeholderTextColor="#aaa"
                        multiline
                        style={{
                            backgroundColor: '#f5f5f5', borderRadius: 0, padding: 16,
                            color: '#000', fontFamily: 'SpaceGrotesk-Bold', minHeight: 100, marginBottom: 32,
                            textAlignVertical: 'top', borderWidth: 2, borderColor: '#000'
                        }}
                    />

                    <TouchableOpacity
                        onPress={handleSubmit}
                        disabled={submitting}
                        style={{
                            backgroundColor: '#000', borderRadius: 0, height: 64,
                            alignItems: 'center', justifyContent: 'center', opacity: submitting ? 0.7 : 1,
                            shadowColor: '#FF5733',
                            shadowOffset: { width: 6, height: 6 },
                            shadowOpacity: 1,
                            shadowRadius: 0
                        }}
                    >
                        {submitting ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={{ fontFamily: 'Syne-Bold', color: '#fff', fontSize: 16, textTransform: 'uppercase', letterSpacing: 2 }}>SUBMIT_REPORT</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}
