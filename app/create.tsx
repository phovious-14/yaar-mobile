import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Zap } from 'lucide-react-native';
import { styled } from 'nativewind';
import React from 'react';
import { ActivityIndicator, Image, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CreateDrop } from '../components/features/CreateDrop';
import { useAuth } from '../components/providers/AuthProvider';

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
            <View className="flex-1 bg-white items-center justify-center p-8">
                <StatusBar style="dark" />
                <View className="w-20 h-20 rounded-none bg-black items-center justify-center mb-10 border-4 border-black shadow-[6px_6px_0px_0px_rgba(255,87,51,1)]">
                    <Zap size={36} color="#FF5733" />
                </View>
                <StyledText className="text-4xl font-black text-black text-center mb-3 uppercase italic tracking-tighter">AUTHENTICATION_REQUIRED</StyledText>
                <StyledText className="text-black/60 text-center mb-12 font-bold uppercase tracking-widest text-xs">Sign in to start posting to the grid.</StyledText>

                <StyledTouchableOpacity
                    onPress={handleGoogleSignIn}
                    disabled={isSigningIn}
                    className="w-full bg-white h-16 rounded-none flex-row items-center justify-center gap-4 border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none"
                    style={{ opacity: isSigningIn ? 0.7 : 1 }}
                >
                    {isSigningIn ? (
                        <ActivityIndicator color="#000" />
                    ) : (
                        <>
                            <Image
                                source={{ uri: "https://www.google.com/favicon.ico" }}
                                className="w-6 h-6"
                            />
                            <StyledText className="text-black font-black text-xs uppercase tracking-[0.2em]">Continue with Google</StyledText>
                        </>
                    )}
                </StyledTouchableOpacity>
            </View>
        );
    }

    return (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            <StatusBar style="dark" />
            <SafeAreaView style={{ flex: 1 }}>
                <View style={{ flex: 1, padding: 20 }}>
                    {/* CreateDrop flow with back navigation */}
                    <CreateDrop onClose={() => router.back()} />
                </View>
            </SafeAreaView>
        </View>
    );
}
