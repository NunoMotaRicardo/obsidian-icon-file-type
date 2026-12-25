import { Plugin } from 'obsidian';
import pdfIcon from './icons/pdf.png';
import wordIcon from './icons/word.png';
import excelIcon from './icons/excel.png';
import powerpointIcon from './icons/powerpoint.png';
import pngIcon from './icons/png.png';
import obsidianColorIcon from './icons/obsidian-color.png';

const ICON_CLASS = 'ift-icon';
const HAS_ICON_CLASS = 'ift-has-icon';
const ICON_EXT_ATTR = 'data-ift-ext';

// ---------------------------------------------------------------------------
// Icon helpers
// ---------------------------------------------------------------------------
type IconSpec =
  | { kind: 'img'; src: string; alt: string }
  | { kind: 'badge'; color: string; label: string };

function img(src: string, alt: string): IconSpec {
  return { kind: 'img', src, alt };
}

function badge(color: string, label: string): IconSpec {
  return { kind: 'badge', color, label };
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function buildIcon(spec: IconSpec): Element {
  if (spec.kind === 'img') {
    const el = createEl('img');
    el.src = spec.src;
    el.width = 14;
    el.height = 14;
    el.alt = spec.alt;
    return el;
  }
  // Font size scales down for longer labels
  const sizes = [10, 7.5, 6, 5, 4.5];
  const fs = sizes[Math.min(spec.label.length - 1, sizes.length - 1)];
  const svg = activeDocument.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '14');
  svg.setAttribute('height', '14');
  const rect = activeDocument.createElementNS(SVG_NS, 'rect');
  rect.setAttribute('width', '16');
  rect.setAttribute('height', '16');
  rect.setAttribute('rx', '3');
  rect.setAttribute('fill', spec.color);
  const text = activeDocument.createElementNS(SVG_NS, 'text');
  text.setAttribute('x', '8');
  text.setAttribute('y', '11');
  text.setAttribute('text-anchor', 'middle');
  text.setAttribute('fill', 'white');
  text.setAttribute('font-size', String(fs));
  text.setAttribute('font-family', 'system-ui,sans-serif');
  text.setAttribute('font-weight', 'bold');
  text.textContent = spec.label;
  svg.append(rect, text);
  return svg;
}

const FILE_ICONS: Readonly<Record<string, IconSpec>> = {
  // ── Obsidian ──────────────────────────────────────────────────────────────
  md:     img(obsidianColorIcon, 'Markdown'),
  canvas: img(obsidianColorIcon, 'Canvas'),

  // ── Office / Documents ────────────────────────────────────────────────────
  pdf:  img(pdfIcon, 'PDF'),
  doc:  img(wordIcon, 'Word'),
  docx: img(wordIcon, 'Word'),
  xls:  img(excelIcon, 'Excel'),
  xlsx: img(excelIcon, 'Excel'),
  ppt:  img(powerpointIcon, 'PowerPoint'),
  pptx: img(powerpointIcon, 'PowerPoint'),
  odt:  img(wordIcon, 'ODT'),
  ods:  img(excelIcon, 'ODS'),
  odp:  img(powerpointIcon, 'ODP'),

  // ── Data ──────────────────────────────────────────────────────────────────
  csv:  badge('#00897B', 'CSV'),   // teal
  json: badge('#FF7043', '{}'),    // deep-orange
  xml:  badge('#FF7043', 'XML'),
  yaml: badge('#FF7043', 'YML'),
  yml:  badge('#FF7043', 'YML'),

  // ── Archives ──────────────────────────────────────────────────────────────
  zip:  badge('#F9A825', 'ZIP'),   // amber
  rar:  badge('#F9A825', 'RAR'),
  '7z': badge('#F9A825', '7Z'),
  tar:  badge('#795548', 'TAR'),   // brown
  gz:   badge('#795548', 'GZ'),

  // ── Images ────────────────────────────────────────────────────────────────
  png:  img(pngIcon, 'IMG'),
  jpg:  img(pngIcon, 'IMG'),
  jpeg: img(pngIcon, 'IMG'),
  gif:  img(pngIcon, 'GIF'),
  webp: img(pngIcon, 'IMG'),
  svg:  img(pngIcon, 'SVG'),
  bmp:  img(pngIcon, 'IMG'),
  tiff: img(pngIcon, 'TIF'),

  // ── Audio ─────────────────────────────────────────────────────────────────
  mp3:  badge('#AB47BC', '\u266A'),  // ♪ purple
  wav:  badge('#AB47BC', '\u266A'),
  ogg:  badge('#AB47BC', '\u266A'),
  flac: badge('#AB47BC', '\u266A'),
  m4a:  badge('#AB47BC', '\u266A'),
  aac:  badge('#AB47BC', '\u266A'),

  // ── Video ─────────────────────────────────────────────────────────────────
  mp4:  badge('#5C6BC0', '\u25B6'),  // ▶ indigo
  mov:  badge('#5C6BC0', '\u25B6'),
  avi:  badge('#5C6BC0', '\u25B6'),
  mkv:  badge('#5C6BC0', '\u25B6'),
  webm: badge('#5C6BC0', '\u25B6'),

  // ── Web / Code ────────────────────────────────────────────────────────────
  html: badge('#FF6F00', 'HTML'),  // amber
  htm:  badge('#FF6F00', 'HTML'),
  js:   badge('#F9A825', 'JS'),    // yellow
  ts:   badge('#1E88E5', 'TS'),    // blue
  py:   badge('#29B6F6', 'Py'),    // light-blue
  css:  badge('#7E57C2', 'CSS'),   // purple

  // ── eBook ─────────────────────────────────────────────────────────────────
  epub: badge('#8D6E63', 'EPUB'),  // brown
};

