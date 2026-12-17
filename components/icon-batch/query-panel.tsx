'use client'

import { Search } from 'lucide-react'
import { useId, useMemo } from 'react'

import { Button } from '@/components/ui/button'
import { ICON_STYLES, RESULTS_PER_TERM, isIconStyle, type IconStyle } from '@/lib/icons8'
import { parseTerms } from '@/lib/parse-terms'

type QueryPanelProps = {
  draft: string
  onDraftChange: (value: string) => void
  style: IconStyle
  onStyleChange: (style: IconStyle) => void
  onSubmit: () => void
  error: string | null
}

const FIELD =
  'w-full rounded-lg border border-input bg-background text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

export function QueryPanel({ draft, onDraftChange, style, onStyleChange, onSubmit, error }: QueryPanelProps) {
  const id = useId()
  const count = useMemo(() => parseTerms(draft).terms.length, [draft])

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-json`} className="text-sm font-medium">
          Icon list (JSON)
        </label>
        <textarea
          id={`${id}-json`}
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || event.keyCode === 229) return
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
              event.preventDefault()
              onSubmit()
            }
          }}
          rows={10}
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-help`}
          placeholder={'{ "icons": [{ "search result of": "home" }] }'}
          className={`${FIELD} resize-y p-3 font-mono leading-relaxed aria-invalid:border-destructive`}
        />
        <p id={`${id}-help`} role={error ? 'alert' : undefined} className={error ? 'text-sm leading-relaxed text-destructive' : 'text-sm leading-relaxed text-muted-foreground'}>
          {error ?? `One entry per icon. Each gets its own labeled row of ${RESULTS_PER_TERM} results.`}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-style`} className="text-sm font-medium">
          Icon style
        </label>
        <select
          id={`${id}-style`}
          value={style}
          onChange={(event) => {
            if (isIconStyle(event.target.value)) onStyleChange(event.target.value)
          }}
          className={`${FIELD} h-9 px-2`}
        >
          {ICON_STYLES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <Button type="submit" size="lg">
        <Search aria-hidden="true" />
        {count > 0 ? `Search ${count} ${count === 1 ? 'icon' : 'icons'}` : 'Search icons'}
      </Button>
    </form>
  )
}
