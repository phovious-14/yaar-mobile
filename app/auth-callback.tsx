import { Redirect } from 'expo-router';

export default function LegacyAuthCallback() {
    return <Redirect href="/(tabs)" />;
}
