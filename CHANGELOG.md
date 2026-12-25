# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
