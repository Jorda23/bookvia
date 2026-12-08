import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#25231f', contrastText: '#fffdf8' },
    secondary: { main: '#b89354' },
    background: { default: '#faf9f6', paper: '#ffffff' },
    text: { primary: '#25231f', secondary: '#716d64' },
  },
  typography: {
    fontFamily: 'Roboto, Arial, sans-serif',
    h1: { fontFamily: 'Roboto, Arial, sans-serif' },
    h2: { fontFamily: 'Roboto, Arial, sans-serif' },
    h3: { fontFamily: 'Roboto, Arial, sans-serif' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 16 },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 999, paddingInline: 18 } } },
    MuiPaper: { styleOverrides: { rounded: { border: '1px solid #eeece7' } } },
  },
});

export default theme;
