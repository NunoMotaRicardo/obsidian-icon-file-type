import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILTIN_ICONS,
  contrastTextColor,
  extractExtension,
  IconSpriteManager,
  normalizeExtension,
  resolveIconSpec,
} from '../src/icons';
import { DEFAULT_SETTINGS, type IconFileTypeSettings } from '../src/types';

function makeSettings(
  overrides: Partial<IconFileTypeSettings> = {}
): IconFileTypeSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...overrides,
    views: {
      ...DEFAULT_SETTINGS.views,
      ...(overrides.views ?? {}),
    },
    disabledExtensions: overrides.disabledExtensions ?? [],
    customMappings: overrides.customMappings ?? [],
  };
}

describe('extractExtension', () => {
  it('extracts lowercase extensions from file paths', () => {
    assert.equal(extractExtension('notes/report.PDF'), 'pdf');
    assert.equal(extractExtension('archive.tar.gz'), 'gz');
    assert.equal(extractExtension('folder\\sub\\image.WebP'), 'webp');
  });

  it('returns empty string for extensionless files, even if named like an extension', () => {
    assert.equal(extractExtension('notes/md'), '');
    assert.equal(extractExtension('archive/zip'), '');
    assert.equal(extractExtension('pdf'), '');
    assert.equal(extractExtension('v1.0/README'), '');
  });

  it('returns empty string for dotfiles and trailing dots', () => {
    assert.equal(extractExtension('.gitignore'), '');
    assert.equal(extractExtension('folder/.env'), '');
    assert.equal(extractExtension('file.'), '');
    assert.equal(extractExtension(''), '');
  });
});

describe('normalizeExtension', () => {
  it('trims whitespace, removes leading dots, and lowercases', () => {
    assert.equal(normalizeExtension(' .PDF '), 'pdf');
    assert.equal(normalizeExtension('..Tar'), 'tar');
    assert.equal(normalizeExtension('ts'), 'ts');
  });
});

describe('contrastTextColor', () => {
  it('uses dark text on bright colors and white text on dark colors', () => {
    assert.equal(contrastTextColor('#F9A825'), '#1A1A1A');
    assert.equal(contrastTextColor('#FFFFFF'), '#1A1A1A');
    assert.equal(contrastTextColor('#1565C0'), '#FFFFFF');
    assert.equal(contrastTextColor('#000000'), '#FFFFFF');
    assert.equal(contrastTextColor('invalid'), '#FFFFFF');
  });
});

describe('resolveIconSpec', () => {
  it('resolves built-in icons including md, canvas, and base by default', () => {
    const settings = makeSettings();
    assert.equal(resolveIconSpec('md', settings)?.id, 'md');
    assert.equal(resolveIconSpec('canvas', settings)?.id, 'canvas');
    assert.equal(resolveIconSpec('base', settings)?.id, 'base');
    assert.equal(resolveIconSpec('pdf', settings)?.id, 'pdf');
    assert.equal(resolveIconSpec('tsx', settings)?.id, 'tsx');
  });

  it('does not match Object.prototype properties', () => {
    const settings = makeSettings();
    assert.equal(resolveIconSpec('toString', settings), null);
    assert.equal(resolveIconSpec('constructor', settings), null);
    assert.equal(resolveIconSpec('__proto__', settings), null);
    assert.equal(resolveIconSpec('hasOwnProperty', settings), null);
  });

  it('respects Obsidian file-type toggles', () => {
    const settings = makeSettings({
      showMarkdownIcons: false,
      showCanvasIcons: false,
      showBaseIcons: false,
    });
    assert.equal(resolveIconSpec('md', settings), null);
    assert.equal(resolveIconSpec('canvas', settings), null);
    assert.equal(resolveIconSpec('base', settings), null);
    assert.equal(resolveIconSpec('pdf', settings)?.id, 'pdf');
  });

  it('respects disabledExtensions', () => {
    const settings = makeSettings({ disabledExtensions: ['.PDF', 'txt'] });
    assert.equal(resolveIconSpec('pdf', settings), null);
    assert.equal(resolveIconSpec('txt', settings), null);
    assert.equal(resolveIconSpec('docx', settings)?.id, 'word');
  });

  it('supports custom mappings to add new extensions or override built-ins', () => {
    const settings = makeSettings({
      customMappings: [
        { ext: '.drawio', label: 'DRAW', color: '#F9A825' },
        { ext: 'pdf', label: 'DOC', color: '#1565C0' },
      ],
    });

    const drawio = resolveIconSpec('drawio', settings);
    assert.ok(drawio && drawio.kind === 'badge');
    assert.equal(drawio.label, 'DRAW');
    assert.equal(drawio.textColor, '#1A1A1A');

    const pdf = resolveIconSpec('pdf', settings);
    assert.ok(pdf && pdf.kind === 'badge');
    assert.equal(pdf.label, 'DOC');
    assert.equal(pdf.color, '#1565C0');
  });

  it('disabledExtensions takes precedence over customMappings', () => {
    const settings = makeSettings({
      disabledExtensions: ['drawio'],
      customMappings: [{ ext: 'drawio', label: 'DRAW', color: '#0288D1' }],
    });
    assert.equal(resolveIconSpec('drawio', settings), null);
  });

  it('uses distinct icons for md, canvas, and base', () => {
    assert.notEqual(BUILTIN_ICONS.md.id, BUILTIN_ICONS.canvas.id);
    assert.notEqual(BUILTIN_ICONS.md.id, BUILTIN_ICONS.base.id);
    assert.notEqual(BUILTIN_ICONS.canvas.id, BUILTIN_ICONS.base.id);
  });
});

describe('IconSpriteManager', () => {
  interface FakeNode {
    tag: string;
    attrs: Record<string, string>;
    children: FakeNode[];
    textContent: string;
    isConnected: boolean;
    setAttribute(k: string, v: string): void;
    appendChild(child: FakeNode): FakeNode;
    append(...nodes: FakeNode[]): void;
    remove(): void;
  }

  function makeFakeDoc(): { doc: Document; body: FakeNode } {
    function createNode(tag: string): FakeNode {
      const node: FakeNode = {
        tag,
        attrs: {},
        children: [],
        textContent: '',
        isConnected: true,
        setAttribute(k: string, v: string) {
          this.attrs[k] = v;
        },
        appendChild(child: FakeNode) {
          this.children.push(child);
          return child;
        },
        append(...nodes: FakeNode[]) {
          this.children.push(...nodes);
        },
        remove() {
          this.isConnected = false;
        },
      };
      return node;
    }

    const body = createNode('body');
    const doc = {
      body,
      createElementNS(_ns: string, tag: string) {
        return createNode(tag);
      },
    } as unknown as Document;

    return { doc, body };
  }

  it('deduplicates symbols per document and cleans up on clearAll', () => {
    const manager = new IconSpriteManager();
    const { doc, body } = makeFakeDoc();

    manager.createIconSvg(doc, BUILTIN_ICONS.md);
    manager.createIconSvg(doc, BUILTIN_ICONS.md);
    manager.createIconSvg(doc, BUILTIN_ICONS.pdf);

    // One hidden sprite container in body with 2 unique <symbol> children
    assert.equal(body.children.length, 1);
    const sprite = body.children[0];
    assert.equal(sprite.children.length, 2);
    assert.equal(sprite.children[0].attrs.id, 'ift-sym-md');
    assert.equal(sprite.children[1].attrs.id, 'ift-sym-pdf');

    manager.clearAll();
    assert.equal(sprite.isConnected, false);
  });
});
