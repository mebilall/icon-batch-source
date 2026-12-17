'use client'

import { useCallback, useMemo, useState } from 'react'

import type { ToggleIcon } from '@/components/icon-batch/icon-tile'
import { QueryPanel } from '@/components/icon-batch/query-panel'
import { SelectionTray } from '@/components/icon-batch/selection-tray'
import { TermIndex } from '@/components/icon-batch/term-index'
import { TermSection } from '@/components/icon-batch/term-section'
import { convertIcon } from '@/lib/converter'
import { RESULTS_PER_TERM, selectionKey, type IconStyle, type SelectedIcon } from '@/lib/icons8'
import { SAMPLE_JSON, parseTerms } from '@/lib/parse-terms'

export function IconBatch() {
  const [draft, setDraft] = useState(SAMPLE_JSON)
  const [style, setStyle] = useState<IconStyle>('all')
  const [terms, setTerms] = useState<string[]>([])
  const [parseError, setParseError] = useState<string | null>(null)
  const [selection, setSelection] = useState<ReadonlyMap<string, SelectedIcon>>(() => new Map())

  const selectedByTerm = useMemo(() => {
    const byTerm = new Map<string, Set<string>>()
    for (const { term, icon } of selection.values()) {
      const ids = byTerm.get(term) ?? new Set<string>()
      ids.add(icon.id)
      byTerm.set(term, ids)
    }
    return byTerm
  }, [selection])

  // Exports follow the order of the pasted list, not the order icons were clicked in.
  const orderedSelection = useMemo(() => {
    const order = new Map(terms.map((term, index) => [term, index]))
    const rank = (term: string) => order.get(term) ?? Number.MAX_SAFE_INTEGER
    return [...selection.values()].sort((a, b) => rank(a.term) - rank(b.term))
  }, [selection, terms])

  const handleSubmit = () => {
    const parsed = parseTerms(draft)
    setParseError(parsed.error ?? null)
    if (!parsed.error) setTerms(parsed.terms)
  }

  const handleToggle = useCallback<ToggleIcon>((term, icon, select) => {
    const key = selectionKey(term, icon.id)
    setSelection((current) => {
      const next = new Map(current)
      if (select) next.set(key, { key, term, icon })
      else next.delete(key)
      return next
    })
    // Converting starts on selection, so exporting later is instant.
    if (select) convertIcon(icon.id).catch(() => {})
  }, [])

  const handleRemove = useCallback((key: string) => {
    setSelection((current) => {
      const next = new Map(current)
      next.delete(key)
      return next
    })
  }, [])

  return (
    <div className="mx-auto grid min-h-dvh max-w-screen-2xl lg:grid-cols-[22rem_minmax(0,1fr)]">
      <aside className="flex flex-col gap-6 border-b bg-card px-5 pt-6 pb-6 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-r lg:border-b-0">
        <header className="flex flex-col gap-1.5">
          <h1 className="text-xl font-semibold tracking-tight text-balance">Icon Batch</h1>
          <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
            Search Icons8 for a whole list at once, pick what you need, and export every icon as SVG in one go.
          </p>
        </header>
        <QueryPanel
          draft={draft}
          onDraftChange={setDraft}
          style={style}
          onStyleChange={setStyle}
          onSubmit={handleSubmit}
          error={parseError}
        />
        {terms.length > 0 && <TermIndex terms={terms} style={style} selectedByTerm={selectedByTerm} />}
      </aside>

      <main className="flex min-w-0 flex-col gap-8 px-5 pt-6 pb-3 lg:px-8 lg:pt-8">
        {terms.length === 0 ? (
          <div className="flex min-h-64 flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-8 text-center">
            <h2 className="text-lg font-medium text-balance">Your icons will line up here</h2>
            <p className="max-w-md text-sm leading-relaxed text-pretty text-muted-foreground">
              {`Paste your JSON list and press Search. Every entry gets a labeled row of ${RESULTS_PER_TERM} Icons8 results, filling in from the top so you can start picking right away.`}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {terms.map((term, index) => (
              <TermSection
                key={term}
                term={term}
                index={index}
                style={style}
                selectedIds={selectedByTerm.get(term)}
                onToggle={handleToggle}
              />
            ))}
          </div>
        )}
        <SelectionTray items={orderedSelection} onRemove={handleRemove} onClear={() => setSelection(new Map())} />
      </main>
    </div>
  )
}
