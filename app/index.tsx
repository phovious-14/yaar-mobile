import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ActivityIndicator } from 'react-native';
import { useAuth } from '../components/providers/AuthProvider';
import { BrandLogo } from '../components/work/BrandLogo';
import { LaunchTemplate } from '../components/work/ScreenTemplates';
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
      if (value) {
        router.replace(user ? (user.role === 'supplier' ? '/supplier' : '/buyer') as any : '/auth/phone' as any);
      } else {
        router.replace('/onboarding' as any);
      }
    };
    check();
  }, [isLoading, router, user]);

  return <LaunchTemplate><BrandLogo size={64} /><ActivityIndicator color={Theme.colors.primary} style={{ marginTop: 18 }} /></LaunchTemplate>;
}
