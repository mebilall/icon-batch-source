import { MAX_TERM_LENGTH, MAX_TERMS } from '@/lib/icons8'

export const SAMPLE_JSON = `{
  "icons": [
    { "search result of": "home" },
    { "search result of": "search" },
    { "search result of": "menu" },
    { "search result of": "arrow-left" },
    { "search result of": "arrow-right" },
    { "search result of": "user" },
    { "search result of": "settings" },
    { "search result of": "bell" },
    { "search result of": "lock" },
    { "search result of": "log-out" },
    { "search result of": "plus" },
    { "search result of": "edit" },
    { "search result of": "trash" },
    { "search result of": "save" },
    { "search result of": "download" },
    { "search result of": "upload" },
    { "search result of": "mail" },
    { "search result of": "message-circle" },
    { "search result of": "phone" },
    { "search result of": "check-circle" },
    { "search result of": "alert-triangle" },
    { "search result of": "x-circle" },
    { "search result of": "info" }
  ]
}`

const TERM_KEY = 'search result of'
const TERM_ENTRY = /"search result of"\s*:\s*"([^"]+)"/gi

export type ParsedTerms = { terms: string[]; error?: string }

function termFrom(entry: unknown): string | null {
  if (typeof entry === 'string') return entry
  if (entry && typeof entry === 'object') {
    const record = entry as Record<string, unknown>
    const value = record[TERM_KEY] ?? Object.values(record).find((v) => typeof v === 'string')
    return typeof value === 'string' ? value : null
  }
  return null
}

function fromJson(data: unknown): string[] {
  const list = Array.isArray(data)
    ? data
    : data && typeof data === 'object'
      ? ((Object.values(data as Record<string, unknown>).find(Array.isArray) as unknown[] | undefined) ?? [data])
      : [data]
  return list.flatMap((entry) => termFrom(entry) ?? [])
}

function clean(terms: string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const raw of terms) {
    const term = raw.trim().replace(/\s+/g, ' ').slice(0, MAX_TERM_LENGTH)
    const key = term.toLowerCase()
    if (!term || seen.has(key)) continue
    seen.add(key)
    result.push(term)
  }
  return result.slice(0, MAX_TERMS)
}

/** Accepts the `{ "icons": [{ "search result of": "home" }] }` format, a JSON array, or a plain list. */
export function parseTerms(input: string): ParsedTerms {
  const text = input.trim()
  if (!text) return { terms: [], error: 'Paste a JSON list of icons first.' }

  let terms: string[]
  try {
    terms = fromJson(JSON.parse(text))
  } catch {
    const looksLikeJson = /^[[{]/.test(text)
    // A truncated or slightly broken paste still contains readable entries.
    const salvaged = [...text.matchAll(TERM_ENTRY)].map((match) => match[1])
    if (salvaged.length) terms = salvaged
    else if (looksLikeJson) return { terms: [], error: 'That JSON is not valid. Check for a missing quote, comma, or bracket.' }
    else terms = text.split(/[\n,]+/)
  }

  const cleaned = clean(terms)
  if (!cleaned.length) return { terms: [], error: 'No icon names found. Use { "icons": [{ "search result of": "home" }] }.' }
  return { terms: cleaned }
}
