# Icon File Type plugin

Obsidian plugin (TypeScript, esbuild). Entry `main.ts`; icon definitions and extension helpers live in `src/icons.ts`, settings UI in `src/settings.ts`, shared types in `src/types.ts`.

- `npm run dev` / `npm run build` / `npm run lint` / `npm test` (obsidianmd eslint rules must stay clean)
- Dev loop: build, copy `main.js manifest.json styles.css` into `<vault>/.obsidian/plugins/icon-file-type/`, then use the `obsidian-cli` skill (`obsidian plugin:reload id=icon-file-type`, `obsidian dev:errors`).
- Never change the plugin `id`. `main.js` is not committed.
- Release: see CONTRIBUTING.md (`npm version`, push main then the tag; the Release workflow publishes). The tag must equal the manifest version, no `v` prefix.
