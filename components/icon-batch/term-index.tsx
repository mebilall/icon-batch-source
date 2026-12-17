'use client'

import { LoaderCircle, TriangleAlert } from 'lucide-react'

import { useIconSearch } from '@/components/icon-batch/use-icon-search'
import type { IconStyle } from '@/lib/icons8'

type TermIndexProps = {
  terms: string[]
  style: IconStyle
  selectedByTerm: ReadonlyMap<string, ReadonlySet<string>>
}

function TermIndexItem({ term, index, style, selectedCount }: { term: string; index: number; style: IconStyle; selectedCount: number }) {
  const { data, error, isLoading } = useIconSearch(term, style)

  return (
    <li>
      <a
        href={`#term-${index}`}
        className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="truncate font-mono">{term}</span>
        <span className="flex shrink-0 items-center gap-2">
          {isLoading ? (
            <LoaderCircle className="size-3.5 animate-spin text-muted-foreground" role="img" aria-label="Searching" />
          ) : error ? (
            <TriangleAlert className="size-3.5 text-destructive" role="img" aria-label="Search failed" />
          ) : data?.icons.length === 0 ? (
            <span className="text-xs text-muted-foreground">none</span>
          ) : null}
          {selectedCount > 0 && (
            <span className="rounded-full bg-primary px-1.5 text-xs leading-5 font-medium text-primary-foreground tabular-nums">
              {selectedCount}
              <span className="sr-only"> selected</span>
            </span>
          )}
        </span>
      </a>
    </li>
  )
}

export function TermIndex({ terms, style, selectedByTerm }: TermIndexProps) {
  const picked = terms.filter((term) => selectedByTerm.has(term)).length

  return (
    <nav aria-label="Icon list" className="hidden flex-col gap-2 lg:flex">
      <p className="flex items-baseline justify-between px-2 text-xs text-muted-foreground">
        <span className="font-medium tracking-wide uppercase">Your list</span>
        <span className="tabular-nums">{`${picked} of ${terms.length} picked`}</span>
      </p>
      <ol className="flex flex-col">
        {terms.map((term, index) => (
          <TermIndexItem
            key={term}
            term={term}
            index={index}
            style={style}
            selectedCount={selectedByTerm.get(term)?.size ?? 0}
          />
        ))}
      </ol>
    </nav>
  )
}
