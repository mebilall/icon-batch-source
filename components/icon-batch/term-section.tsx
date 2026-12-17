'use client'

import { RotateCw } from 'lucide-react'
import { memo } from 'react'

import { IconTile, type ToggleIcon } from '@/components/icon-batch/icon-tile'
import { useIconSearch } from '@/components/icon-batch/use-icon-search'
import { Button } from '@/components/ui/button'
import { RESULTS_PER_TERM, type IconStyle } from '@/lib/icons8'

const GRID = 'grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2'
const SKELETONS = Array.from({ length: RESULTS_PER_TERM }, (_, i) => i)

type TermSectionProps = {
  term: string
  index: number
  style: IconStyle
  selectedIds?: ReadonlySet<string>
  onToggle: ToggleIcon
}

export const TermSection = memo(function TermSection({ term, index, style, selectedIds, onToggle }: TermSectionProps) {
  const { data, error, isLoading, isValidating, mutate } = useIconSearch(term, style)
  const headingId = `term-heading-${index}`
  const selectedCount = selectedIds?.size ?? 0
  const pending = isLoading || (isValidating && !data)

  const summary = pending
    ? 'Searching…'
    : error
      ? 'Search failed'
      : `${data?.icons.length ?? 0} ${data?.icons.length === 1 ? 'result' : 'results'}`

  return (
    <section id={`term-${index}`} aria-labelledby={headingId} aria-busy={pending} className="flex scroll-mt-6 flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2
          id={headingId}
          className="rounded-md bg-foreground px-2.5 py-1 font-mono text-sm font-medium text-background"
        >
          {term}
        </h2>
        <p className="text-sm text-muted-foreground">
          {selectedCount > 0 && <span className="font-medium text-primary">{`${selectedCount} selected · `}</span>}
          {summary}
        </p>
      </div>

      {pending ? (
        <ul className={GRID} aria-hidden="true">
          {SKELETONS.map((i) => (
            <li key={i} className="aspect-square animate-pulse rounded-lg bg-muted" />
          ))}
        </ul>
      ) : error ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed p-4">
          <p className="text-sm leading-relaxed text-muted-foreground">{error.message}</p>
          <Button variant="outline" size="sm" onClick={() => mutate()}>
            <RotateCw aria-hidden="true" />
            Retry
          </Button>
        </div>
      ) : data && data.icons.length > 0 ? (
        <ul className={GRID}>
          {data.icons.map((icon, i) => (
            <IconTile
              key={icon.id}
              term={term}
              icon={icon}
              index={i}
              selected={selectedIds?.has(icon.id) ?? false}
              onToggle={onToggle}
            />
          ))}
        </ul>
      ) : (
        <p className="rounded-lg border border-dashed p-4 text-sm leading-relaxed text-muted-foreground">
          {`Icons8 has no results for “${term}” in this style. Try another word or switch to All styles.`}
        </p>
      )}
    </section>
  )
})
