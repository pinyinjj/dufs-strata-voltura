import { safe } from 'safe-wrapper';
import type { ConfigType, PaletteType, ThemeModeType, ThemeType } from '../types';

const APPEARANCE_KEY = 'strata-appearance';
const THEME_KEY = 'strata-theme';
const DEFAULT_THEME_KEY = 'strata-default-theme';
const STYLE_ID = 'strata-appearance';
const FONTS_ID = 'strata-fonts';
const PREFERS_LIGHT = '(prefers-color-scheme: light)';

const variables = (palette: PaletteType, accent_alpha: number, is_light: boolean) =>
  [
    ...Object.entries(palette).map(([key, value]) => `--color-${key.replaceAll('_', '-')}:${value}`),
    `--color-accent-dim:color-mix(in srgb,${palette.accent} ${accent_alpha}%,transparent)`,
    `--color-accent-hi:color-mix(in srgb,${palette.accent} 82%,white)`,
    `--color-accent-lo:color-mix(in srgb,${palette.accent} 92%,black)`,
    `--color-accent-deep:color-mix(in srgb,${palette.accent} 82%,black)`,
    `--color-accent-ink:${is_light ? `color-mix(in srgb,${palette.accent} 48%,${palette.text})` : palette.accent}`,
    `--color-border-strong:color-mix(in srgb,${palette.border} 72%,${palette.text})`,
    '--color-citrine:#b8c44a',
  ].join(';');

const family = (stack: string, weights: string) => {
  const name =
    stack
      .split(',')[0]
      ?.trim()
      .replace(/^["']|["']$/g, '') ?? stack;
  return `family=${encodeURIComponent(name).replace(/%20/g, '+')}:wght@${weights}`;
};

const appearance_css = ({ colors, fonts }: ConfigType) =>
  `:root{${variables(colors.dark, 14, false)};--font-sans:${fonts.sans};--font-display:"Space Grotesk",${fonts.sans};--font-mono:${fonts.mono}}:root.light{${variables(colors.light, 14, true)}}`;

const fonts_url = ({ fonts }: ConfigType) =>
  `https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&${family(fonts.sans, '400;500;600')}&${family(fonts.mono, '400;500')}&display=swap`;

const element = <Tag extends 'style' | 'link'>(tag: Tag, id: string): HTMLElementTagNameMap[Tag] => {
  const existing = document.getElementById(id);
  if (existing instanceof (tag === 'style' ? HTMLStyleElement : HTMLLinkElement)) return existing as HTMLElementTagNameMap[Tag];
  const created = document.createElement(tag);
  created.id = id;
  document.head.appendChild(created);
  return created;
};

const show_theme = (theme: ThemeType) => document.documentElement.classList.toggle('light', theme === 'light');

const choose_theme = (theme: ThemeType) => {
  show_theme(theme);
  safe(() => localStorage.setItem(THEME_KEY, theme))();
};

const apply_theme = (mode: ThemeModeType) => {
  safe(() => localStorage.setItem(DEFAULT_THEME_KEY, mode))();
  const follow = () => {
    const [, chosen] = safe(() => localStorage.getItem(THEME_KEY))();
    if (chosen) return;
    show_theme(mode === 'system' ? (matchMedia(PREFERS_LIGHT).matches ? 'light' : 'dark') : mode);
  };
  follow();
  if (mode === 'system') matchMedia(PREFERS_LIGHT).addEventListener('change', follow);
};

const apply_appearance = (config: ConfigType, icon: string, local_fonts_href?: string) => {
  const css = appearance_css(config);
  element('style', STYLE_ID).textContent = css;
  safe(() => localStorage.setItem(APPEARANCE_KEY, css))();
  apply_theme(config.theme);

  const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (favicon) favicon.href = icon;

  const href = config.fonts.google === true ? fonts_url(config) : config.fonts.google === 'local' ? local_fonts_href : undefined;
  if (!href) {
    document.getElementById(FONTS_ID)?.remove();
    return;
  }
  const fonts = element('link', FONTS_ID);
  fonts.rel = 'stylesheet';
  fonts.href = href;
};

export { appearance_css, apply_appearance, choose_theme };
