import { Image } from 'expo-image';
import { ImageStyle, StyleProp } from 'react-native';

export function BrandLogo({ size = 42, style }: { size?: number; style?: StyleProp<ImageStyle> }) {
    return (
        <Image
            source={require('../../assets/images/yaar-logo-mark.png')}
            style={[{ width: size, height: size, borderRadius: 8 }, style]}
            contentFit="contain"
            transition={120}
        />
    );
}
