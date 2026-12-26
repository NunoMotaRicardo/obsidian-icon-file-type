import {
  App,
  Plugin,
  PluginSettingTab,
  requireApiVersion,
  Setting,
  type SettingDefinitionItem,
} from 'obsidian';
import { normalizeExtension } from './icons';
import {
  DEFAULT_SETTINGS,
  type CustomIconRule,
  type IconFileTypeSettings,
} from './types';

export interface IconFileTypePluginApi extends Plugin {
  settings: IconFileTypeSettings;
  saveSettings(): Promise<void>;
}

/** Merge persisted partial data with defaults safely. */
export function mergeSettings(
  saved: Partial<IconFileTypeSettings> | null | undefined
): IconFileTypeSettings {
  const s = saved ?? {};
  return {
    ...DEFAULT_SETTINGS,
    ...s,
    views: {
      ...DEFAULT_SETTINGS.views,
      ...(s.views ?? {}),
    },
    disabledExtensions: Array.isArray(s.disabledExtensions)
      ? s.disabledExtensions.map(normalizeExtension).filter(Boolean)
      : [...DEFAULT_SETTINGS.disabledExtensions],
    customMappings: Array.isArray(s.customMappings)
      ? s.customMappings
          .filter(
            (r): r is CustomIconRule =>
              typeof r === 'object' &&
              r !== null &&
              typeof r.ext === 'string' &&
              typeof r.label === 'string' &&
              typeof r.color === 'string'
          )
          .map(r => ({
            ext: normalizeExtension(r.ext),
            label: r.label.trim(),
            color: r.color.trim() || '#546E7A',
          }))
      : [],
  };
}

type SettingControlKey =
  | 'showMarkdownIcons'
  | 'showCanvasIcons'
  | 'showBaseIcons'
  | 'views.fileExplorer'
  | 'views.bookmarks'
  | 'views.search'
  | 'views.tabHeaders'
  | 'scaleWithFont'
  | 'iconSize'
  | 'disabledExtensions';

export class IconFileTypeSettingTab extends PluginSettingTab {
  private plugin: IconFileTypePluginApi;

  constructor(app: App, plugin: IconFileTypePluginApi) {
    super(app, plugin);
    this.plugin = plugin;
  }

  getSettingDefinitions(): SettingDefinitionItem<SettingControlKey>[] {
    return [
      {
        type: 'group',
        heading: 'Obsidian files',
        items: [
          {
            name: 'Markdown files',
            desc: 'Show an icon next to .md notes.',
            control: {
              type: 'toggle',
              key: 'showMarkdownIcons',
              defaultValue: DEFAULT_SETTINGS.showMarkdownIcons,
            },
          },
          {
            name: 'Canvas files',
            desc: 'Show an icon next to .canvas boards.',
            control: {
              type: 'toggle',
              key: 'showCanvasIcons',
              defaultValue: DEFAULT_SETTINGS.showCanvasIcons,
            },
          },
          {
            name: 'Base files',
            desc: 'Show an icon next to .base views.',
            control: {
              type: 'toggle',
              key: 'showBaseIcons',
              defaultValue: DEFAULT_SETTINGS.showBaseIcons,
            },
          },
        ],
      },
      {
        type: 'group',
        heading: 'Views',
        items: [
          {
            name: 'File explorer',
            desc: 'Show file-type icons in the file explorer sidebar.',
            control: {
              type: 'toggle',
              key: 'views.fileExplorer',
              defaultValue: DEFAULT_SETTINGS.views.fileExplorer,
            },
          },
          {
            name: 'Bookmarks',
            desc: 'Show file-type icons next to bookmarked files.',
            control: {
              type: 'toggle',
              key: 'views.bookmarks',
              defaultValue: DEFAULT_SETTINGS.views.bookmarks,
            },
          },
          {
            name: 'Search results',
            desc: 'Show file-type icons in the search results list.',
            control: {
              type: 'toggle',
              key: 'views.search',
              defaultValue: DEFAULT_SETTINGS.views.search,
            },
          },
          {
            name: 'Tab headers',
            desc: 'Show file-type icons in open file tab headers.',
            control: {
              type: 'toggle',
              key: 'views.tabHeaders',
              defaultValue: DEFAULT_SETTINGS.views.tabHeaders,
            },
          },
        ],
      },
      {
        type: 'group',
        heading: 'Appearance',
        items: [
          {
            name: 'Match text size',
            desc: 'Scale icons automatically with the surrounding font size (1em).',
            control: {
              type: 'toggle',
              key: 'scaleWithFont',
              defaultValue: DEFAULT_SETTINGS.scaleWithFont,
            },
          },
          {
            name: 'Icon size',
            desc: 'Fixed icon width and height in pixels.',
            visible: () => !this.plugin.settings.scaleWithFont,
            control: {
              type: 'slider',
              key: 'iconSize',
              min: 10,
              max: 24,
              step: 1,
              defaultValue: DEFAULT_SETTINGS.iconSize,
            },
          },
        ],
      },
      {
        type: 'group',
        heading: 'Extensions',
        items: [
          {
            name: 'Hidden extensions',
            desc: 'Comma-separated extensions to hide icons for (for example: txt, log, json).',
            control: {
              type: 'text',
              key: 'disabledExtensions',
              placeholder: 'Example: txt, log',
              defaultValue: '',
            },
          },
        ],
      },
      {
        type: 'list',
        heading: 'Custom extension icons',
        emptyState: 'Add custom badge icons or override built-in ones.',
        addItem: {
          name: 'Add extension',
          action: () => {
            this.plugin.settings.customMappings.push({
              ext: '',
              label: '',
              color: '#0288D1',
            });
            void this.plugin.saveSettings().then(() => {
              if (requireApiVersion('1.13.0')) {
                this.update();
              }
            });
          },
        },
        onDelete: index => {
          this.plugin.settings.customMappings.splice(index, 1);
          void this.plugin.saveSettings().then(() => {
            if (requireApiVersion('1.13.0')) {
              this.update();
            }
          });
        },
        items: this.plugin.settings.customMappings.map((rule, index) => ({
          name: rule.ext || `Custom extension ${index + 1}`,
          searchable: false,
          render: setting => {
            setting
              .setName('')
              .setClass('ift-custom-rule')
              .addText(text =>
                text
                  .setPlaceholder('Ext (e.g. drawio)')
                  .setValue(rule.ext)
                  .onChange(async value => {
                    rule.ext = normalizeExtension(value);
                    await this.plugin.saveSettings();
                  })
              )
              .addText(text =>
                text
                  .setPlaceholder('Label (max 4)')
                  .setValue(rule.label)
                  .onChange(async value => {
                    rule.label = value.trim().slice(0, 4);
                    await this.plugin.saveSettings();
                  })
              )
              .addColorPicker(picker =>
                picker.setValue(rule.color || '#0288D1').onChange(async value => {
                  rule.color = value;
                  await this.plugin.saveSettings();
                })
              );
          },
        })),
      },
    ];
  }

