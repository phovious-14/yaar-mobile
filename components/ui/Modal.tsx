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
            <View className="flex-1 bg-black/40 justify-center items-center px-4">
                <BlurView intensity={30} tint="light" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />

                {/* Modal Container */}
                <StyledView className="w-full max-h-[85%] bg-white rounded-none border-4 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] overflow-hidden w-full max-w-lg">
                    {/* Header */}
                    <View className="flex-row items-center justify-between px-6 py-5 border-b-4 border-black bg-white">
                        {title && (
                            <StyledText className="text-xl font-black text-black uppercase italic tracking-tighter font-display">
                                {title}
                            </StyledText>
                        )}
                        <StyledTouchableOpacity
                            onPress={onClose}
                            className="p-2 border-2 border-black bg-white active:bg-black group"
                        >
                            <X size={24} color="black" />
                        </StyledTouchableOpacity>
                    </View>

                    {/* Content */}
                    <ScrollView className="p-8 bg-white">
                        {children}
                    </ScrollView>
                </StyledView>
            </View>
        </RNModal>
    );
}
