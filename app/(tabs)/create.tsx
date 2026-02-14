import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Zap } from 'lucide-react-native';
import { styled } from 'nativewind';
import React from 'react';
import { ActivityIndicator, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CreateDrop } from '../../components/features/CreateDrop';
import { useAuth } from '../../components/providers/AuthProvider';

const StyledText = styled(Text);
const StyledTouchableOpacity = styled(TouchableOpacity);

export default function CreateScreen() {
    const router = useRouter();
    const { user, signInWithGoogle } = useAuth();
    const [isSigningIn, setIsSigningIn] = React.useState(false);

    const handleGoogleSignIn = async () => {
        setIsSigningIn(true);
        try {
            await signInWithGoogle();
        } finally {
            setIsSigningIn(false);
        }
    };

    if (!user) {
        return (
            <View className="flex-1 bg-black items-center justify-center p-6">
                <StatusBar style="light" />
                <View className="w-16 h-16 rounded-full bg-[#FF5733]/10 items-center justify-center mb-6 border border-[#FF5733]/20">
                    <Zap size={32} color="#FF5733" />
                </View>
                <StyledText className="text-2xl font-display-bold text-white text-center mb-2">Create a Drop</StyledText>
                <StyledText className="text-gray-400 text-center mb-8 font-sans-medium">Sign in to start posting gigs and jobs.</StyledText>

                <StyledTouchableOpacity
                    onPress={handleGoogleSignIn}
                    disabled={isSigningIn}
                    className="w-full bg-white h-14 rounded-2xl flex-row items-center justify-center gap-3 active:scale-95 transition-transform"
                    style={{ opacity: isSigningIn ? 0.7 : 1 }}
                >
                    {isSigningIn ? (
                        <ActivityIndicator color="#000" />
                    ) : (
                        <>
                            <Image
                                source={{ uri: "https://www.google.com/favicon.ico" }}
                                className="w-5 h-5"
                            />
                            <StyledText className="text-black font-sans-bold text-base">Continue with Google</StyledText>
                        </>
                    )}
                </StyledTouchableOpacity>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-black">
            <StatusBar style="light" />
            <SafeAreaView className="flex-1">
                <ScrollView contentContainerStyle={{ padding: 20 }}>
                    <CreateDrop onClose={() => router.push('/(tabs)')} />
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}
