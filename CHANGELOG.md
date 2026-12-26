# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.2] - 2026-12-26

### Fixed
- Replaced `instanceof win.HTMLElement` in `isHTMLElement()` with a cross-window-safe `nodeType`/`namespaceURI` check to satisfy `obsidianmd/prefer-instanceof` without using deprecated `Node.instanceOf()`.
- Extracted the legacy settings tab renderer into `renderLegacy()` so internal re-renders no longer call deprecated `PluginSettingTab.display()`.

## [1.2.1] - 2026-12-26

### Added
- Declarative settings API (`getSettingDefinitions()`, `getControlValue()`, `setControlValue()`) so plugin settings appear in Obsidian 1.13+ settings search, while keeping `display()` as a fallback for older Obsidian versions.

### Changed
- Raised `minAppVersion` to `1.1.0` to match `ExtraButtonComponent.setTooltip()`.
- Replaced `doc.createElement('span')` with Obsidian's `createSpan()` helper, removed deprecated `SliderComponent.setDynamicTooltip()`, and replaced deprecated `Node.instanceOf()` with a cross-window-safe `HTMLElement` check.

## [1.2.0] - 2026-12-25

### Added
- Settings tab to toggle Markdown (`.md`), Canvas (`.canvas`), and Base (`.base`) icons, enable/disable views, adjust icon sizing (`1em` or fixed px), hide specific extensions, and define custom extension icon mappings.
- Support for **Bookmarks**, **Search results**, and **Tab headers** in addition to the File Explorer.
- Distinct icons for `.canvas` and `.base`, plus expanded built-in file types (`.txt`, `.rtf`, `.log`, `.tsv`, `.toml`, `.ini`, `.sql`, `.heic`, `.avif`, `.ico`, `.jsx`, `.tsx`, `.sh`, `.bash`, `.go`, `.rs`, `.java`, `.c`, `.cpp`, `.mobi`, `.azw3`).
- Unit test suite (`npm test`) using Node's built-in test runner.

### Changed
- Replaced 512×512 PNG icons with crisp inline SVG icons rendered through a per-document `<symbol>` sprite (reducing bundle size and avoiding base64 duplication across DOM rows).
- Improved badge text contrast on light backgrounds (e.g. yellow `JS`/`ZIP` badges), added `aria-hidden="true"` for screen readers, and switched CSS spacing to RTL-friendly logical properties.
- Updated `MutationObserver` to apply icons incrementally to added/changed rows and track File Explorer leaves across layout changes and popout windows.
- Enabled full TypeScript `strict` mode.

### Fixed
- Extensionless files named like known extensions (e.g. `notes/md` or `archive/zip`) and dotfiles no longer get false icons.
- Extension lookup no longer matches `Object.prototype` keys (e.g. `file.toString`).

## [1.1.2] - 2026-12-25

### Changed
- Vault event listeners are now registered after the layout is ready, so the plugin no longer handles the `create` event Obsidian fires for each file on startup.

## [1.1.1] - 2026-11-11

### Fixed
- Removed the `:has()` selector from the stylesheet (performance lint warning); rows with an icon now get an `ift-has-icon` class instead.

## [1.1.0] - 2026-03-23

### Added
- Obsidian color logo icon for `.md` and `.canvas` files

## [1.0.0] - Initial release

### Added
- File-type icons for Office documents (PDF, Word, Excel, PowerPoint), images, audio, video, archives, data files, and code files
