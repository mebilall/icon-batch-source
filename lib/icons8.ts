export const RESULTS_PER_TERM = 17
export const MAX_TERMS = 100
export const MAX_TERM_LENGTH = 80

export const ICON_STYLES = [
  { value: 'all', label: 'All styles' },
  { value: 'ios7', label: 'iOS 17 Outlined' },
  { value: 'ios_filled', label: 'iOS 17 Filled' },
  { value: 'ios11', label: 'iOS 17 Glyph' },
  { value: 'm_outlined', label: 'Material Outlined' },
  { value: 'm_rounded', label: 'Material Rounded' },
  { value: 'm_sharp', label: 'Material Sharp' },
  { value: 'fluent-systems-regular', label: 'Fluent System Regular' },
  { value: 'fluent-systems-filled', label: 'Fluent System Filled' },
  { value: 'sf-regular', label: 'SF Regular' },
  { value: 'glyph-neue', label: 'Glyph Neue' },
  { value: 'pulsar-line', label: 'Pulsar Line' },
  { value: 'win10', label: 'Windows 10' },
  { value: 'fluent', label: 'Fluency (color)' },
  { value: 'color', label: 'Color' },
  { value: 'dusk', label: 'Dusk' },
  { value: 'liquid-glass', label: 'Liquid Glass' },
] as const

export type IconStyle = (typeof ICON_STYLES)[number]['value']

export function isIconStyle(value: string): value is IconStyle {
  return ICON_STYLES.some((style) => style.value === value)
}

export type Icons8Icon = {
  id: string
  name: string
  commonName: string
  platform: string
}

export type SearchResult = {
  term: string
  total: number
  icons: Icons8Icon[]
}

export type SelectedIcon = {
  key: string
  term: string
  icon: Icons8Icon
}

export const ICON_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

const CDN = 'https://img.icons8.com/'

export const thumbnailUrl = (id: string) => `${CDN}?size=96&id=${encodeURIComponent(id)}&format=png`

// The tracer needs a large raster to produce clean curves.
export const traceSourceUrl = (id: string) => `${CDN}?size=1100&id=${encodeURIComponent(id)}&format=png`

export const selectionKey = (term: string, iconId: string) => `${term}::${iconId}`

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
