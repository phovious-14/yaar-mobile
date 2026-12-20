import { MD3LightTheme, type MD3Theme } from 'react-native-paper';

import Theme from './Theme';
import { spaceGroteskFont } from './Typography';

const paperTheme: MD3Theme = {
    ...MD3LightTheme,
    fonts: Object.fromEntries(
        Object.entries(MD3LightTheme.fonts).map(([variant, font]) => [
            variant,
            { ...font, fontFamily: spaceGroteskFont(font.fontWeight), fontWeight: 'normal' },
        ]),
    ) as MD3Theme['fonts'],
    roundness: 2,
    colors: {
        ...MD3LightTheme.colors,
        primary: Theme.colors.actionPrimary,
        onPrimary: Theme.colors.onAction,
        primaryContainer: Theme.colors.primarySoft,
        onPrimaryContainer: '#7A240A',
        secondary: Theme.colors.accent,
        onSecondary: '#FFFFFF',
        secondaryContainer: Theme.colors.accentSoft,
        onSecondaryContainer: '#064D54',
        tertiary: Theme.colors.info,
        onTertiary: '#FFFFFF',
        tertiaryContainer: Theme.colors.infoSoft,
        onTertiaryContainer: '#0B3E78',
        error: Theme.colors.danger,
        onError: '#FFFFFF',
        errorContainer: Theme.colors.dangerSoft,
        onErrorContainer: '#7A1717',
        background: Theme.colors.background,
        onBackground: Theme.colors.text.primary,
        surface: Theme.colors.card,
        onSurface: Theme.colors.text.primary,
        surfaceVariant: Theme.colors.elevated,
        onSurfaceVariant: Theme.colors.text.secondary,
        outline: Theme.colors.border.medium,
        outlineVariant: Theme.colors.border.subtle,
        surfaceDisabled: Theme.colors.elevated,
        onSurfaceDisabled: Theme.colors.text.dim,
        inverseSurface: Theme.colors.foreground,
        inverseOnSurface: Theme.colors.card,
        inversePrimary: '#FFB59A',
        elevation: {
            ...MD3LightTheme.colors.elevation,
            level0: 'transparent',
            level1: Theme.colors.card,
            level2: Theme.colors.canvas,
            level3: Theme.colors.elevated,
        },
    },
};

export default paperTheme;
