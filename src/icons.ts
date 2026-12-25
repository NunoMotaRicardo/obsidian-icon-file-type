import type { IconFileTypeSettings, IconSpec, SvgShape } from './types';

export const SVG_NS = 'http://www.w3.org/2000/svg';
export const SPRITE_CLASS = 'ift-sprite';

// ---------------------------------------------------------------------------
// Helpers to define icon specs
// ---------------------------------------------------------------------------

function svgIcon(id: string, shapes: readonly SvgShape[]): IconSpec {
  return { kind: 'svg', id, shapes };
}

function badge(
  id: string,
  color: string,
  label: string,
  textColor = '#FFFFFF'
): IconSpec {
  return { kind: 'badge', id, color, label, textColor };
}

/** Pick dark or white text for maximum legibility on a hex background color. */
export function contrastTextColor(hexColor: string): string {
  const match = /^#?([0-9a-f]{6})$/i.exec(hexColor.trim());
  if (!match) return '#FFFFFF';
  const num = parseInt(match[1], 16);
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;
  // Relative luminance (sRGB)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#1A1A1A' : '#FFFFFF';
}

// ---------------------------------------------------------------------------
// Crisp inline SVG icon definitions (0 0 16 16 viewBox)
// ---------------------------------------------------------------------------

const OBSIDIAN_MD_ICON = svgIcon('md', [
  // Faceted Obsidian gem
  { tag: 'polygon', attrs: { points: '9.6,1 14,5.4 11.4,15 5.2,14.2 2,9.2 5.4,2.8', fill: '#7C3AED' } },
  { tag: 'polygon', attrs: { points: '9.6,1 5.4,2.8 7.6,7.6 14,5.4', fill: '#A78BFA' } },
  { tag: 'polygon', attrs: { points: '7.6,7.6 14,5.4 11.4,15', fill: '#5B21B6' } },
  { tag: 'polygon', attrs: { points: '5.4,2.8 2,9.2 7.6,7.6', fill: '#8B5CF6' } },
  { tag: 'polygon', attrs: { points: '2,9.2 5.2,14.2 7.6,7.6', fill: '#6D28D9' } },
]);

