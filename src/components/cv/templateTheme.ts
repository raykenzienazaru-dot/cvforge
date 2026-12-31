import { FONT_OPTIONS } from '../../data/presets';
import type { CVSettings } from '../../types/cv';

export const A4_WIDTH_PX = 794;
export const A4_HEIGHT_PX = 1123;

export interface TemplateTheme {
  accent: string;
  accentSoft: string;
  accentLight: string;
  accentBorder: string;
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  bodySize: number;
  smallSize: number;
  sectionTitleSize: number;
  itemTitleSize: number;
  nameSize: number;
  roleSize: number;
  lineHeight: number;
  pagePadX: number;
  pagePadY: number;
  sectionGap: number;
  itemGap: number;
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r)) return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r)) return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(30, 58, 138, ${alpha})`;
}

export function buildTemplateTheme(settings: CVSettings): TemplateTheme {
  const font = FONT_OPTIONS[settings.fontFamily] ?? FONT_OPTIONS.inter;

  const sizeMap = {
    compact: {
      bodySize: 11.4,
      smallSize: 9.8,
      sectionTitleSize: 12.6,
      itemTitleSize: 12.2,
      nameSize: 23.5,
      roleSize: 12.5,
      lineHeight: 1.42,
    },
    standard: {
      bodySize: 12.5,
      smallSize: 10.8,
      sectionTitleSize: 13.6,
      itemTitleSize: 13.2,
      nameSize: 26.5,
      roleSize: 13.8,
      lineHeight: 1.48,
    },
    large: {
      bodySize: 13.6,
      smallSize: 11.6,
      sectionTitleSize: 14.8,
      itemTitleSize: 14.2,
      nameSize: 29.5,
      roleSize: 15,
      lineHeight: 1.52,
    },
  } as const;

  const spacingMap = {
    tight: {
      pagePadX: 40,
      pagePadY: 34,
      sectionGap: 12,
      itemGap: 7,
    },
    normal: {
      pagePadX: 46,
      pagePadY: 42,
      sectionGap: 17,
      itemGap: 10,
    },
    relaxed: {
      pagePadX: 52,
      pagePadY: 48,
      sectionGap: 23,
      itemGap: 14,
    },
  } as const;

  const sizes = sizeMap[settings.fontSize] ?? sizeMap.standard;
  const spaces = spacingMap[settings.sectionSpacing] ?? spacingMap.normal;

  return {
    accent: settings.accentColor || '#1e3a8a',
    accentSoft: hexToRgba(settings.accentColor || '#1e3a8a', 0.08),
    accentLight: hexToRgba(settings.accentColor || '#1e3a8a', 0.045),
    accentBorder: hexToRgba(settings.accentColor || '#1e3a8a', 0.25),
    headingFont: font.headingFont,
    bodyFont: font.bodyFont,
    monoFont: font.monoFont,
    ...sizes,
    ...spaces,
  };
}
