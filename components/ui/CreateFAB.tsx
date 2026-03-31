import { useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../providers/AuthProvider';
import { useToast } from '../providers/ToastProvider';

export function CreateFAB() {
    const router = useRouter();

    const { user } = useAuth();
    const { showToast } = useToast();

    const handlePress = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        if (!user) {
            showToast({ message: 'Authentication required to post missions.', type: 'info' });
            return;
        }
        router.push('/create' as any);
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity
                activeOpacity={0.8}
                onPress={handlePress}
                style={styles.fab}
            >
                <Plus size={32} color="#FFF" strokeWidth={2.5} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 100, // Above the floating tab bar
        right: 20,
        zIndex: 1000,
    },
    fab: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#FF5733',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#FF5733',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 10,
    },
});
