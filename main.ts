import { FileView, Plugin, TFile, WorkspaceLeaf } from 'obsidian';
import {
  extractExtension,
  IconSpriteManager,
  resolveIconSpec,
} from './src/icons';
import { IconFileTypeSettingTab, mergeSettings } from './src/settings';
import { DEFAULT_SETTINGS, type IconFileTypeSettings } from './src/types';

export const ICON_CLASS = 'ift-icon';
export const HAS_ICON_CLASS = 'ift-has-icon';
export const ICON_ID_ATTR = 'data-ift-id';
const SIZE_VAR = '--ift-icon-size';

interface LeafWithTabHeader extends WorkspaceLeaf {
  tabHeaderEl?: HTMLElement;
}

type WindowWithHTMLElement = Window & { HTMLElement: typeof HTMLElement };

function isHTMLElement(node: Node): node is HTMLElement {
  const win = node.win as WindowWithHTMLElement;
  return node instanceof win.HTMLElement;
}

type ViewKind = 'file-explorer' | 'bookmarks' | 'search';

interface ObservedView {
  observer: MutationObserver;
  kind: ViewKind;
}

export default class IconFileTypePlugin extends Plugin {
  settings: IconFileTypeSettings = { ...DEFAULT_SETTINGS };
  private sprites = new IconSpriteManager();
  private observers = new Map<HTMLElement, ObservedView>();
  private trackedDocs = new Set<Document>();
  private refreshTimer: number | null = null;

  async onload(): Promise<void> {
    const saved = (await this.loadData()) as Partial<IconFileTypeSettings> | null;
    this.settings = mergeSettings(saved);

    this.addSettingTab(new IconFileTypeSettingTab(this.app, this));

    this.app.workspace.onLayoutReady(() => {
      this.syncAll();

      // Registered after layout is ready to skip the 'create' event Obsidian
      // fires for each file on startup.
      this.registerEvent(
        this.app.vault.on('rename', () => this.scheduleSync())
      );
      this.registerEvent(
        this.app.vault.on('create', () => this.scheduleSync())
      );
      this.registerEvent(
        this.app.vault.on('delete', () => this.scheduleSync())
      );
    });

    this.registerEvent(
      this.app.workspace.on('layout-change', () => this.scheduleSync())
    );
    this.registerEvent(
      this.app.workspace.on('active-leaf-change', () => this.scheduleSync())
    );
    this.registerEvent(
      this.app.workspace.on('file-open', () => this.updateTabHeaders())
    );
  }

  onunload(): void {
    if (this.refreshTimer !== null) {
      window.clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }

    for (const { observer } of this.observers.values()) {
      observer.disconnect();
    }
    this.observers.clear();

    for (const doc of this.getAllDocuments()) {
      doc.querySelectorAll(`.${ICON_CLASS}`).forEach(el => el.remove());
      doc
        .querySelectorAll(`.${HAS_ICON_CLASS}`)
        .forEach(el => el.classList.remove(HAS_ICON_CLASS));
      doc.body.style.removeProperty(SIZE_VAR);
    }
    this.trackedDocs.clear();
    this.sprites.clearAll();
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    // Reset sprites so edited custom colors/labels regenerate cleanly
    this.sprites.clearAll();
    for (const doc of this.getAllDocuments()) {
      doc.querySelectorAll(`.${ICON_CLASS}`).forEach(el => el.remove());
      doc
        .querySelectorAll(`.${HAS_ICON_CLASS}`)
        .forEach(el => el.classList.remove(HAS_ICON_CLASS));
    }
    this.syncAll();
  }

  // ── Scheduling & full sync ────────────────────────────────────────────────

  private scheduleSync(): void {
    if (this.refreshTimer !== null) window.clearTimeout(this.refreshTimer);
    this.refreshTimer = window.setTimeout(() => {
      this.refreshTimer = null;
      this.syncAll();
    }, 80);
  }

