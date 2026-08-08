const theme = {
    colors: {
        background: '#F6F7F9',
        foreground: '#111827',
        card: '#FFFFFF',
        elevated: '#EEF1F4',

        // Brand Colors (Strict 60/30/10)
        primary: '#F4511E',
        secondary: '#111827',
        accent: '#087F8C',
        success: '#15803D',
        warning: '#B45309',
        danger: '#C62828',
        info: '#1565C0',
        locked: '#6D28D9',

        // Border System (Hard Minimalist)
        border: {
            subtle: '#F0F1F3',
            default: '#E1E4E8',
            medium: '#C9CED6',
            strong: '#111827',
        },

        // Text (30% Black)
        text: {
            primary: '#15171A',
            secondary: '#3F4650',
            muted: '#68717D',
            dim: '#7D8794',
        },
    },

    radius: { xs: 4, sm: 6, md: 8, lg: 10, xl: 12, full: 999 },
    spacing: { px: 1, 0.25: 1, 0.5: 2, 1: 4, 1.25: 5, 1.5: 6, 2: 8, 2.5: 10, 3: 12, 3.5: 14, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64 },
    typography: {
        fontFamily: {
            syne: 'Syne-Bold', outfit: 'Outfit-Regular', outfitMedium: 'Outfit-Medium', outfitBold: 'Outfit-Bold', outfitBlack: 'Outfit-Black',
            spaceGrotesk: 'SpaceGrotesk-Regular', spaceGroteskBold: 'SpaceGrotesk-Bold',
        },
        fontSize: { xs: 10, sm: 12, base: 14, lg: 16, xl: 18, '2xl': 24, '3xl': 32, '4xl': 48 },
    },
};

export default theme;
