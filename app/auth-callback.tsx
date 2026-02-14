import { useFocusEffect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';

export default function AuthCallback() {
    const router = useRouter();

    useFocusEffect(() => {
        // This screen is just a placeholder for the deep link to land on.
        // The AuthProvider listens to the URL and handles the session.
        // Once session is active, the AuthProvider/Layout will likely redirect the user.
        // We can force a redirect home just in case.
        router.replace('/(tabs)/hub');
    });

    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text>Completing Sign In...</Text>
        </View>
    );
}
