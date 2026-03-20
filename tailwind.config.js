/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
    theme: {
        extend: {
            colors: {
                primary: '#FF5733',
                secondary: '#7B2CBF',
                accent: '#C1FF72',
                background: '#000000',
                foreground: '#FFFFFF',
                card: '#0D0D0D',
                muted: '#1A1A1A',
                border: 'rgba(255, 255, 255, 0.12)',
                'border-strong': 'rgba(255, 255, 255, 0.20)',
                'card-foreground': '#FFFFFF',
                'muted-foreground': '#888888',
            },
            fontFamily: {
                sans: ['Outfit-Regular'],
                'sans-medium': ['Outfit-Medium'],
                'sans-bold': ['Outfit-Bold'],
                'sans-black': ['Outfit-Black'],

                display: ['Syne-Regular'],
                'display-bold': ['Syne-Bold'],
                'display-extra-bold': ['Syne-ExtraBold'],

                num: ['SpaceGrotesk-Regular'],
                'num-medium': ['SpaceGrotesk-Medium'],
                'num-bold': ['SpaceGrotesk-Bold'],
            },
        },
    },
    plugins: [],
}
