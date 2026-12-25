export type SvgShape =
  | {
      readonly tag: 'rect';
      readonly attrs: Readonly<Record<string, string>>;
    }
  | {
      readonly tag: 'path';
      readonly attrs: Readonly<Record<string, string>>;
    }
  | {
      readonly tag: 'polygon';
      readonly attrs: Readonly<Record<string, string>>;
    }
  | {
      readonly tag: 'circle';
      readonly attrs: Readonly<Record<string, string>>;
    }
  | {
      readonly tag: 'line';
      readonly attrs: Readonly<Record<string, string>>;
    }
  | {
      readonly tag: 'text';
      readonly attrs: Readonly<Record<string, string>>;
      readonly text: string;
    };

export type IconSpec =
  | {
      readonly kind: 'svg';
      readonly id: string;
      readonly shapes: readonly SvgShape[];
    }
  | {
      readonly kind: 'badge';
      readonly id: string;
      readonly color: string;
      readonly label: string;
      readonly textColor?: string;
    };

export interface CustomIconRule {
  ext: string;
  label: string;
  color: string;
}

export interface EnabledViewsSettings {
  fileExplorer: boolean;
  bookmarks: boolean;
  search: boolean;
  tabHeaders: boolean;
}

export interface IconFileTypeSettings {
  showMarkdownIcons: boolean;
  showCanvasIcons: boolean;
  showBaseIcons: boolean;
  scaleWithFont: boolean;
  iconSize: number;
  views: EnabledViewsSettings;
  disabledExtensions: string[];
  customMappings: CustomIconRule[];
}

export const DEFAULT_SETTINGS: IconFileTypeSettings = {
  showMarkdownIcons: true,
  showCanvasIcons: true,
  showBaseIcons: true,
  scaleWithFont: true,
  iconSize: 14,
  views: {
    fileExplorer: true,
    bookmarks: true,
    search: true,
    tabHeaders: true,
  },
  disabledExtensions: [],
  customMappings: [],
};