const OBSIDIAN_CANVAS_ICON = svgIcon('canvas', [
  { tag: 'rect', attrs: { x: '0.5', y: '0.5', width: '15', height: '15', rx: '3', fill: '#7C3AED' } },
  { tag: 'rect', attrs: { x: '2.5', y: '3', width: '4.5', height: '3.5', rx: '0.8', fill: '#FFFFFF' } },
  { tag: 'rect', attrs: { x: '9', y: '9.5', width: '4.5', height: '3.5', rx: '0.8', fill: '#FFFFFF' } },
  { tag: 'path', attrs: { d: 'M7 4.75 H9.5 V9.5', fill: 'none', stroke: '#DDD6FE', 'stroke-width': '1.3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } },
  { tag: 'rect', attrs: { x: '2.5', y: '10', width: '3.5', height: '3', rx: '0.7', fill: '#DDD6FE' } },
]);

const OBSIDIAN_BASE_ICON = svgIcon('base', [
  { tag: 'rect', attrs: { x: '0.5', y: '0.5', width: '15', height: '15', rx: '3', fill: '#6D28D9' } },
  { tag: 'rect', attrs: { x: '2.5', y: '3', width: '11', height: '2.4', rx: '0.6', fill: '#FFFFFF' } },
  { tag: 'rect', attrs: { x: '2.5', y: '6.8', width: '4.8', height: '2.3', rx: '0.5', fill: '#DDD6FE' } },
  { tag: 'rect', attrs: { x: '8.7', y: '6.8', width: '4.8', height: '2.3', rx: '0.5', fill: '#DDD6FE' } },
  { tag: 'rect', attrs: { x: '2.5', y: '10.4', width: '4.8', height: '2.3', rx: '0.5', fill: '#DDD6FE' } },
  { tag: 'rect', attrs: { x: '8.7', y: '10.4', width: '4.8', height: '2.3', rx: '0.5', fill: '#DDD6FE' } },
]);

const PDF_ICON = svgIcon('pdf', [
  { tag: 'path', attrs: { d: 'M2.5 1 H10 L13.5 4.5 V14.5 A0.5 0.5 0 0 1 13 15 H3 A0.5 0.5 0 0 1 2.5 14.5 Z', fill: '#D32F2F' } },
  { tag: 'polygon', attrs: { points: '10,1 13.5,4.5 10,4.5', fill: '#EF9A9A' } },
  {
    tag: 'text',
    attrs: {
      x: '8',
      y: '12.2',
      'text-anchor': 'middle',
      fill: '#FFFFFF',
      'font-size': '5.2',
      'font-family': 'system-ui,sans-serif',
      'font-weight': 'bold',
    },
    text: 'PDF',
  },
]);

const WORD_ICON = svgIcon('word', [
  { tag: 'path', attrs: { d: 'M2.5 1 H10 L13.5 4.5 V14.5 A0.5 0.5 0 0 1 13 15 H3 A0.5 0.5 0 0 1 2.5 14.5 Z', fill: '#1976D2' } },
  { tag: 'polygon', attrs: { points: '10,1 13.5,4.5 10,4.5', fill: '#90CAF9' } },
  { tag: 'line', attrs: { x1: '4.5', y1: '7', x2: '11.5', y2: '7', stroke: '#FFFFFF', 'stroke-width': '1.3', 'stroke-linecap': 'round' } },
  { tag: 'line', attrs: { x1: '4.5', y1: '9.6', x2: '11.5', y2: '9.6', stroke: '#FFFFFF', 'stroke-width': '1.3', 'stroke-linecap': 'round' } },
  { tag: 'line', attrs: { x1: '4.5', y1: '12.2', x2: '9', y2: '12.2', stroke: '#FFFFFF', 'stroke-width': '1.3', 'stroke-linecap': 'round' } },
]);

const EXCEL_ICON = svgIcon('excel', [
  { tag: 'path', attrs: { d: 'M2.5 1 H10 L13.5 4.5 V14.5 A0.5 0.5 0 0 1 13 15 H3 A0.5 0.5 0 0 1 2.5 14.5 Z', fill: '#2E7D32' } },
  { tag: 'polygon', attrs: { points: '10,1 13.5,4.5 10,4.5', fill: '#A5D6A7' } },
  { tag: 'rect', attrs: { x: '4.3', y: '6.4', width: '3.2', height: '2.2', rx: '0.3', fill: '#FFFFFF' } },
  { tag: 'rect', attrs: { x: '8.5', y: '6.4', width: '3.2', height: '2.2', rx: '0.3', fill: '#C8E6C9' } },
  { tag: 'rect', attrs: { x: '4.3', y: '9.6', width: '3.2', height: '2.2', rx: '0.3', fill: '#C8E6C9' } },
  { tag: 'rect', attrs: { x: '8.5', y: '9.6', width: '3.2', height: '2.2', rx: '0.3', fill: '#FFFFFF' } },
]);

const POWERPOINT_ICON = svgIcon('powerpoint', [
  { tag: 'path', attrs: { d: 'M2.5 1 H10 L13.5 4.5 V14.5 A0.5 0.5 0 0 1 13 15 H3 A0.5 0.5 0 0 1 2.5 14.5 Z', fill: '#D84315' } },
  { tag: 'polygon', attrs: { points: '10,1 13.5,4.5 10,4.5', fill: '#FFAB91' } },
  { tag: 'circle', attrs: { cx: '8', cy: '9.8', r: '3.2', fill: '#FFFFFF' } },
  { tag: 'path', attrs: { d: 'M8 9.8 L8 6.6 A3.2 3.2 0 0 1 11.2 9.8 Z', fill: '#FFAB91' } },
]);

const IMAGE_ICON = svgIcon('image', [
  { tag: 'rect', attrs: { x: '0.5', y: '1.5', width: '15', height: '13', rx: '2.5', fill: '#0288D1' } },
  { tag: 'circle', attrs: { cx: '5', cy: '5.5', r: '1.5', fill: '#FFF59D' } },
  { tag: 'polygon', attrs: { points: '2,12.5 6.2,7.5 9.5,11 11.4,8.8 14,12.5', fill: '#FFFFFF' } },
]);

// ---------------------------------------------------------------------------
// Built-in extension -> IconSpec mapping
// ---------------------------------------------------------------------------

export const BUILTIN_ICONS: Readonly<Record<string, IconSpec>> = {
  // ── Obsidian ──────────────────────────────────────────────────────────────
  md:     OBSIDIAN_MD_ICON,
  canvas: OBSIDIAN_CANVAS_ICON,
  base:   OBSIDIAN_BASE_ICON,

  // ── Office / Documents ────────────────────────────────────────────────────
  pdf:  PDF_ICON,
  doc:  WORD_ICON,
  docx: WORD_ICON,
  odt:  WORD_ICON,
  rtf:  WORD_ICON,
  xls:  EXCEL_ICON,
  xlsx: EXCEL_ICON,
  ods:  EXCEL_ICON,
  ppt:  POWERPOINT_ICON,
  pptx: POWERPOINT_ICON,
  odp:  POWERPOINT_ICON,
  txt:  badge('txt', '#546E7A', 'TXT'),
  log:  badge('log', '#546E7A', 'LOG'),

  // ── Data ──────────────────────────────────────────────────────────────────
  csv:  badge('csv', '#00897B', 'CSV'),
  tsv:  badge('tsv', '#00897B', 'TSV'),
  json: badge('json', '#E65100', '{}'),
  xml:  badge('xml', '#E65100', 'XML'),
  yaml: badge('yaml', '#E65100', 'YML'),
  yml:  badge('yaml', '#E65100', 'YML'),
  toml: badge('toml', '#6D4C41', 'TOML'),
  ini:  badge('ini', '#546E7A', 'INI'),
  sql:  badge('sql', '#0277BD', 'SQL'),

  // ── Archives ──────────────────────────────────────────────────────────────
  zip:  badge('zip', '#F9A825', 'ZIP', '#1A1A1A'),
  rar:  badge('rar', '#F9A825', 'RAR', '#1A1A1A'),
  '7z': badge('7z', '#F9A825', '7Z', '#1A1A1A'),
  tar:  badge('tar', '#795548', 'TAR'),
  gz:   badge('gz', '#795548', 'GZ'),

  // ── Images ────────────────────────────────────────────────────────────────
  png:  IMAGE_ICON,
  jpg:  IMAGE_ICON,
  jpeg: IMAGE_ICON,
  gif:  badge('gif', '#00838F', 'GIF'),
  webp: IMAGE_ICON,
  bmp:  IMAGE_ICON,
  tiff: IMAGE_ICON,
  heic: IMAGE_ICON,
  avif: IMAGE_ICON,
  ico:  IMAGE_ICON,
  svg:  badge('svg', '#F9A825', 'SVG', '#1A1A1A'),

  // ── Audio ─────────────────────────────────────────────────────────────────
  mp3:  badge('audio', '#8E24AA', '\u266A'),
  wav:  badge('audio', '#8E24AA', '\u266A'),
  ogg:  badge('audio', '#8E24AA', '\u266A'),
  flac: badge('audio', '#8E24AA', '\u266A'),
  m4a:  badge('audio', '#8E24AA', '\u266A'),
  aac:  badge('audio', '#8E24AA', '\u266A'),

  // ── Video ─────────────────────────────────────────────────────────────────
  mp4:  badge('video', '#3949AB', '\u25B6'),
  mov:  badge('video', '#3949AB', '\u25B6'),
  avi:  badge('video', '#3949AB', '\u25B6'),
  mkv:  badge('video', '#3949AB', '\u25B6'),
  webm: badge('video', '#3949AB', '\u25B6'),

  // ── Web / Code ────────────────────────────────────────────────────────────
  html: badge('html', '#E65100', 'HTML'),
  htm:  badge('html', '#E65100', 'HTML'),
  css:  badge('css', '#5E35B1', 'CSS'),
  js:   badge('js', '#F9A825', 'JS', '#1A1A1A'),
  jsx:  badge('jsx', '#F9A825', 'JSX', '#1A1A1A'),
  ts:   badge('ts', '#1565C0', 'TS'),
  tsx:  badge('tsx', '#1565C0', 'TSX'),
  py:   badge('py', '#0288D1', 'Py'),
  sh:   badge('sh', '#37474F', 'SH'),
  bash: badge('sh', '#37474F', 'SH'),
  go:   badge('go', '#00838F', 'Go'),
  rs:   badge('rs', '#BF360C', 'RS'),
  java: badge('java', '#C62828', 'Java'),
  c:    badge('c', '#1565C0', 'C'),
  cpp:  badge('cpp', '#1565C0', 'C++'),

  // ── eBook ─────────────────────────────────────────────────────────────────
  epub: badge('epub', '#6D4C41', 'EPUB'),
  mobi: badge('mobi', '#6D4C41', 'MOBI'),
  azw3: badge('azw3', '#6D4C41', 'AZW3'),
};

// ---------------------------------------------------------------------------
// Pure extension parsing & resolution
// ---------------------------------------------------------------------------

/** Normalize an extension string (strip whitespace and leading dots, lowercase). */
export function normalizeExtension(raw: string): string {
  return raw.trim().replace(/^\.+/, '').toLowerCase();
}

/**
 * Extract the lowercase file extension from a path or filename.
 * Returns `''` for extensionless files (e.g. `notes/md`) and dotfiles (e.g. `.gitignore`).
 */
export function extractExtension(filePath: string): string {
  const trimmed = filePath.trim().replace(/[/\\]+$/, '');
  if (!trimmed) return '';
  const lastSlash = Math.max(trimmed.lastIndexOf('/'), trimmed.lastIndexOf('\\'));
  const basename = lastSlash >= 0 ? trimmed.slice(lastSlash + 1) : trimmed;
  const dotIndex = basename.lastIndexOf('.');
  if (dotIndex <= 0 || dotIndex === basename.length - 1) return '';
  return basename.slice(dotIndex + 1).toLowerCase();
}

/** Resolve the active IconSpec for an extension given user settings. */
export function resolveIconSpec(
  ext: string,
  settings: IconFileTypeSettings
): IconSpec | null {
  const normalized = normalizeExtension(ext);
  if (!normalized) return null;

  for (const disabled of settings.disabledExtensions) {
    if (normalizeExtension(disabled) === normalized) return null;
  }

  if (normalized === 'md' && !settings.showMarkdownIcons) return null;
  if (normalized === 'canvas' && !settings.showCanvasIcons) return null;
  if (normalized === 'base' && !settings.showBaseIcons) return null;

  // Custom mappings override built-ins and add new extensions
  for (const rule of settings.customMappings) {
    if (normalizeExtension(rule.ext) === normalized) {
      const label = (rule.label.trim() || normalized.toUpperCase()).slice(0, 4);
      const color = rule.color.trim() || '#546E7A';
      return {
        kind: 'badge',
        id: `custom-${normalized}-${color.replace(/[^a-z0-9]/gi, '')}-${label}`,
        color,
        label,
        textColor: contrastTextColor(color),
      };
    }
  }

  if (Object.prototype.hasOwnProperty.call(BUILTIN_ICONS, normalized)) {
    return BUILTIN_ICONS[normalized];
  }

  return null;
}

// ---------------------------------------------------------------------------
// Per-document SVG <symbol> sprite manager (deduplicates markup across rows)
// ---------------------------------------------------------------------------

function buildSymbolElement(doc: Document, symbolId: string, spec: IconSpec): SVGElement {
  const symbol = doc.createElementNS(SVG_NS, 'symbol');
  symbol.setAttribute('id', symbolId);
  symbol.setAttribute('viewBox', '0 0 16 16');

  if (spec.kind === 'svg') {
    for (const shape of spec.shapes) {
      const el = doc.createElementNS(SVG_NS, shape.tag);
      for (const [k, v] of Object.entries(shape.attrs)) {
        el.setAttribute(k, v);
      }
      if (shape.tag === 'text') {
        el.textContent = shape.text;
      }
      symbol.appendChild(el);
    }
    return symbol;
  }

  // Badge symbol
  const sizes = [10, 7.5, 6, 5, 4.5];
  const fs = sizes[Math.min(Math.max(spec.label.length - 1, 0), sizes.length - 1)];

  const rect = doc.createElementNS(SVG_NS, 'rect');
  rect.setAttribute('width', '16');
  rect.setAttribute('height', '16');
  rect.setAttribute('rx', '3');
  rect.setAttribute('fill', spec.color);

  const text = doc.createElementNS(SVG_NS, 'text');
  text.setAttribute('x', '8');
  text.setAttribute('y', '11');
  text.setAttribute('text-anchor', 'middle');
  text.setAttribute('fill', spec.textColor ?? contrastTextColor(spec.color));
  text.setAttribute('font-size', String(fs));
  text.setAttribute('font-family', 'system-ui,sans-serif');
  text.setAttribute('font-weight', 'bold');
  text.textContent = spec.label;

  symbol.append(rect, text);
  return symbol;
}

export class IconSpriteManager {
  private sprites = new Map<Document, { svg: SVGElement; ids: Set<string> }>();

  /** Ensure the symbol for `spec` exists in `doc` and return a lightweight `<svg><use/></svg>`. */
  createIconSvg(doc: Document, spec: IconSpec): SVGElement {
    const symbolId = `ift-sym-${spec.id}`;
    this.ensureSymbol(doc, symbolId, spec);

    const svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');

    const use = doc.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', `#${symbolId}`);
    svg.appendChild(use);
    return svg;
  }

  /** Remove all injected sprites (used on unload or settings reset). */
  clearAll(): void {
    for (const entry of this.sprites.values()) {
      entry.svg.remove();
    }
    this.sprites.clear();
  }

  /** Remove sprites for detached/closed popout documents. */
  pruneDisconnected(): void {
    for (const [doc, entry] of this.sprites.entries()) {
      if (!entry.svg.isConnected) {
        this.sprites.delete(doc);
      }
    }
  }

  private ensureSymbol(doc: Document, symbolId: string, spec: IconSpec): void {
    let entry = this.sprites.get(doc);
    if (!entry || !entry.svg.isConnected) {
      const svg = doc.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('class', SPRITE_CLASS);
      svg.setAttribute('aria-hidden', 'true');
      doc.body.appendChild(svg);
      entry = { svg, ids: new Set<string>() };
      this.sprites.set(doc, entry);
    }

    if (!entry.ids.has(symbolId)) {
      entry.svg.appendChild(buildSymbolElement(doc, symbolId, spec));
      entry.ids.add(symbolId);
    }
  }
}
