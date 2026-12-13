import { describe, it, expect } from 'vitest';
import { EMBALSE_COLORS, theme } from '../theme';

describe('Tema Embalse (NFR-008)', () => {
  it('define exactamente la paleta aprobada de la maqueta', () => {
    expect(EMBALSE_COLORS.headerBg).toBe('#082F32');
    expect(EMBALSE_COLORS.heroBg).toBe('#0B4445');
    expect(EMBALSE_COLORS.textPrimary).toBe('#0C3636');
    expect(EMBALSE_COLORS.textMuted).toBe('#466762');
    expect(EMBALSE_COLORS.pageBg).toBe('#F2F3E9');
    expect(EMBALSE_COLORS.surface).toBe('#FFFEFA');
    expect(EMBALSE_COLORS.ctaBg).toBe('#FFBF62');
    expect(EMBALSE_COLORS.ctaText).toBe('#152F2D');
    expect(EMBALSE_COLORS.selectedBg).toBe('#126054');
    expect(EMBALSE_COLORS.mintBg).toBe('#B4EDC9');
    expect(EMBALSE_COLORS.mintText).toBe('#0C4237');
    expect(EMBALSE_COLORS.focusRing).toBe('#DB7734');
  });

  it('configura el tema Mantine con color primario embalse y tipografía legible', () => {
    expect(theme.primaryColor).toBe('embalse');
    expect(theme.colors?.embalse).toHaveLength(10);
    expect(theme.colors?.embalse).toContain('#126054');
    expect(theme.colors?.embalse).toContain('#082F32');
    expect(theme.fontFamily).toContain('Inter');
    expect(theme.fontFamily).toContain('system-ui');
  });

  it('establece objetivos táctiles mínimos de 48 px en controles interactivos', () => {
    const buttonStyles = theme.components?.Button?.styles as
      | { root?: { minHeight?: number } }
      | undefined;
    const textInputStyles = theme.components?.TextInput?.styles as
      | { input?: { minHeight?: number; fontSize?: number } }
      | undefined;
    const passwordInputStyles = theme.components?.PasswordInput?.styles as
      | { input?: { minHeight?: number; fontSize?: number } }
      | undefined;
    const navLinkStyles = theme.components?.NavLink?.styles as
      | { root?: { minHeight?: number } }
      | undefined;
    const actionIconStyles = theme.components?.ActionIcon?.styles as
      | { root?: { minWidth?: number; minHeight?: number } }
      | undefined;
    const passwordInnerStyles = theme.components?.PasswordInput?.styles as
      | { innerInput?: { minHeight?: number } }
      | undefined;
    const passwordDefaults = theme.components?.PasswordInput?.defaultProps as
      | { visibilityToggleButtonProps?: Record<string, string> }
      | undefined;

    expect(buttonStyles?.root?.minHeight).toBeGreaterThanOrEqual(48);
    expect(textInputStyles?.input?.minHeight).toBeGreaterThanOrEqual(48);
    expect(textInputStyles?.input?.fontSize).toBeGreaterThanOrEqual(17);
    expect(passwordInputStyles?.input?.minHeight).toBeGreaterThanOrEqual(48);
    expect(passwordInnerStyles?.innerInput?.minHeight).toBeGreaterThanOrEqual(48);
    expect(passwordDefaults?.visibilityToggleButtonProps?.['aria-label']).toBeTruthy();
    expect(navLinkStyles?.root?.minHeight).toBeGreaterThanOrEqual(48);
    expect(actionIconStyles?.root?.minWidth).toBeGreaterThanOrEqual(48);
    expect(actionIconStyles?.root?.minHeight).toBeGreaterThanOrEqual(48);
  });

  it('configura componentes compartidos de tabla e insignias coherentes con Embalse', () => {
    const badgeStyles = theme.components?.Badge?.styles as
      | { root?: { flexShrink?: number } }
      | undefined;
    const tableDefaults = theme.components?.Table?.defaultProps as
      | { borderColor?: string }
      | undefined;

    expect(badgeStyles?.root?.flexShrink).toBe(0);
    expect(tableDefaults?.borderColor).toBe(EMBALSE_COLORS.divider);
  });
});
