import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';

const ONBOARDING_KEY = '@yaar_has_seen_onboarding';

export default function Index() {
  const router = useRouter();
  const hasNavigated = useRef(false);

  useEffect(() => {
    if (hasNavigated.current) return;
    hasNavigated.current = true;

    const check = async () => {
      const value = await AsyncStorage.getItem(ONBOARDING_KEY);
      // Small delay ensures the navigator is fully mounted
      await new Promise(resolve => setTimeout(resolve, 50));
      if (value) {
        router.replace('/(tabs)' as any);
      } else {
        router.replace('/onboarding' as any);
      }
    };
    check();
  }, []);

  return <View style={{ flex: 1, backgroundColor: '#000' }} />;
}
