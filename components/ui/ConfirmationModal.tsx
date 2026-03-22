import { AlertCircle, CheckCircle2, CircleHelp, X } from 'lucide-react-native';
import React from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type ModalType = 'question' | 'success' | 'error' | 'info';

const TYPE_CONFIG = {
    question: {
        icon: CircleHelp,
        color: '#000',
        bg: '#fff',
    },
    success: {
        icon: CheckCircle2,
        color: '#000',
        bg: '#fff',
    },
    error: {
        icon: X,
        color: '#FF5733',
        bg: '#fff',
    },
    info: {
        icon: AlertCircle,
        color: '#000',
        bg: '#fff',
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
            <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.85)' }}>
                <TouchableOpacity
                    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                    activeOpacity={1}
                    onPress={onClose}
                />

                <View style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 0,
                    borderTopWidth: 8,
                    borderTopColor: '#000',
                    paddingBottom: insets.bottom || 24,
                    maxHeight: '85%',
                    borderLeftWidth: 1,
                    borderRightWidth: 1,
                    borderColor: '#000',
                }}>
                    <View style={{ padding: 32, alignItems: 'center' }}>
                        {/* Handle */}
                        <View style={{ width: 60, height: 4, backgroundColor: '#000', borderRadius: 0, marginBottom: 32 }} />

                        {/* Icon Block */}
                        <View style={{
                            width: 72,
                            height: 72,
                            borderRadius: 0,
                            backgroundColor: '#fff',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 20,
                            borderWidth: 3,
                            borderColor: '#000',
                            shadowColor: '#000',
                            shadowOffset: { width: 4, height: 4 },
                            shadowOpacity: 1,
                            shadowRadius: 0,
                        }}>
                            <Icon size={36} color={config.color} />
                        </View>

                        <Text style={{
                            fontFamily: 'Syne-Bold',
                            fontSize: 24,
                            color: '#000',
                            textAlign: 'center',
                            marginBottom: 8,
                            textTransform: 'uppercase',
                            fontStyle: 'italic',
                            tracking: -1,
                        }}>
                            {title}
                        </Text>

                        <Text style={{
                            fontFamily: 'SpaceGrotesk-Bold',
                            fontSize: 14,
                            color: '#444',
                            textAlign: 'center',
                            lineHeight: 20,
                            paddingHorizontal: 10,
                            marginBottom: 40,
                            textTransform: 'uppercase',
                        }}>
                            {message}
                        </Text>

                        <View style={{ width: '100%', gap: 16 }}>
                            {onConfirm && (
                                <TouchableOpacity
                                    onPress={onConfirm}
                                    disabled={loading}
                                    style={{
                                        backgroundColor: '#FF5733',
                                        paddingVertical: 18,
                                        borderRadius: 0,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        borderWidth: 3,
                                        borderColor: '#000',
                                        shadowColor: '#000',
                                        shadowOffset: { width: 4, height: 4 },
                                        shadowOpacity: 1,
                                        shadowRadius: 0,
                                        flexDirection: 'row',
                                        gap: 8,
                                    }}
                                >
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 13, textTransform: 'uppercase', letterSpacing: 2 }}>
                                        {loading ? 'PROCESSING...' : confirmLabel}
                                    </Text>
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity
                                onPress={onClose}
                                disabled={loading}
                                style={{
                                    backgroundColor: '#fff',
                                    paddingVertical: 18,
                                    borderRadius: 0,
                                    alignItems: 'center',
                                    borderWidth: 2,
                                    borderColor: '#000',
                                }}
                            >
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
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
