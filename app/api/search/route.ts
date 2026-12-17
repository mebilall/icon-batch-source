import { NextResponse, type NextRequest } from 'next/server'

import {
  ICON_ID_PATTERN,
  MAX_TERM_LENGTH,
  RESULTS_PER_TERM,
  isIconStyle,
  type Icons8Icon,
  type SearchResult,
} from '@/lib/icons8'

const SEARCH_ENDPOINT = 'https://search.icons8.com/api/iconsets/v5/search'
const CACHE_SECONDS = 60 * 60 * 24

function toIcon(raw: unknown): Icons8Icon | null {
  if (!raw || typeof raw !== 'object') return null
  const { id, name, commonName, platform } = raw as Record<string, unknown>
  if (typeof id !== 'string' || !ICON_ID_PATTERN.test(id)) return null
  return {
    id,
    name: typeof name === 'string' ? name.slice(0, 120) : 'Icon',
    commonName: typeof commonName === 'string' ? commonName.slice(0, 120) : id,
    platform: typeof platform === 'string' ? platform.slice(0, 60) : '',
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const term = (searchParams.get('term') ?? '').trim()
  const style = searchParams.get('style') ?? 'all'

  if (!term || term.length > MAX_TERM_LENGTH) {
    return NextResponse.json({ error: 'Provide a search term of 1 to 80 characters.' }, { status: 400 })
  }
  if (!isIconStyle(style)) {
    return NextResponse.json({ error: 'Unknown icon style.' }, { status: 400 })
  }

  const url = new URL(SEARCH_ENDPOINT)
  url.search = new URLSearchParams({
    term,
    amount: String(RESULTS_PER_TERM),
    offset: '0',
    platform: style,
    language: 'en-US',
  }).toString()

  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      next: { revalidate: CACHE_SECONDS },
      signal: AbortSignal.timeout(12_000),
    })
    if (!res.ok) {
      return NextResponse.json({ error: `Icons8 search failed (status ${res.status}).` }, { status: 502 })
    }
    const data = (await res.json()) as { icons?: unknown[]; parameters?: { countAll?: unknown } }
    const icons = (Array.isArray(data.icons) ? data.icons : [])
      .flatMap((raw) => toIcon(raw) ?? [])
      .slice(0, RESULTS_PER_TERM)
    const total = typeof data.parameters?.countAll === 'number' ? data.parameters.countAll : icons.length
    const result: SearchResult = { term, total, icons }
    return NextResponse.json(result, {
      headers: { 'Cache-Control': `public, max-age=300, s-maxage=${CACHE_SECONDS}` },
    })
  } catch {
    return NextResponse.json({ error: 'Could not reach Icons8. Try again.' }, { status: 504 })
  }
}
