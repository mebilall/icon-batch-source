'use client'

import useSWR from 'swr'

import type { IconStyle, SearchResult } from '@/lib/icons8'
import { createLimiter } from '@/lib/limiter'

// Terms are requested a few at a time, in list order, so the top rows always fill in first.
const limit = createLimiter(4)

async function fetchIcons([, term, style]: readonly [string, string, IconStyle]) {
  return limit(async () => {
    const res = await fetch(`/api/search?${new URLSearchParams({ term, style })}`)
    const body = await res.json().catch(() => null)
    if (!res.ok) throw new Error(body?.error ?? 'Search failed. Try again.')
    return body as SearchResult
  })
}

export function useIconSearch(term: string, style: IconStyle) {
  return useSWR(['icon-search', term, style] as const, fetchIcons, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
    shouldRetryOnError: false,
  })
}
