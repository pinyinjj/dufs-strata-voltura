import { logo_tones } from '../common';
import type { ConfigType, FontSourceType, FooterType, LogoType, OverridesType, PaletteType, ResolvedConfigType, ThemeModeType } from '../types';

const HEX = /^#[0-9a-f]{6}$/i;

const MINIMUM_CHUNK = 1024 * 1024;

const THEME_MODES = new Set<unknown>(['dark', 'light', 'system']);

const AUTO_LOGO = 'auto';

const FOOTER: FooterType = { text: 'voltura × strata ·', label: 'dufs', href: 'https://github.com/sigoden/dufs' };

const DEFAULTS: ConfigType = {
  title: 'Voltura',
  theme: 'dark',
  footer: FOOTER,
  fonts: {
    sans: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI Variable Text", "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, "SFMono-Regular", "Cascadia Mono", "Cascadia Code", "Consolas", "Liberation Mono", "PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", monospace',
    google: 'local',
  },
  colors: {
    dark: {
      bg: '#15191a',
      surface: '#1d2123',
      elevated: '#232729',
      border: '#262b2c',
      text: '#ecefe8',
      muted: '#7a8278',
      dim: '#4a5048',
      accent: '#d3f23f',
      on_accent: '#14181a',
      red: '#ec6a5e',
      green: '#8fe27a',
    },
    light: {
      bg: '#f4f6ef',
      surface: '#ffffff',
      elevated: '#eaede2',
      border: '#d8ded0',
      text: '#14181a',
      muted: '#525a4f',
      dim: '#838b7f',
      accent: '#d3f23f',
      on_accent: '#14181a',
      red: '#c94338',
      green: '#2b8a3e',
    },
  },
  logo: { tones: ['#10141a', '#15191a', '#1d2123', '#d3f23f', '#dcf853', '#ecefe8'], file: null },
  upload: { chunk_size: 64 * 1024 * 1024 },
};

const is_object = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const is_text = (value: unknown): value is string => typeof value === 'string' && !!value.trim();
const is_hex = (value: unknown): value is string => typeof value === 'string' && HEX.test(value);
const is_mode = (value: unknown): value is ThemeModeType => THEME_MODES.has(value);
const is_font_source = (value: unknown): value is FontSourceType => typeof value === 'boolean' || value === 'local';
const is_chunk = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= MINIMUM_CHUNK;

const resolve = (input: unknown): ResolvedConfigType => {
  const issues: string[] = [];

  const section = (value: unknown, shape: object, path: string) => {
    if (value === undefined) return {};
    if (!is_object(value)) {
      issues.push(path ? `${path} (must be an object)` : 'everything (the file must be a json object)');
      return {};
    }
    for (const key of Object.keys(value)) if (!(key in shape)) issues.push(`${path ? `${path}.` : ''}${key} (unknown key)`);
    return value;
  };

  const pick = <Value>(value: unknown, fallback: Value, valid: (candidate: unknown) => candidate is Value, path: string, reason: string): Value => {
    if (value === undefined) return fallback;
    if (valid(value)) return value;
    issues.push(`${path} (${reason})`);
    return fallback;
  };

  const palette = (value: unknown, base: PaletteType, path: string): PaletteType => {
    const entries = section(value, base, path);
    return Object.fromEntries(Object.entries(base).map(([key, fallback]) => [key, pick(entries[key], fallback, is_hex, `${path}.${key}`, 'must be a #rrggbb colour')])) as PaletteType;
  };

  const footer = (value: unknown): FooterType | false => {
    if (value === false) return false;
    const entries = section(value, FOOTER, 'footer');
    return {
      text: pick(entries.text, FOOTER.text, is_text, 'footer.text', 'must be a non-empty string'),
      label: pick(entries.label, FOOTER.label, is_text, 'footer.label', 'must be a non-empty string'),
      href: pick(entries.href, FOOTER.href, is_text, 'footer.href', 'must be a non-empty string'),
    };
  };

  const brand = (value: unknown, accent: string): LogoType => {
    const auto = accent === DEFAULTS.colors.dark.accent ? DEFAULTS.logo : { tones: logo_tones(accent), file: null };
    if (value === undefined || value === AUTO_LOGO) return auto;
    if (is_text(value)) return { tones: auto.tones, file: value };
    if (Array.isArray(value) && value.length === 6 && value.every(is_hex)) return { tones: value, file: null };
    issues.push(`logo (must be "${AUTO_LOGO}", a file name, or six #rrggbb colours)`);
    return auto;
  };

  const root = section(input, DEFAULTS, '');
  const fonts = section(root.fonts, DEFAULTS.fonts, 'fonts');
  const colors = section(root.colors, DEFAULTS.colors, 'colors');
  const upload = section(root.upload, DEFAULTS.upload, 'upload');
  const dark = palette(colors.dark, DEFAULTS.colors.dark, 'colors.dark');

  const config: ConfigType = {
    title: pick(root.title, DEFAULTS.title, is_text, 'title', 'must be a non-empty string'),
    theme: pick(root.theme, DEFAULTS.theme, is_mode, 'theme', 'must be "dark", "light" or "system"'),
    footer: footer(root.footer),
    fonts: {
      sans: pick(fonts.sans, DEFAULTS.fonts.sans, is_text, 'fonts.sans', 'must be a non-empty string'),
      mono: pick(fonts.mono, DEFAULTS.fonts.mono, is_text, 'fonts.mono', 'must be a non-empty string'),
      google: pick(fonts.google, DEFAULTS.fonts.google, is_font_source, 'fonts.google', 'must be true, false or "local"'),
    },
    colors: { dark, light: palette(colors.light, DEFAULTS.colors.light, 'colors.light') },
    logo: brand(root.logo, dark.accent),
    upload: { chunk_size: pick(upload.chunk_size, DEFAULTS.upload.chunk_size, is_chunk, 'upload.chunk_size', `must be a whole number of bytes, at least ${MINIMUM_CHUNK}`) },
  };

  return { config, issues };
};

const defaults_file = (): OverridesType => ({ ...DEFAULTS, logo: AUTO_LOGO });

const config: ConfigType = structuredClone(DEFAULTS);

const bootstrap = (input: unknown) => {
  const { config: resolved, issues } = resolve(input);
  Object.assign(config, resolved);
  return issues;
};

export { bootstrap, config, DEFAULTS, defaults_file };
