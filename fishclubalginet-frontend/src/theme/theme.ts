import { createTheme, type MantineColorsTuple } from '@mantine/core';

/**
 * Tokens de color aprobados del estilo «Embalse» (NFR-008 / maqueta.html).
 * Garantizan contraste >= 4,5:1 para texto normal y jerarquía coherente.
 */
export const EMBALSE_COLORS = {
  headerBg: '#082F32',
  heroBg: '#0B4445',
  textPrimary: '#0C3636',
  textMuted: '#466762',
  pageBg: '#F2F3E9',
  surface: '#FFFEFA',
  border: '#DFE4D8',
  divider: '#DCE5DE',
  ctaBg: '#FFBF62',
  ctaHover: '#F2AF4A',
  ctaText: '#152F2D',
  selectedBg: '#126054',
  selectedText: '#FFFFFF',
  mintBg: '#B4EDC9',
  mintText: '#0C4237',
  secondaryBg: '#DCE7DC',
  secondaryText: '#143B3A',
  rankChipBg: '#E6EEE6',
  rankFirstBg: '#FFDA90',
  waveAccent: '#92E0BB',
  progressFill: '#147363',
  focusRing: '#DB7734',
  errorBg: '#FDECEC',
  errorBorder: '#D96B6B',
  errorText: '#842029',
} as const;

const embalseScale: MantineColorsTuple = [
  '#EDF5EF',
  '#DCE7DC',
  '#B4EDC9',
  '#8CD6B4',
  '#52AC8F',
  '#1F7E6D',
  '#126054',
  '#0E4E47',
  '#0B4445',
  '#082F32',
];

const ambarScale: MantineColorsTuple = [
  '#FFF8EA',
  '#FFEDCA',
  '#FFDA90',
  '#FFCC75',
  '#FFBF62',
  '#F2AF4A',
  '#DB7734',
  '#B45B20',
  '#8C4416',
  '#632E0D',
];

export const theme = createTheme({
  primaryColor: 'embalse',
  primaryShade: 6,

  colors: {
    embalse: embalseScale,
    ambar: ambarScale,
  },

  white: EMBALSE_COLORS.surface,
  black: EMBALSE_COLORS.textPrimary,

  fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
  headings: {
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    fontWeight: '700',
  },

  fontSizes: {
    xs: '0.875rem',
    sm: '0.9375rem',
    md: '1.0625rem', // 17 px
    lg: '1.1875rem',
    xl: '1.4375rem',
  },

  radius: {
    xs: '6px',
    sm: '10px',
    md: '12px',
    lg: '20px',
    xl: '24px',
  },

  defaultRadius: 'md',
  focusRing: 'auto',

  components: {
    Button: {
      defaultProps: {
        size: 'md',
        radius: 'md',
      },
      styles: {
        root: {
          minHeight: 48,
          fontWeight: 650,
        },
      },
    },
    TextInput: {
      defaultProps: {
        size: 'md',
        radius: 'md',
      },
      styles: {
        input: {
          minHeight: 48,
          fontSize: 17,
          backgroundColor: EMBALSE_COLORS.surface,
          borderColor: '#BAC7BD',
          color: EMBALSE_COLORS.textPrimary,
        },
        label: {
          fontWeight: 600,
          color: EMBALSE_COLORS.textPrimary,
          marginBottom: 4,
        },
      },
    },
    PasswordInput: {
      defaultProps: {
        size: 'md',
        radius: 'md',
        visibilityToggleButtonProps: {
          'aria-label': 'Alternar visibilidad de clave',
        },
      },
      styles: {
        input: {
          minHeight: 48,
          fontSize: 17,
          backgroundColor: EMBALSE_COLORS.surface,
          borderColor: '#BAC7BD',
          color: EMBALSE_COLORS.textPrimary,
        },
        innerInput: {
          minHeight: 48,
          fontSize: 17,
          color: EMBALSE_COLORS.textPrimary,
        },
        label: {
          fontWeight: 600,
          color: EMBALSE_COLORS.textPrimary,
          marginBottom: 4,
        },
      },
    },
    Select: {
      defaultProps: {
        size: 'md',
        radius: 'md',
      },
      styles: {
        input: {
          minHeight: 48,
          fontSize: 17,
          backgroundColor: EMBALSE_COLORS.surface,
          borderColor: '#BAC7BD',
          color: EMBALSE_COLORS.textPrimary,
        },
        label: {
          fontWeight: 600,
          color: EMBALSE_COLORS.textPrimary,
          marginBottom: 4,
        },
      },
    },
    NumberInput: {
      defaultProps: {
        size: 'md',
        radius: 'md',
      },
      styles: {
        input: {
          minHeight: 48,
          fontSize: 17,
          backgroundColor: EMBALSE_COLORS.surface,
          borderColor: '#BAC7BD',
          color: EMBALSE_COLORS.textPrimary,
        },
        label: {
          fontWeight: 600,
          color: EMBALSE_COLORS.textPrimary,
          marginBottom: 4,
        },
      },
    },
    NavLink: {
      styles: {
        root: {
          minHeight: 48,
          borderRadius: 12,
          fontWeight: 600,
        },
      },
    },
    Tabs: {
      styles: {
        tab: {
          minHeight: 48,
          fontWeight: 600,
        },
      },
    },
    ActionIcon: {
      defaultProps: {
        size: 'lg',
        radius: 'md',
      },
      styles: {
        root: {
          minWidth: 48,
          minHeight: 48,
        },
      },
    },
    Badge: {
      styles: {
        root: {
          flexShrink: 0,
        },
      },
    },
    Table: {
      defaultProps: {
        stripedColor: '#F7F9F4',
        highlightOnHoverColor: '#EDF5EF',
        borderColor: EMBALSE_COLORS.divider,
      },
      styles: {
        thead: {
          backgroundColor: '#EDF5EF',
        },
        th: {
          color: EMBALSE_COLORS.textPrimary,
          fontWeight: 700,
        },
      },
    },
    Paper: {
      defaultProps: {
        radius: 'lg',
      },
      styles: {
        root: {
          backgroundColor: EMBALSE_COLORS.surface,
          borderColor: EMBALSE_COLORS.border,
        },
      },
    },
    Card: {
      defaultProps: {
        radius: 'xl',
      },
      styles: {
        root: {
          backgroundColor: EMBALSE_COLORS.surface,
          borderColor: EMBALSE_COLORS.border,
        },
      },
    },
    Modal: {
      defaultProps: {
        radius: 'lg',
        centered: true,
      },
      styles: {
        content: {
          backgroundColor: EMBALSE_COLORS.surface,
          color: EMBALSE_COLORS.textPrimary,
        },
        overlay: {
          backgroundColor: 'rgba(5, 45, 50, 0.67)',
        },
      },
    },
  },
});
