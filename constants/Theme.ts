
export const Theme = {
    colors: {
        background: '#FFFFFF',
        foreground: '#000000',
        card: '#FFFFFF', // Clean White
        elevated: '#F2F2F2', // Light Grey for depth
        
        // Brand Colors (Strict 60/30/10)
        primary: '#FF5733', // 10% Orange Accent
        secondary: '#000000', // 30% Black
        accent: '#000000',
        
        // Border System (Hard Minimalist)
        border: {
            subtle: 'rgba(0, 0, 0, 0.05)',
            default: '#000000', // Hard Black
            medium: '#000000', 
            strong: '#000000', 
        },
        
        // Text (30% Black)
        text: {
            primary: '#000000',
            secondary: 'rgba(0, 0, 0, 0.85)',
            muted: 'rgba(0, 0, 0, 0.6)',
            dim: 'rgba(0, 0, 0, 0.4)',
        }
    },
    
    radius: {
        xs: 0,
        sm: 0,
        md: 0,
        lg: 0,
        xl: 0,
        full: 0,
    },
    
    spacing: {
        px: 1,
        0.25: 1,
        0.5: 2,
        1: 4,
        1.25: 5,
        1.5: 6,
        2: 8,
        2.5: 10,
        3: 12,
        3.5: 14,
        4: 16,
        5: 20,
        6: 24,
        8: 32,
        10: 40,
        12: 48,
        16: 64,
    },
    
    typography: {
        fontFamily: {
            syne: 'Syne-Bold',
            outfit: 'Outfit-Regular',
            outfitMedium: 'Outfit-Medium',
            outfitBold: 'Outfit-Bold',
            outfitBlack: 'Outfit-Black',
            spaceGrotesk: 'SpaceGrotesk-Regular',
            spaceGroteskBold: 'SpaceGrotesk-Bold',
        },
        fontSize: {
            xs: 10,
            sm: 12,
            base: 14,
            lg: 16,
            xl: 18,
            '2xl': 24,
            '3xl': 32,
            '4xl': 48,
        }
    }
};

export default Theme;
