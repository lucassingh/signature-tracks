import { createTheme } from '@mui/material/styles';
import type { ThemeOptions } from '@mui/material/styles';
import { darkPalette } from './palettes';

const baseTheme: ThemeOptions = {
    typography: {
        fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
        h1: {
            fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
            fontSize: '2.5rem',
            fontWeight: 700, // Bold para headers principales
            lineHeight: 1.2,
        },
        h2: {
            fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
            fontSize: '2rem',
            fontWeight: 700,
            lineHeight: 1.3,
        },
        h3: {
            fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
            fontSize: '1.75rem',
            fontWeight: 600, // Semi-bold
            lineHeight: 1.3,
        },
        h4: {
            fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
            fontSize: '1.5rem',
            fontWeight: 600,
            lineHeight: 1.4,
        },
        h5: {
            fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
            fontSize: '1.25rem',
            fontWeight: 600,
            lineHeight: 1.4,
        },
        h6: {
            fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
            fontSize: '1.1rem',
            fontWeight: 500, // Medium
            lineHeight: 1.4,
        },
        subtitle1: {
            fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
            fontWeight: 500,
            fontSize: '1rem',
            lineHeight: 1.5,
        },
        subtitle2: {
            fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
            fontWeight: 400,
            fontSize: '0.875rem',
            lineHeight: 1.5,
        },
        body1: {
            fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
            fontWeight: 400, // Regular para body
            fontSize: '1rem',
            lineHeight: 1.6,
        },
        body2: {
            fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
            fontWeight: 300, // Light para body secundario
            fontSize: '0.875rem',
            lineHeight: 1.6,
        },
        button: {
            fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
            fontWeight: 500, // Medium para botones
            textTransform: 'none', // Para mantener el texto normal
            fontSize: '0.875rem',
        },
        caption: {
            fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
            fontWeight: 300,
            fontSize: '0.75rem',
            lineHeight: 1.4,
        },
        overline: {
            fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
            fontWeight: 400,
            fontSize: '0.75rem',
            lineHeight: 1.4,
            textTransform: 'uppercase',
        },
    },
    breakpoints: {
        values: {
            xs: 0,
            sm: 600,
            md: 900,
            lg: 1200,
            xl: 1536,
        },
    },
};

// Función simplificada que siempre retorna dark theme
export const createAppTheme = () => {
    return createTheme({
        ...baseTheme,
        palette: {
            mode: 'dark',
            ...darkPalette,
        },
        components: {
            MuiButton: {
                styleOverrides: {
                    root: ({ theme }) => ({
                        textTransform: 'none',
                        borderRadius: '8px',
                        backgroundColor: theme.palette.primary.main,
                        color: theme.palette.primary.contrastText,
                        fontWeight: 500,
                        [theme.breakpoints.down('md')]: {
                            padding: '8px 12px',
                            fontSize: '0.875rem',
                        },
                        '&:hover': {
                            backgroundColor: theme.palette.primary.dark,
                        },
                    }),
                },
            },
            MuiCard: {
                styleOverrides: {
                    root: ({ theme }) => ({
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        backgroundColor: theme.palette.background.paper,
                        [theme.breakpoints.up('lg')]: {
                            padding: theme.spacing(3),
                        },
                        [theme.breakpoints.only('md')]: {
                            padding: theme.spacing(2),
                        },
                        [theme.breakpoints.down('sm')]: {
                            padding: theme.spacing(1),
                        },
                    }),
                },
            },
            MuiAppBar: {
                styleOverrides: {
                    root: ({ theme }) => ({
                        backgroundColor: theme.palette.primary.main,
                        [theme.breakpoints.down('md')]: {
                            paddingLeft: theme.spacing(2),
                            paddingRight: theme.spacing(2),
                        },
                    }),
                },
            },
            MuiTypography: {
                styleOverrides: {
                    root: {
                        // Estilos globales adicionales para Typography si los necesitas
                    },
                },
            },
        },
    });
};

export type AppTheme = ReturnType<typeof createAppTheme>;