  getControlValue(key: string): unknown {
    switch (key) {
      case 'showMarkdownIcons':
        return this.plugin.settings.showMarkdownIcons;
      case 'showCanvasIcons':
        return this.plugin.settings.showCanvasIcons;
      case 'showBaseIcons':
        return this.plugin.settings.showBaseIcons;
      case 'views.fileExplorer':
        return this.plugin.settings.views.fileExplorer;
      case 'views.bookmarks':
        return this.plugin.settings.views.bookmarks;
      case 'views.search':
        return this.plugin.settings.views.search;
      case 'views.tabHeaders':
        return this.plugin.settings.views.tabHeaders;
      case 'scaleWithFont':
        return this.plugin.settings.scaleWithFont;
      case 'iconSize':
        return this.plugin.settings.iconSize;
      case 'disabledExtensions':
        return this.plugin.settings.disabledExtensions.join(', ');
      default:
        return undefined;
    }
  }

  async setControlValue(key: string, value: unknown): Promise<void> {
    switch (key) {
      case 'showMarkdownIcons':
        if (typeof value === 'boolean') {
          this.plugin.settings.showMarkdownIcons = value;
        }
        break;
      case 'showCanvasIcons':
        if (typeof value === 'boolean') {
          this.plugin.settings.showCanvasIcons = value;
        }
        break;
      case 'showBaseIcons':
        if (typeof value === 'boolean') {
          this.plugin.settings.showBaseIcons = value;
        }
        break;
      case 'views.fileExplorer':
        if (typeof value === 'boolean') {
          this.plugin.settings.views.fileExplorer = value;
        }
        break;
      case 'views.bookmarks':
        if (typeof value === 'boolean') {
          this.plugin.settings.views.bookmarks = value;
        }
        break;
      case 'views.search':
        if (typeof value === 'boolean') {
          this.plugin.settings.views.search = value;
        }
        break;
      case 'views.tabHeaders':
        if (typeof value === 'boolean') {
          this.plugin.settings.views.tabHeaders = value;
        }
        break;
      case 'scaleWithFont':
        if (typeof value === 'boolean') {
          this.plugin.settings.scaleWithFont = value;
          await this.plugin.saveSettings();
          if (requireApiVersion('1.13.0')) {
            this.refreshDomState();
          }
          return;
        }
        break;
      case 'iconSize':
        if (typeof value === 'number') {
          this.plugin.settings.iconSize = value;
        }
        break;
      case 'disabledExtensions':
        if (typeof value === 'string') {
          this.plugin.settings.disabledExtensions = value
            .split(',')
            .map(normalizeExtension)
            .filter(Boolean);
        }
        break;
      default:
        return;
    }
    await this.plugin.saveSettings();
  }

  display(): void {
    this.renderLegacy();
  }

