/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
    theme: {
        extend: {
            colors: {
                primary: '#FF5733', // 10% Orange
                secondary: '#000000', // 30% Black
                accent: '#000000',
                background: '#FFFFFF', // 60% White
                foreground: '#000000',
                card: '#FFFFFF',
                muted: '#F2F2F2',
                border: '#000000',
                'border-strong': '#000000',
                'card-foreground': '#000000',
                'muted-foreground': 'rgba(0, 0, 0, 0.6)',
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
            borderRadius: {
                'none': '0',
                'sm': '0',
                'md': '0',
                'lg': '0',
                'xl': '0',
                '2xl': '0',
                '3xl': '0',
                'full': '0',
            },
            borderWidth: {
                DEFAULT: '1px',
                '0': '0',
                '2': '2px',
                '4': '4px',
                '8': '8px',
            },
        },
    },
    plugins: [],
}
