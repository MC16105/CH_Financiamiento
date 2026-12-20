import { createTheme } from '@mui/material/styles';

const theme = createTheme({
    palette: {
        mode: 'light',

        primary: {
            main: '#1B5E20',
            light: '#81C784',
            dark: '#174B25',
            contrastText: '#FFFFFF'
        },

        secondary: {
            main: '#80629B',
            contrastText: '#FFFFFF'
        },

        success: {
            main: '#2E7D32'
        },

        info: {
            main: '#427A9C'
        },

        warning: {
            main: '#ED6C02'
        },

        error: {
            main: '#D32F2F'
        },

        background: {
            default: '#F4F7F4',
            paper: '#FFFFFF'
        },

        text: {
            primary: '#26332B',
            secondary: '#64748B'
        },

        brand: {
            bronze: '#B58D78',
            purple: '#80629B',
            blue: '#427A9C'
        }
    },

    typography: {
        fontFamily: 'Roboto, Arial, sans-serif',

        button: {
            textTransform: 'none',
            fontWeight: 600
        }
    },

    shape: {
        borderRadius: 10
    },

    components: {
        MuiButton: {
            defaultProps: {
                disableElevation: true
            }
        },

        MuiCard: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                }
            }
        }
    }
});

export default theme;