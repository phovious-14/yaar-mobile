import { AlertCircle, CheckCircle2, CircleHelp, X } from 'lucide-react-native';
import React from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type ModalType = 'question' | 'success' | 'error' | 'info';

const TYPE_CONFIG = {
    question: {
        icon: CircleHelp,
        color: '#111',
        bg: '#F3F4FB',
    },
    success: {
        icon: CheckCircle2,
        color: '#10b981',
        bg: '#ecfdf5',
    },
    error: {
        icon: X,
        color: '#ef4444',
        bg: '#fef2f2',
    },
    info: {
        icon: AlertCircle,
        color: '#3b82f6',
        bg: '#eff6ff',
    },
};

interface ConfirmationModalProps {
    isVisible: boolean;
    onClose: () => void;
    onConfirm?: () => void;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    type?: ModalType;
    loading?: boolean;
}

export function ConfirmationModal({
    isVisible,
    onClose,
    onConfirm,
    title,
    message,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    type = 'question',
    loading = false,
}: ConfirmationModalProps) {
    const insets = useSafeAreaInsets();
    const config = TYPE_CONFIG[type];
    const Icon = config.icon;

    return (
        <Modal
            visible={isVisible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <TouchableOpacity
                    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                    activeOpacity={1}
                    onPress={onClose}
                />

                <View style={{
                    backgroundColor: '#FFFFFF',
                    borderTopLeftRadius: 32,
                    borderTopRightRadius: 32,
                    paddingBottom: insets.bottom || 24,
                    maxHeight: '85%',
                    shadowColor: '#000', shadowOffset: { width: 0, height: -10 }, shadowOpacity: 0.1, shadowRadius: 20, elevation: 15
                }}>
                    <View style={{ padding: 32, alignItems: 'center' }}>
                        {/* Handle */}
                        <View style={{ width: 40, height: 4, backgroundColor: '#F3F4F6', borderRadius: 2, marginBottom: 32 }} />

                        {/* Icon Block */}
                        <View style={{
                            width: 80,
                            height: 80,
                            borderRadius: 40,
                            backgroundColor: config.bg,
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 24,
                        }}>
                            <Icon size={40} color={config.color} />
                        </View>

                        <Text style={{
                            fontFamily: 'Syne-Bold',
                            fontSize: 28,
                            color: '#111',
                            textAlign: 'center',
                            marginBottom: 12,
                        }}>
                            {title}
                        </Text>

                        <Text style={{
                            fontFamily: 'SpaceGrotesk-Bold',
                            fontSize: 15,
                            color: '#6B7280',
                            textAlign: 'center',
                            lineHeight: 22,
                            paddingHorizontal: 10,
                            marginBottom: 40,
                        }}>
                            {message}
                        </Text>

                        <View style={{ width: '100%', gap: 16 }}>
                            {onConfirm && (
                                <TouchableOpacity
                                    onPress={onConfirm}
                                    disabled={loading}
                                    style={{
                                        backgroundColor: '#111',
                                        paddingVertical: 20,
                                        borderRadius: 30,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 8,
                                        flexDirection: 'row',
                                        gap: 8,
                                    }}
                                >
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#fff', fontSize: 16 }}>
                                        {loading ? 'Processing...' : confirmLabel}
                                    </Text>
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity
                                onPress={onClose}
                                disabled={loading}
                                style={{
                                    backgroundColor: '#fff',
                                    paddingVertical: 18,
                                    borderRadius: 30,
                                    alignItems: 'center',
                                }}
                            >
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#9CA3AF', fontSize: 14 }}>
                                    {cancelLabel}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </Modal>
    );
}
