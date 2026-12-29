# dufs-strata-voltura

A Voltura-inspired dark-luxe & daylight custom frontend theme for [dufs](https://github.com/sigoden/dufs) (`>= 0.46`), built on top of [mcking-07/dufs-strata](https://github.com/mcking-07/dufs-strata) with clean-room Voltura-style controls, drag-and-drop move, and runtime `config.json` customization.

> **中文说明**：基于 `mcking-07/dufs-strata` 二次开发的 **Voltura 风格** `dufs` 单文件前端主题，内置暗色/浅色双主题、站内拖拽移动与目录选择器、分片上传动效、代码/Markdown 预览与在线编辑，以及 `config.json` 免重启实时换肤。

---

## Preview

| Dark Theme | Light Theme |
| :---: | :---: |
| ![Voltura Dark Theme](./assets/preview-dark.png) | ![Voltura Light Theme](./assets/preview-light.png) |

| Login (Dark) | Login (Light) |
| :---: | :---: |
| ![Login Dialog Dark](./assets/preview-login-dark.png) | ![Login Dialog Light](./assets/preview-login-light.png) |

### Drag-and-Drop Move

![Drag and Drop Move](./assets/preview-drag-move.png)

---

## Features

- **Voltura Dark & Daylight Themes** — Deep charcoal-olive `#15191a` / `#1d2123` surfaces paired with `#d3f23f` acid-lime accents in dark mode, plus a tuned `#f4f6ef` / `#ffffff` daylight palette with matching hover glows and high-contrast controls.
- **Drag-and-Drop Move & Folder Picker** — Drag single or multi-selected items directly into subfolders, the `..` parent row, or ancestor breadcrumb pills (with conflict detection), or use the `move to…` dialog on mobile and keyboard.
- **Works with Both `--auth` and `-A` (No-Auth LAN)** — Shows `sign in` / account controls when `dufs` authentication is enabled, and displays a `LAN · RW` status pill with full upload/move/delete support when running in open `-A` mode.
- **Single-File Build + Live `config.json`** — All JS/CSS is bundled into one `index.html`, accompanied by `config.json` and self-hosted `fonts/` (`Space Grotesk`, `Inter`, `JetBrains Mono`) so typography renders identically offline with zero external requests. Edit `config.json` and reload the browser to customize title, theme, colors, fonts, footer, logo, or chunk size without rebuilding or restarting `dufs`.
- **Full `dufs-strata` Capabilities** — Search (`/`), keyboard navigation, multi-select floating action bar, chunked resumable uploads with equalizer indicator, folder `.zip` download, SHA-256 copy, inline text/code editing (`Ctrl/Cmd+S`), and preview for images, video, audio, PDF, Markdown, and highlighted code.

---

## Customization (`config.json`)

The release ships a complete `config.json` next to `index.html`. Any key you omit falls back to its built-in default:

```json
{
  "title": "Voltura",
  "theme": "dark",
  "footer": {
    "text": "voltura × strata ·",
    "label": "dufs",
    "href": "https://github.com/sigoden/dufs"
  },
  "fonts": {
    "sans": "\"Inter\", -apple-system, BlinkMacSystemFont, \"Segoe UI Variable Text\", \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei UI\", \"Microsoft YaHei\", system-ui, sans-serif",
    "mono": "\"JetBrains Mono\", ui-monospace, \"SFMono-Regular\", \"Cascadia Mono\", \"Cascadia Code\", \"Consolas\", \"Liberation Mono\", \"PingFang SC\", \"Microsoft YaHei UI\", \"Microsoft YaHei\", monospace",
    "google": "local"
  },
  "upload": {
    "chunk_size": 67108864
  }
}
```

- `fonts.google` supports three modes:
  - `"local"` *(default)*: loads the bundled self-hosted WOFF2 fonts from `fonts/fonts.css` beside `index.html` with zero external network requests.
  - `true`: loads fonts from the Google Fonts CDN.
  - `false`: skips web fonts and uses the built-in modern system & CJK fallback stacks.
- Set `"logo"` to `"auto"`, a custom image filename placed beside `index.html`, or an array of 6 `#rrggbb` colors.

---

## Development

Requires Node.js `>= 20.19`:

```sh
npm ci
npm run format:check
npm run lint
npm run build
```

Build outputs are written to `dist/index.html`, `dist/config.json`, and `dist/fonts/`. Deploy the entire `dist/` folder with `dufs --assets`.

---

## Credits & License

- Built on [mcking-07/dufs-strata](https://github.com/mcking-07/dufs-strata) (MIT License).
- Backend powered by [sigoden/dufs](https://github.com/sigoden/dufs).
- Visual direction and control styling inspired by the public [Voltura](https://uiverse.io/design/systems/voltura) showcase aesthetic (all CSS, components, and SVG marks in this repository are clean-room original implementations; no proprietary files are included).
- Bundled fonts (`Space Grotesk`, `Inter`, and `JetBrains Mono`) are licensed under the SIL Open Font License 1.1; see [OFL.txt](./public/fonts/OFL.txt).
- Released under the [MIT License](./LICENSE).
