export const theme = {
  colors: {
    primary: '#667eea',
    secondary: '#764ba2',
    success: '#28a745',
    danger: '#dc3545',
    warning: '#ffc107',
    info: '#17a2b8',
    light: '#f8f9fa',
    dark: '#343a40',
    white: '#ffffff',
    black: '#000000',
    gray: '#6c757d',
    lightGray: '#e9ecef',
    border: '#dee2e6',
    background: '#f5f5f5',
  },
  fonts: {
    primary: "'Yekan Bakh', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    mono: "source-code-pro, Menlo, Monaco, Consolas, 'Courier New', monospace",
  },
  direction: 'rtl',
  textAlign: 'right',
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px',
  },
  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
  },
  shadows: {
    sm: '0 2px 4px rgba(0,0,0,0.1)',
    md: '0 4px 8px rgba(0,0,0,0.1)',
    lg: '0 8px 16px rgba(0,0,0,0.1)',
  },
  breakpoints: {
    mobile: '768px',
    tablet: '1024px',
    desktop: '1200px',
  },
};

export const rtlStyles = {
  direction: 'rtl !important',
  textAlign: 'right !important',
  fontFamily: `${theme.fonts.primary} !important`,
};

export const inputStyles = {
  ...rtlStyles,
  padding: '10px 12px',
  border: '1px solid #ddd',
  borderRadius: theme.borderRadius.sm,
  fontSize: '0.9rem',
  fontFamily: `${theme.fonts.primary} !important`,
};

export const buttonStyles = {
  ...rtlStyles,
  border: 'none',
  borderRadius: theme.borderRadius.sm,
  cursor: 'pointer',
  fontFamily: `${theme.fonts.primary} !important`,
  transition: 'all 0.3s ease',
};
