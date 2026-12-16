type LabType = [number, number, number];

const to_linear = (channel: number) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
const to_gamma = (channel: number) => (channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055);

const to_lab = (hex: string): LabType => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map(index => to_linear(parseInt(hex.slice(index, index + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};

const to_hex = ([lightness, a, b]: LabType) => {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  return `#${rgb
    .map(channel =>
      Math.round(Math.min(1, Math.max(0, to_gamma(channel))) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
};

const shade = ([lightness, a, b]: LabType, light: number, chroma: number) => to_hex([lightness * light, a * chroma, b * chroma]);
const tint = ([lightness, a, b]: LabType, light: number, chroma: number) => to_hex([lightness + (1 - lightness) * light, a * chroma, b * chroma]);

const logo_tones = (accent: string) => {
  const lab = to_lab(accent);
  return [shade(lab, 0.363, 0.41), shade(lab, 0.538, 0.6), shade(lab, 0.722, 0.87), accent, tint(lab, 0.67, 0.64), tint(lab, 0.835, 0.31)];
};

const logo_svg = ([darkest = '#10141a', darker = '#15191a', dark = '#1d2123', accent = '#d3f23f', light = '#dcf853']: string[]) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="v-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${dark}"/><stop offset="100%" stop-color="${darkest}"/></linearGradient><radialGradient id="v-acid" cx="25%" cy="15%" r="90%"><stop offset="0%" stop-color="${light}"/><stop offset="65%" stop-color="${accent}"/><stop offset="100%" stop-color="${accent}"/></radialGradient></defs><rect x="2" y="2" width="60" height="60" rx="16" fill="url(#v-bg)" stroke="${darker}" stroke-width="2"/><path d="M17.5 14.5C21.5 14.5 25.2 18.2 32 25C38.8 18.2 42.5 14.5 46.5 14.5C48.7 14.5 49.5 15.3 49.5 17.5C49.5 21.5 45.8 25.2 39 32C45.8 38.8 49.5 42.5 49.5 46.5C49.5 48.7 48.7 49.5 46.5 49.5C42.5 49.5 38.8 45.8 32 39C25.2 45.8 21.5 49.5 17.5 49.5C15.3 49.5 14.5 48.7 14.5 46.5C14.5 42.5 18.2 38.8 25 32C18.2 25.2 14.5 21.5 14.5 17.5C14.5 15.3 15.3 14.5 17.5 14.5Z" fill="url(#v-acid)"/><circle cx="32" cy="32" r="4.2" fill="${darkest}"/></svg>`;

export { logo_svg, logo_tones };
