import { BlurView } from 'expo-blur';
import { AlertCircle, CheckCircle2, CircleHelp, X } from 'lucide-react-native';
import React from 'react';
import { Modal, Platform, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type ModalType = 'question' | 'success' | 'error' | 'info';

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

const TYPE_CONFIG = {
    question: {
        icon: CircleHelp,
        color: '#FF5733',
        bg: 'rgba(255, 87, 51, 0.1)',
    },
    success: {
        icon: CheckCircle2,
        color: '#22C55E',
        bg: 'rgba(34, 197, 94, 0.1)',
    },
    error: {
        icon: X,
        color: '#EF4444',
        bg: 'rgba(239, 68, 68, 0.1)',
    },
    info: {
        icon: AlertCircle,
        color: '#3B82F6',
        bg: 'rgba(59, 130, 246, 0.1)',
    },
};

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
            <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' }}>
                <TouchableOpacity
                    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                    activeOpacity={1}
                    onPress={onClose}
                />

                <View style={{
                    backgroundColor: '#0D0D0D',
                    borderTopLeftRadius: 32,
                    borderTopRightRadius: 32,
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.08)',
                    paddingBottom: insets.bottom || 24,
                    maxHeight: '80%',
                }}>
                    {Platform.OS === 'ios' && (
                        <BlurView intensity={20} tint="dark" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderTopLeftRadius: 32, borderTopRightRadius: 32 }} />
                    )}

                    <View style={{ padding: 24, alignItems: 'center' }}>
                        {/* Handle */}
                        <View style={{ width: 40, height: 4, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2, marginBottom: 24 }} />

                        {/* Icon Circle */}
                        <View style={{
                            width: 64,
                            height: 64,
                            borderRadius: 32,
                            backgroundColor: config.bg,
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginBottom: 16,
                            borderWidth: 1,
                            borderColor: 'rgba(255,255,255,0.05)',
                        }}>
                            <Icon size={32} color={config.color} />
                        </View>

                        <Text style={{
                            fontFamily: 'Syne-Bold',
                            fontSize: 20,
                            color: '#FFF',
                            textAlign: 'center',
                            marginBottom: 8,
                        }}>
                            {title}
                        </Text>

                        <Text style={{
                            fontFamily: 'Outfit-Regular',
                            fontSize: 14,
                            color: 'rgba(255,255,255,0.5)',
                            textAlign: 'center',
                            lineHeight: 20,
                            paddingHorizontal: 20,
                            marginBottom: 32,
                        }}>
                            {message}
                        </Text>

                        <View style={{ width: '100%', gap: 12 }}>
                            {onConfirm && (
                                <TouchableOpacity
                                    onPress={onConfirm}
                                    disabled={loading}
                                    style={{
                                        backgroundColor: config.color,
                                        paddingVertical: 16,
                                        borderRadius: 16,
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexDirection: 'row',
                                        gap: 8,
                                    }}
                                >
                                    <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#000', fontSize: 16, textTransform: 'uppercase', letterSpacing: 1 }}>
                                        {loading ? 'Processing...' : confirmLabel}
                                    </Text>
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity
                                onPress={onClose}
                                disabled={loading}
                                style={{
                                    backgroundColor: 'rgba(255,255,255,0.05)',
                                    paddingVertical: 16,
                                    borderRadius: 16,
                                    alignItems: 'center',
                                    borderWidth: 1,
                                    borderColor: 'rgba(255,255,255,0.08)',
                                }}
                            >
                                <Text style={{ fontFamily: 'SpaceGrotesk-Bold', color: '#FFF', fontSize: 14, textTransform: 'uppercase', letterSpacing: 0.5 }}>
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
