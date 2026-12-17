'use client'

import { Check } from 'lucide-react'
import { memo } from 'react'

import { thumbnailUrl, type Icons8Icon } from '@/lib/icons8'
import { cn } from '@/lib/utils'

export type ToggleIcon = (term: string, icon: Icons8Icon, select: boolean) => void

type IconTileProps = {
  term: string
  icon: Icons8Icon
  index: number
  selected: boolean
  onToggle: ToggleIcon
}

export const IconTile = memo(function IconTile({ term, icon, index, selected, onToggle }: IconTileProps) {
  const label = icon.platform ? `${icon.name} (${icon.platform})` : icon.name

  return (
    <li className="animate-tile-in motion-reduce:animate-none" style={{ animationDelay: `${index * 18}ms` }}>
      <button
        type="button"
        aria-pressed={selected}
        aria-label={label}
        title={label}
        onClick={() => onToggle(term, icon, !selected)}
        className={cn(
          'relative flex aspect-square w-full items-center justify-center rounded-lg border bg-card outline-none transition-colors hover:border-primary/60 focus-visible:ring-3 focus-visible:ring-ring/50',
          selected && 'border-primary bg-accent ring-2 ring-primary',
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbnailUrl(icon.id)}
          alt=""
          width={40}
          height={40}
          loading="lazy"
          decoding="async"
          className="size-10 object-contain"
        />
        {selected && (
          <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-3" strokeWidth={3} aria-hidden="true" />
          </span>
        )}
      </button>
    </li>
  )
})