// ---------------------------------------------------------------------------
// Plugin
// ---------------------------------------------------------------------------
export default class IconFileTypePlugin extends Plugin {
  private observer: MutationObserver | null = null;
  private updateTimer: number | null = null;

  async onload() {
    this.app.workspace.onLayoutReady(() => {
      this.updateAllIcons();
      this.startObserver();

      // Keep icons in sync when the vault changes. Registered after layout is
      // ready to skip the 'create' event Obsidian fires for each file on load.
      this.registerEvent(this.app.vault.on('rename', () => this.scheduleUpdate()));
      this.registerEvent(this.app.vault.on('create', () => this.scheduleUpdate()));
      this.registerEvent(this.app.vault.on('delete', () => this.scheduleUpdate()));
    });
  }

  onunload() {
    this.observer?.disconnect();
    if (this.updateTimer !== null) window.clearTimeout(this.updateTimer);
    activeDocument.querySelectorAll(`.${ICON_CLASS}`).forEach(el => el.remove());
    activeDocument.querySelectorAll(`.${HAS_ICON_CLASS}`).forEach(el => el.classList.remove(HAS_ICON_CLASS));
  }

  // ── Observer ──────────────────────────────────────────────────────────────

  private startObserver() {
    const container = activeDocument.querySelector('.nav-files-container');
    if (!container) return;

    this.observer = new MutationObserver((mutations) => {
      // Ignore mutations caused by our own icon insertions
      const relevant = mutations.some(m =>
        [...m.addedNodes, ...m.removedNodes].some(
          n => n.instanceOf(Element) && !n.classList.contains(ICON_CLASS)
        )
      );
      if (relevant) this.scheduleUpdate();
    });

    this.observer.observe(container, { childList: true, subtree: true });
  }

  // ── Update helpers ────────────────────────────────────────────────────────

  /** Debounced update – coalesces rapid vault/DOM events into one pass. */
  private scheduleUpdate() {
    if (this.updateTimer !== null) window.clearTimeout(this.updateTimer);
    this.updateTimer = window.setTimeout(() => {
      this.updateAllIcons();
      this.updateTimer = null;
    }, 80);
  }

  private updateAllIcons() {
    activeDocument.querySelectorAll<HTMLElement>('.nav-file-title').forEach(el =>
      this.applyIcon(el)
    );
  }

  private applyIcon(el: HTMLElement) {
    const path = el.getAttribute('data-path') ?? '';
    const ext = path.split('.').pop()?.toLowerCase() ?? '';
    const spec = FILE_ICONS[ext];

    const existing = el.querySelector<HTMLElement>(`.${ICON_CLASS}`);

    // Nothing to show and nothing present – fast exit
    if (!spec && !existing) return;

    // Already showing the right icon – skip DOM write
    if (existing && existing.getAttribute(ICON_EXT_ATTR) === ext) return;

    // Remove stale icon (wrong ext or ext no longer mapped)
    existing?.remove();
    el.classList.remove(HAS_ICON_CLASS);

    if (!spec) return;

    const span = createSpan();
    span.className = ICON_CLASS;
    span.setAttribute(ICON_EXT_ATTR, ext);
    span.appendChild(buildIcon(spec));
    el.prepend(span);
    el.classList.add(HAS_ICON_CLASS);
  }
}
