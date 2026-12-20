import { spaceGroteskFont } from './Typography';

const theme = {
    colors: {
        background: '#F7F7F5',
        foreground: '#15171A',
        card: '#FFFFFF',
        elevated: '#F0F2F3',
        canvas: '#FBFBFA',

        // Brand and workflow colors
        primary: '#F4511E',
        primarySoft: '#FFF0EA',
        actionPrimary: '#C9340D',
        onAction: '#FFFFFF',
        secondary: '#15171A',
        accent: '#087F8C',
        accentSoft: '#E8F5F6',
        success: '#15803D',
        successSoft: '#EAF7EE',
        warning: '#B45309',
        warningSoft: '#FFF7E6',
        danger: '#C62828',
        dangerSoft: '#FDECEC',
        info: '#1565C0',
        infoSoft: '#EAF2FF',
        locked: '#6D28D9',

        // Border system
        border: {
            subtle: '#ECEDEB',
            default: '#DCDFDA',
            medium: '#BEC5C2',
            strong: '#15171A',
        },

        // Text
        text: {
            primary: '#15171A',
            secondary: '#3E4642',
            muted: '#69736E',
            dim: '#8A918D',
        },
    },

    radius: { xs: 4, sm: 6, md: 8, lg: 8, xl: 8, full: 999 },
    spacing: { px: 1, 0.25: 1, 0.5: 2, 1: 4, 1.25: 5, 1.5: 6, 2: 8, 2.5: 10, 3: 12, 3.5: 14, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64 },
    typography: {
        fontFamily: {
            sans: spaceGroteskFont(),
            syne: spaceGroteskFont(), outfit: spaceGroteskFont(), outfitMedium: spaceGroteskFont('500'), outfitBold: spaceGroteskFont('700'), outfitBlack: spaceGroteskFont('700'),
            spaceGrotesk: spaceGroteskFont(), spaceGroteskBold: spaceGroteskFont('700'),
        },
        fontSize: { xs: 10, sm: 12, base: 14, lg: 16, xl: 18, '2xl': 24, '3xl': 32, '4xl': 48 },
    },
};

export default theme;
