import { App, Plugin, PluginSettingTab, Setting } from 'obsidian';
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

export class IconFileTypeSettingTab extends PluginSettingTab {
  private plugin: IconFileTypePluginApi;

  constructor(app: App, plugin: IconFileTypePluginApi) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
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
            this.display();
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
            .setDynamicTooltip()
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
            this.display();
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
              this.display();
            })
        );
    });
  }
}
