import { Redirect } from 'expo-router';

export default function LegacyAuthCallbackNested() {
    return <Redirect href="/(tabs)" />;
}
