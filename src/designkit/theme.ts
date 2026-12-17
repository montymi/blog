import { validateTokens } from '@montymi/designkit/configurator/tokens';
import type { ColorMode, DesignTokens } from '@montymi/designkit/configurator/types';
import baseline from './tokens.json';

export const storageKey = 'montymi.website-design.v1';
export type DesignDraft = { version: 1; tokens: DesignTokens; mode: ColorMode | null };
export const originalDesign = (): DesignDraft => ({
  version: 1,
  tokens: structuredClone(baseline),
  mode: null,
});
export function readDesign(): DesignDraft {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (value?.version === 1 && [null, 'light', 'dark'].includes(value.mode))
      return { version: 1, tokens: validateTokens(value.tokens), mode: value.mode };
  } catch {
    /* Unavailable storage and invalid saved files fall back to the website design. */
  }
  return originalDesign();
}

/** Adapt portable Designkit tokens to this website's semantic RGB tokens. */
export function websiteVariables(tokens: DesignTokens, mode: ColorMode): Record<string, string> {
  const palette = tokens[mode];
  const rgb = (hex: string) =>
    hex
      .slice(1)
      .match(/../g)!
      .map((part) => parseInt(part, 16))
      .join(' ');
  const variables: Record<string, string> = {};
  for (const [key, value] of Object.entries(palette))
    variables[`--${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`] = value;
  for (const [key, value] of Object.entries(tokens.spacing))
    variables[`--space-${key}`] = `${value}px`;
  for (const [key, value] of Object.entries(tokens.radii))
    variables[`--radius-${key}`] = `${value}px`;
  variables['--spacing-scale'] = String(tokens.spacing['9'] / baseline.spacing['9']);
  variables['--font-body'] = tokens.fonts.body;
  variables['--font-display'] = tokens.fonts.display;
  const dark = mode === 'dark';
  for (const [key, value] of Object.entries({
    surface: palette.background,
    raised: palette.surface,
    inset: palette.surfaceAlt,
    line: palette.border,
    'line-strong': palette.muted,
    ink: palette.text,
    'ink-soft': palette.text,
    muted: palette.muted,
    accent: palette.primary,
    'accent-soft': palette.primaryStrong,
    'on-accent': palette.primaryText,
    good: palette.primary,
    bad: palette.accent,
    'on-bad': dark ? '#1A0B06' : '#FFF7F2',
    warn: palette.accentSurface,
    highlight: palette.accentSurface,
    'on-highlight': dark ? palette.background : palette.text,
    grid: palette.border,
    'face-top': palette.surface,
    'face-left': palette.surfaceAlt,
    'face-right': palette.border,
    cap: palette.primaryStrong,
    fall: palette.accent,
    dawn: palette.accent,
    time: palette.muted,
  }))
    variables[`--c-${key}`] = rgb(value);
  return variables;
}

export function applyWebsiteDesign(tokens: DesignTokens, mode: ColorMode) {
  const root = document.documentElement;
  const variables = { ...websiteVariables(tokens, mode), 'color-scheme': mode };
  const previous = Object.keys(variables).map((key) => [
    key,
    root.style.getPropertyValue(key),
    root.style.getPropertyPriority(key),
  ]);
  const previousMode = root.dataset.designMode;
  for (const [key, value] of Object.entries(variables)) root.style.setProperty(key, value);
  root.dataset.designMode = mode;
  return () => {
    for (const [key, value, priority] of previous) {
      if (value) root.style.setProperty(key, value, priority);
      else root.style.removeProperty(key);
    }
    if (previousMode) root.dataset.designMode = previousMode;
    else delete root.dataset.designMode;
  };
}
