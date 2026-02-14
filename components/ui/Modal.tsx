import React from 'react';
import { View, Modal as RNModal, TouchableOpacity, Text, ScrollView } from 'react-native';
import { styled } from 'nativewind';
import { X } from 'lucide-react-native';
import { BlurView } from 'expo-blur';

const StyledView = styled(View);
const StyledTouchableOpacity = styled(TouchableOpacity);
const StyledText = styled(Text);

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
}

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
    return (
        <RNModal
            visible={isOpen}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            {/* Backdrop */}
            <View className="flex-1 bg-black/80 justify-center items-center px-4">
                <BlurView intensity={20} tint="dark" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />

                {/* Modal Container */}
                <StyledView className="w-full max-h-[85%] bg-[#0F0F0F] rounded-[2rem] border border-white/10 overflow-hidden w-full max-w-lg">
                    {/* Header */}
                    <View className="flex-row items-center justify-between px-6 py-4 border-b border-white/5 bg-[#0F0F0F]">
                        {title && (
                            <StyledText className="text-lg font-bold text-white uppercase tracking-wider font-display">
                                {title}
                            </StyledText>
                        )}
                        <StyledTouchableOpacity
                            onPress={onClose}
                            className="p-2 rounded-full bg-white/5 border border-white/5"
                        >
                            <X size={20} color="gray" />
                        </StyledTouchableOpacity>
                    </View>

                    {/* Content */}
                    <ScrollView className="p-6">
                        {children}
                    </ScrollView>
                </StyledView>
            </View>
        </RNModal>
    );
}