  private syncAll(): void {
    this.pruneDisconnected();
    this.applySizeVariable();
    this.syncObservedView('file-explorer', '.nav-files-container', this.settings.views.fileExplorer);
    this.syncObservedView('bookmarks', '.view-content', this.settings.views.bookmarks);
    this.syncObservedView('search', '.search-result-container', this.settings.views.search);
    this.updateTabHeaders();
  }

  private getAllDocuments(): Set<Document> {
    const docs = new Set<Document>(this.trackedDocs);
    docs.add(activeDocument);
    this.app.workspace.iterateAllLeaves(leaf => {
      const doc = leaf.view.containerEl.doc;
      if (doc) docs.add(doc);
    });
    return docs;
  }

  private applySizeVariable(): void {
    const value = this.settings.scaleWithFont
      ? '1em'
      : `${this.settings.iconSize}px`;
    for (const doc of this.getAllDocuments()) {
      this.trackedDocs.add(doc);
      doc.body.style.setProperty(SIZE_VAR, value);
    }
  }

  private pruneDisconnected(): void {
    for (const [container, entry] of this.observers.entries()) {
      if (!container.isConnected) {
        entry.observer.disconnect();
        this.observers.delete(container);
      }
    }
    this.sprites.pruneDisconnected();
  }

  // ── View observers & incremental updates ──────────────────────────────────

  private syncObservedView(
    kind: ViewKind,
    containerSelector: string,
    enabled: boolean
  ): void {
    const leaves = this.app.workspace.getLeavesOfType(kind);
    const activeContainers = new Set<HTMLElement>();

    for (const leaf of leaves) {
      const container =
        leaf.view.containerEl.querySelector<HTMLElement>(containerSelector);
      if (!container) continue;
      this.trackedDocs.add(container.doc);

      if (!enabled) {
        this.clearIconsIn(container);
        continue;
      }

      activeContainers.add(container);
      this.updateAllRowsIn(container, kind);

      if (!this.observers.has(container)) {
        this.attachObserver(container, kind);
      }
    }

    // Disconnect observers for this kind that are disabled or no longer active
    for (const [container, entry] of this.observers.entries()) {
      if (entry.kind === kind && !activeContainers.has(container)) {
        entry.observer.disconnect();
        this.observers.delete(container);
      }
    }
  }

