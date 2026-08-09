import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { useAuth } from '../components/providers/AuthProvider';
import Theme from '../constants/Theme';

const ONBOARDING_KEY = '@yaar_has_seen_onboarding';

export default function Index() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const hasNavigated = useRef(false);

  useEffect(() => {
    if (isLoading) return;
    if (hasNavigated.current) return;
    hasNavigated.current = true;

    const check = async () => {
      const value = await AsyncStorage.getItem(ONBOARDING_KEY);
      // Small delay ensures the navigator is fully mounted
      await new Promise(resolve => setTimeout(resolve, 50));
      if (value) {
        router.replace(user ? (user.role === 'supplier' ? '/supplier' : '/buyer') as any : '/auth/phone' as any);
      } else {
        router.replace('/onboarding' as any);
      }
    };
    check();
  }, [isLoading, router, user]);

  return <View style={{ flex: 1, backgroundColor: Theme.colors.background }} />;
}
