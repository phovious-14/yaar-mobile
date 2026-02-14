import { useFocusEffect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';

export default function AuthCallbackNested() {
    const router = useRouter();

    useFocusEffect(() => {
        // Redundant fallback route because Supabase/Device might be caching old redirect URL
        router.replace('/(tabs)/hub');
    });

    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Completing Sign In (Fallback)...</Text>
        </View>
    );
}
