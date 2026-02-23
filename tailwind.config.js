/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                wood: {
                    50: '#fdf8f0',
                    100: '#f9eddb',
                    200: '#f2d7b0',
                    300: '#e9bb7c',
                    400: '#df9a48',
                    500: '#d6812b',
                    600: '#c46821',
                    700: '#a3501d',
                    800: '#84411f',
                    900: '#6c371c',
                    950: '#3a1b0c',
                },
                lumber: {
                    50: '#f6f5f0',
                    100: '#e8e5da',
                    200: '#d3cdb7',
                    300: '#b9af8e',
                    400: '#a4966e',
                    500: '#958560',
                    600: '#806e51',
                    700: '#685843',
                    800: '#584a3b',
                    900: '#4d4135',
                    950: '#2c231c',
                }
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            }
        },
    },
    plugins: [],
}
