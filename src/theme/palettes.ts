import type { PaletteColor, PaletteColorOptions } from "@mui/material";

declare module '@mui/material/styles' {
    interface Palette {
        tertiary: PaletteColor;
        extra1: PaletteColor;
        extra2: PaletteColor;
    }
    interface PaletteOptions {
        tertiary?: PaletteColorOptions;
        extra1?: PaletteColorOptions;
        extra2?: PaletteColorOptions;
    }
}

export const darkPalette = {
    primary: {
        main: '#65d7f4',
        contrastText: '#000000',
    },
    secondary: {
        main: '#65d7f4',
        contrastText: '#000000',
    },
    tertiary: {
        main: '#65d7f4',
        contrastText: '#000000',
    },
    extra1: {
        main: '#65d7f4',
        contrastText: '#000000',
    },
    extra2: {
        main: '#65d7f4',
        contrastText: '#000000',
    },
    background: {
        default: '#000000',
        paper: '#121212',
    },
    text: {
        primary: '#FFFFFF',
        secondary: '#CCCCCC',
    },
};