  private attachObserver(container: HTMLElement, kind: ViewKind): void {
    const rowSelector = this.getRowSelector(kind);

    const observer = new MutationObserver(mutations => {
      const targets = new Set<HTMLElement>();

      for (const m of mutations) {
        if (m.type === 'attributes' && isHTMLElement(m.target)) {
          if (m.target.matches(rowSelector)) {
            targets.add(m.target);
          }
          continue;
        }

        for (const node of Array.from(m.addedNodes)) {
          if (!isHTMLElement(node)) continue;
          if (node.classList.contains(ICON_CLASS)) continue;

          if (node.matches(rowSelector)) {
            targets.add(node);
          }
          node
            .querySelectorAll<HTMLElement>(rowSelector)
            .forEach(el => targets.add(el));
        }
      }

      for (const el of targets) {
        this.updateRow(el, kind);
      }
    });

    observer.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-path'],
    });

    this.observers.set(container, { observer, kind });
  }

  private getRowSelector(kind: ViewKind): string {
    switch (kind) {
      case 'file-explorer':
        return '.nav-file-title';
      case 'bookmarks':
        return '.tree-item-self[data-path]';
      case 'search':
        return '.search-result-file-title';
    }
  }

  private updateAllRowsIn(container: HTMLElement, kind: ViewKind): void {
    const selector = this.getRowSelector(kind);
    container
      .querySelectorAll<HTMLElement>(selector)
      .forEach(el => this.updateRow(el, kind));
  }

  private updateRow(el: HTMLElement, kind: ViewKind): void {
    const ext = this.resolveRowExtension(el, kind);
    this.applyIconToElement(el, ext, 'prepend');
  }

  private resolveRowExtension(el: HTMLElement, kind: ViewKind): string {
    const dataPath = el.getAttribute('data-path');

    if (kind === 'bookmarks') {
      if (!dataPath) return '';
      const abstractFile = this.app.vault.getAbstractFileByPath(dataPath);
      // Skip folders / non-file bookmarks
      if (abstractFile && !(abstractFile instanceof TFile)) return '';
      return abstractFile instanceof TFile
        ? abstractFile.extension.toLowerCase()
        : extractExtension(dataPath);
    }

    if (kind === 'search') {
      if (dataPath) return extractExtension(dataPath);
      const inner = el.querySelector<HTMLElement>('.tree-item-inner');
      const text = inner?.textContent?.trim() ?? '';
      if (!text) return '';
      const fromText = extractExtension(text);
      if (fromText) return fromText;
      // Obsidian strips .md from Markdown titles in search results
      const mdCandidate = this.app.vault.getAbstractFileByPath(`${text}.md`);
      if (mdCandidate instanceof TFile) return 'md';
      return 'md';
    }

    return dataPath ? extractExtension(dataPath) : '';
  }

  // ── Tab headers ───────────────────────────────────────────────────────────

  private updateTabHeaders(): void {
    const enabled = this.settings.views.tabHeaders;

    this.app.workspace.iterateAllLeaves(leaf => {
      const tabHeaderEl = (leaf as LeafWithTabHeader).tabHeaderEl;
      if (!tabHeaderEl) return;

      const titleContainer =
        tabHeaderEl.querySelector<HTMLElement>('.workspace-tab-header-inner') ??
        tabHeaderEl;
      const titleEl = titleContainer.querySelector<HTMLElement>(
        '.workspace-tab-header-inner-title'
      );

      if (!enabled || !(leaf.view instanceof FileView) || !leaf.view.file) {
        this.removeIconFrom(titleContainer);
        return;
      }

      const ext = leaf.view.file.extension.toLowerCase();
      this.applyIconToElement(
        titleContainer,
        ext,
        titleEl ? { before: titleEl } : 'prepend'
      );
    });
  }

  // ── DOM icon application ──────────────────────────────────────────────────

  private applyIconToElement(
    container: HTMLElement,
    ext: string,
    placement: 'prepend' | { before: HTMLElement }
  ): void {
    const spec = resolveIconSpec(ext, this.settings);
    const existing = container.querySelector<HTMLElement>(`:scope > .${ICON_CLASS}`);

    if (!spec && !existing) return;
    if (existing && spec && existing.getAttribute(ICON_ID_ATTR) === spec.id) {
      return;
    }

    existing?.remove();
    container.classList.remove(HAS_ICON_CLASS);

    if (!spec) return;

    const doc = container.doc;
    const span = container.createSpan({
      cls: ICON_CLASS,
      attr: {
        [ICON_ID_ATTR]: spec.id,
        'aria-hidden': 'true',
      },
      prepend: placement === 'prepend',
    });
    span.appendChild(this.sprites.createIconSvg(doc, spec));

    if (placement !== 'prepend') {
      container.insertBefore(span, placement.before);
    }
    container.classList.add(HAS_ICON_CLASS);
  }

  private removeIconFrom(container: HTMLElement): void {
    const existing = container.querySelector<HTMLElement>(`:scope > .${ICON_CLASS}`);
    existing?.remove();
    container.classList.remove(HAS_ICON_CLASS);
  }

  private clearIconsIn(container: HTMLElement): void {
    container.querySelectorAll(`.${ICON_CLASS}`).forEach(el => el.remove());
    container
      .querySelectorAll(`.${HAS_ICON_CLASS}`)
      .forEach(el => el.classList.remove(HAS_ICON_CLASS));
  }
}
