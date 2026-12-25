# Icon File Type

An [Obsidian](https://obsidian.md/) plugin that shows crisp inline SVG file-type icons next to files in the **File Explorer**, **Bookmarks**, **Search results**, and **Tab headers**.

Markdown notes, Canvas boards, Bases, Office documents, PDFs, images, audio, video, archives, data files, code files, and eBooks each get a recognisable icon so you can distinguish them at a glance without relying on the filename extension alone.

## Features

- Zero configuration out of the box, with a settings tab when you want to customize
- Supports **File Explorer**, **Bookmarks**, **Search results**, and **Tab headers** (each toggleable)
- Optional toggles for Markdown (`.md`), Canvas (`.canvas`), and Base (`.base`) icons
- Custom extension mappings (add new extensions or override built-ins) and hidden extensions list
- Scales automatically with your theme's font size (`1em`) or a fixed pixel size
- Lightweight inline SVG sprite: no external dependencies, no network calls, works in popout windows and RTL layouts

## Supported file types

| Category      | Extensions                                                                 |
| ------------- | -------------------------------------------------------------------------- |
| Obsidian      | `.md`, `.canvas`, `.base`                                                  |
| Documents     | `.pdf`, `.doc`, `.docx`, `.odt`, `.rtf`, `.txt`, `.log`                    |
| Spreadsheets  | `.xls`, `.xlsx`, `.ods`                                                    |
| Presentations | `.ppt`, `.pptx`, `.odp`                                                    |
| Images        | `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.svg`, `.bmp`, `.tiff`, `.heic`, `.avif`, `.ico` |
| Data          | `.csv`, `.tsv`, `.json`, `.xml`, `.yaml`, `.yml`, `.toml`, `.ini`, `.sql`  |
| Archives      | `.zip`, `.rar`, `.7z`, `.tar`, `.gz`                                       |
| Audio         | `.mp3`, `.wav`, `.ogg`, `.flac`, `.m4a`, `.aac`                            |
| Video         | `.mp4`, `.mov`, `.avi`, `.mkv`, `.webm`                                    |
| Web / Code    | `.html`, `.htm`, `.css`, `.js`, `.jsx`, `.ts`, `.tsx`, `.py`, `.sh`, `.bash`, `.go`, `.rs`, `.java`, `.c`, `.cpp` |
| eBook         | `.epub`, `.mobi`, `.azw3`                                                  |

## Installation

In Obsidian, open **Settings → Community plugins → Browse**, search for **Icon File Type**, then install and enable it.

### Manual install

Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/NunoMotaRicardo/obsidian-icon-file-type/releases/latest) into `<vault>/.obsidian/plugins/icon-file-type/`, then enable the plugin in **Settings → Community plugins**.

## Development

See [docs/setup.md](./docs/setup.md). In short: `npm install`, then `npm run dev` (watch), `npm run build`, `npm run lint`, or `npm test`.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

MIT, see [LICENSE](./LICENSE).
