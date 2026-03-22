
export const Theme = {
    colors: {
        background: '#000000',
        foreground: '#FFFFFF',
        card: '#0D0D0D', // Slightly lighter than pure black
        elevated: '#161616', // For nested or active elements
        
        // Brand Colors
        primary: '#FF5733',
        secondary: '#7B2CBF',
        accent: '#C1FF72',
        
        // Border System (Standardizing)
        border: {
            subtle: 'rgba(255, 255, 255, 0.08)',
            default: 'rgba(255, 255, 255, 0.12)', // Increased from 0.05/0.06
            medium: 'rgba(255, 255, 255, 0.20)', // For interactive elements
            strong: 'rgba(255, 255, 255, 0.35)', // For focused/alert elements
        },
        
        // Text
        text: {
            primary: '#FFFFFF',
            secondary: 'rgba(255, 255, 255, 0.85)',
            muted: 'rgba(255, 255, 255, 0.7)',
            dim: 'rgba(255, 255, 255, 0.5)',
        }
    },
    
    radius: {
        xs: 6,
        sm: 8,
        md: 12,
        lg: 16,
        xl: 24,
        full: 9999,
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