  private renderLegacy(): void {
    const { containerEl } = this;
    containerEl.empty();

    // ── Obsidian file types ────────────────────────────────────────────────
    new Setting(containerEl).setName('Obsidian files').setHeading();

    new Setting(containerEl)
      .setName('Markdown files')
      .setDesc('Show an icon next to .md notes.')
      .addToggle(toggle =>
        toggle
          .setValue(this.plugin.settings.showMarkdownIcons)
          .onChange(async value => {
            this.plugin.settings.showMarkdownIcons = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName('Canvas files')
      .setDesc('Show an icon next to .canvas boards.')
      .addToggle(toggle =>
        toggle
          .setValue(this.plugin.settings.showCanvasIcons)
          .onChange(async value => {
            this.plugin.settings.showCanvasIcons = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName('Base files')
      .setDesc('Show an icon next to .base views.')
      .addToggle(toggle =>
        toggle
          .setValue(this.plugin.settings.showBaseIcons)
          .onChange(async value => {
            this.plugin.settings.showBaseIcons = value;
            await this.plugin.saveSettings();
          })
      );

    // ── Views ──────────────────────────────────────────────────────────────
    new Setting(containerEl).setName('Views').setHeading();

    new Setting(containerEl)
      .setName('File explorer')
      .setDesc('Show file-type icons in the file explorer sidebar.')
      .addToggle(toggle =>
        toggle
          .setValue(this.plugin.settings.views.fileExplorer)
          .onChange(async value => {
            this.plugin.settings.views.fileExplorer = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName('Bookmarks')
      .setDesc('Show file-type icons next to bookmarked files.')
      .addToggle(toggle =>
        toggle
          .setValue(this.plugin.settings.views.bookmarks)
          .onChange(async value => {
            this.plugin.settings.views.bookmarks = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName('Search results')
      .setDesc('Show file-type icons in the search results list.')
      .addToggle(toggle =>
        toggle
          .setValue(this.plugin.settings.views.search)
          .onChange(async value => {
            this.plugin.settings.views.search = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName('Tab headers')
      .setDesc('Show file-type icons in open file tab headers.')
      .addToggle(toggle =>
        toggle
          .setValue(this.plugin.settings.views.tabHeaders)
          .onChange(async value => {
            this.plugin.settings.views.tabHeaders = value;
            await this.plugin.saveSettings();
          })
      );

    // ── Appearance ─────────────────────────────────────────────────────────
    new Setting(containerEl).setName('Appearance').setHeading();

    new Setting(containerEl)
      .setName('Match text size')
      .setDesc('Scale icons automatically with the surrounding font size (1em).')
      .addToggle(toggle =>
        toggle
          .setValue(this.plugin.settings.scaleWithFont)
          .onChange(async value => {
            this.plugin.settings.scaleWithFont = value;
            await this.plugin.saveSettings();
            this.renderLegacy();
          })
      );

    if (!this.plugin.settings.scaleWithFont) {
      new Setting(containerEl)
        .setName('Icon size')
        .setDesc('Fixed icon width and height in pixels.')
        .addSlider(slider =>
          slider
            .setLimits(10, 24, 1)
            .setValue(this.plugin.settings.iconSize)
            .onChange(async value => {
              this.plugin.settings.iconSize = value;
              await this.plugin.saveSettings();
            })
        );
    }

    // ── Custom & hidden extensions ─────────────────────────────────────────
    new Setting(containerEl).setName('Extensions').setHeading();

    new Setting(containerEl)
      .setName('Hidden extensions')
      .setDesc('Comma-separated extensions to hide icons for (for example: txt, log, json).')
      .addText(text =>
        text
          .setPlaceholder('Example: txt, log')
          .setValue(this.plugin.settings.disabledExtensions.join(', '))
          .onChange(async value => {
            this.plugin.settings.disabledExtensions = value
              .split(',')
              .map(normalizeExtension)
              .filter(Boolean);
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName('Custom extension icons')
      .setDesc('Add custom badge icons or override built-in ones.')
      .addButton(button =>
        button
          .setButtonText('Add extension')
          .setCta()
          .onClick(async () => {
            this.plugin.settings.customMappings.push({
              ext: '',
              label: '',
              color: '#0288D1',
            });
            await this.plugin.saveSettings();
            this.renderLegacy();
          })
      );

    this.plugin.settings.customMappings.forEach((rule, index) => {
      new Setting(containerEl)
        .setClass('ift-custom-rule')
        .addText(text =>
          text
            .setPlaceholder('Ext (e.g. drawio)')
            .setValue(rule.ext)
            .onChange(async value => {
              rule.ext = normalizeExtension(value);
              await this.plugin.saveSettings();
            })
        )
        .addText(text =>
          text
            .setPlaceholder('Label (max 4)')
            .setValue(rule.label)
            .onChange(async value => {
              rule.label = value.trim().slice(0, 4);
              await this.plugin.saveSettings();
            })
        )
        .addColorPicker(picker =>
          picker.setValue(rule.color || '#0288D1').onChange(async value => {
            rule.color = value;
            await this.plugin.saveSettings();
          })
        )
        .addExtraButton(button =>
          button
            .setIcon('trash')
            .setTooltip('Remove')
            .onClick(async () => {
              this.plugin.settings.customMappings.splice(index, 1);
              await this.plugin.saveSettings();
              this.renderLegacy();
            })
        );
    });
  }
}
