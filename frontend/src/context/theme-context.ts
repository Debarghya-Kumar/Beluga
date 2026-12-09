import { createContext, useContext } from 'react'

export type ThemePreference = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

export type ColorPaletteId =
  | 'red'
  | 'rose'
  | 'orange'
  | 'amber'
  | 'yellow'
  | 'lime'
  | 'green'
  | 'emerald'
  | 'teal'
  | 'cyan'
  | 'sky'
  | 'blue'
  | 'indigo'
  | 'violet'
  | 'purple'
  | 'fuchsia'
  | 'pink'
  | 'neutral'
  | 'stone'
  | 'zinc'
  | 'gray'
  | 'slate'
  | 'mauve'
  | 'olive'
  | 'mist'
  | 'taupe'

export type ColorPaletteGroup = 'accent' | 'base'

export interface ColorPaletteOption {
  id: ColorPaletteId
  label: string
  group: ColorPaletteGroup
  swatch: string
  lightForeground?: boolean
}

export const DEFAULT_COLOR_PALETTE: ColorPaletteId = 'red'

export const SHADCN_COLOR_PALETTES: ReadonlyArray<ColorPaletteOption> = [
  { id: 'red', label: 'Red', group: 'accent', swatch: 'oklch(0.577 0.245 27.325)' },
  { id: 'rose', label: 'Rose', group: 'accent', swatch: 'oklch(0.586 0.253 17.585)' },
  { id: 'orange', label: 'Orange', group: 'accent', swatch: 'oklch(0.646 0.222 41.116)' },
  {
    id: 'amber',
    label: 'Amber',
    group: 'accent',
    swatch: 'oklch(0.769 0.188 70.08)',
    lightForeground: true,
  },
  {
    id: 'yellow',
    label: 'Yellow',
    group: 'accent',
    swatch: 'oklch(0.852 0.199 91.936)',
    lightForeground: true,
  },
  {
    id: 'lime',
    label: 'Lime',
    group: 'accent',
    swatch: 'oklch(0.768 0.233 130.85)',
    lightForeground: true,
  },
  { id: 'green', label: 'Green', group: 'accent', swatch: 'oklch(0.627 0.194 149.214)' },
  { id: 'emerald', label: 'Emerald', group: 'accent', swatch: 'oklch(0.596 0.145 163.225)' },
  { id: 'teal', label: 'Teal', group: 'accent', swatch: 'oklch(0.6 0.118 184.704)' },
  { id: 'cyan', label: 'Cyan', group: 'accent', swatch: 'oklch(0.609 0.126 221.723)' },
  { id: 'sky', label: 'Sky', group: 'accent', swatch: 'oklch(0.588 0.158 241.966)' },
  { id: 'blue', label: 'Blue', group: 'accent', swatch: 'oklch(0.546 0.245 262.881)' },
  { id: 'indigo', label: 'Indigo', group: 'accent', swatch: 'oklch(0.511 0.262 276.966)' },
  { id: 'violet', label: 'Violet', group: 'accent', swatch: 'oklch(0.541 0.281 293.009)' },
  { id: 'purple', label: 'Purple', group: 'accent', swatch: 'oklch(0.558 0.288 302.321)' },
  { id: 'fuchsia', label: 'Fuchsia', group: 'accent', swatch: 'oklch(0.591 0.293 322.896)' },
  { id: 'pink', label: 'Pink', group: 'accent', swatch: 'oklch(0.592 0.249 0.584)' },
  { id: 'neutral', label: 'Neutral', group: 'base', swatch: 'oklch(0.556 0 0)' },
  { id: 'stone', label: 'Stone', group: 'base', swatch: 'oklch(0.553 0.013 58.071)' },
  { id: 'zinc', label: 'Zinc', group: 'base', swatch: 'oklch(0.552 0.016 285.938)' },
  { id: 'gray', label: 'Gray', group: 'base', swatch: 'oklch(0.551 0.027 264.364)' },
  { id: 'slate', label: 'Slate', group: 'base', swatch: 'oklch(0.554 0.046 257.417)' },
  { id: 'mauve', label: 'Mauve', group: 'base', swatch: 'oklch(0.542 0.034 322.5)' },
  { id: 'olive', label: 'Olive', group: 'base', swatch: 'oklch(0.58 0.031 107.3)' },
  { id: 'mist', label: 'Mist', group: 'base', swatch: 'oklch(0.56 0.021 213.5)' },
  { id: 'taupe', label: 'Taupe', group: 'base', swatch: 'oklch(0.547 0.021 43.1)' },
]

const VALID_PALETTE_IDS = new Set<string>(
  SHADCN_COLOR_PALETTES.map((palette) => palette.id),
)

export function isColorPaletteId(value: string): value is ColorPaletteId {
  return VALID_PALETTE_IDS.has(value)
}

export interface ThemeContextValue {
  theme: ThemePreference
  resolvedTheme: ResolvedTheme
  setTheme: (theme: ThemePreference) => void
  palette: ColorPaletteId
  setPalette: (palette: ColorPaletteId) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used inside ThemeProvider')
  }
  return context
}
