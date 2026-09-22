import type { TextStyle } from 'react-native';

export function spaceGroteskFont(weight?: TextStyle['fontWeight']): string {
    const numericWeight = weight === 'bold' ? 700 : weight === 'normal' || !weight ? 400 : Number(weight);

    if (numericWeight >= 700) return 'SpaceGrotesk_700Bold';
    if (numericWeight >= 600) return 'SpaceGrotesk_600SemiBold';
    if (numericWeight >= 500) return 'SpaceGrotesk_500Medium';
    if (numericWeight <= 300) return 'SpaceGrotesk_300Light';
    return 'SpaceGrotesk_400Regular';
}
