'use client'

import { Copy, Download, LoaderCircle, TriangleAlert, X } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { convertIcon, useConversions, type Conversion } from '@/lib/converter'
import { buildZip, combineSvgsForFigma, copyToClipboard, downloadBlob, uniqueNames, type ExportItem } from '@/lib/export'
import { slugify, thumbnailUrl, type SelectedIcon } from '@/lib/icons8'

type SelectionTrayProps = {
  items: SelectedIcon[]
  onRemove: (key: string) => void
  onClear: () => void
}

type Notice = { text: string; failed: boolean; forCount: number }

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

async function prepare(items: SelectedIcon[]): Promise<{ ready: ExportItem[]; failed: number }> {
  const settled = await Promise.allSettled(items.map((item) => convertIcon(item.icon.id)))
  const ready = uniqueNames(
    items.flatMap((item, i) => {
      const outcome = settled[i]
      return outcome.status === 'fulfilled' ? [{ name: slugify(item.term) || 'icon', svg: outcome.value }] : []
    }),
  )
  if (!ready.length) {
    const rejected = settled.find((outcome) => outcome.status === 'rejected')
    throw new Error(rejected?.reason?.message ?? 'Could not convert those icons.')
  }
  return { ready, failed: items.length - ready.length }
}

function statusLabel(conversion?: Conversion) {
  if (conversion?.status === 'ready') return 'SVG ready'
  if (conversion?.status === 'error') return conversion.error ?? 'Conversion failed'
  return 'converting to SVG'
}

function TrayChip({ item, conversion, onRemove }: { item: SelectedIcon; conversion?: Conversion; onRemove: (key: string) => void }) {
  const status = conversion?.status
  const percent = status === 'tracing' ? Math.max(15, Math.round((conversion?.progress ?? 0) * 100)) : status === 'fetching' ? 8 : 0

  return (
    <li>
      <button
        type="button"
        onClick={() => onRemove(item.key)}
        aria-label={`Remove ${item.icon.name} from ${item.term} (${statusLabel(conversion)})`}
        title={`${item.term} — ${statusLabel(conversion)}. Click to remove.`}
        className="group relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-card outline-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumbnailUrl(item.icon.id)} alt="" width={24} height={24} className="size-6 object-contain" />
        {status === 'error' ? (
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-destructive" />
        ) : status !== 'ready' ? (
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-muted">
            <span className="block h-full bg-primary transition-[width] duration-300" style={{ width: `${percent}%` }} />
          </span>
        ) : null}
        <span
          aria-hidden="true"
          className="absolute inset-0 hidden items-center justify-center bg-foreground/75 text-background group-hover:flex group-focus-visible:flex"
        >
          <X className="size-4" />
        </span>
      </button>
    </li>
  )
}

export function SelectionTray({ items, onRemove, onClear }: SelectionTrayProps) {
  const conversions = useConversions()
  const [busy, setBusy] = useState<'zip' | 'copy' | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)

  if (!items.length) return null

  const total = items.length
  const readyCount = items.filter((item) => conversions.get(item.icon.id)?.status === 'ready').length
  const errorCount = items.filter((item) => conversions.get(item.icon.id)?.status === 'error').length
  // A notice only describes the selection it was produced for.
  const activeNotice = notice?.forCount === total ? notice : null
  const progressText =
    readyCount === total
      ? `${plural(total, 'SVG')} ready`
      : errorCount > 0 && readyCount + errorCount === total
        ? `${readyCount} of ${total} ready, ${errorCount} failed`
        : `Converting to SVG — ${readyCount} of ${total} ready`

  const report = (text: string, failed = false) => setNotice({ text, failed, forCount: total })

  async function handleDownload() {
    setBusy('zip')
    try {
      const { ready, failed } = await prepare(items)
      downloadBlob(buildZip(ready), `icons8-${ready.length}-svg.zip`)
      report(`Downloaded ${plural(ready.length, 'SVG')}${failed ? ` (${failed} failed)` : ''}.`, failed > 0)
    } catch (error) {
      report(error instanceof Error ? error.message : 'Download failed.', true)
    } finally {
      setBusy(null)
    }
  }

  async function handleCopy() {
    setBusy('copy')
    const prepared = prepare(items)
    try {
      await copyToClipboard(prepared.then(({ ready }) => combineSvgsForFigma(ready)))
      const { ready, failed } = await prepared
      const pasteKey = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘V' : 'Ctrl+V'
      report(`Copied ${plural(ready.length, 'SVG')}${failed ? ` (${failed} failed)` : ''} — press ${pasteKey} in Figma.`, failed > 0)
    } catch (error) {
      report(error instanceof Error ? error.message : 'Copy failed.', true)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="sticky bottom-3 z-40 mt-auto">
      <section
        aria-label="Selected icons"
        className="mx-auto flex max-w-5xl flex-col gap-3 rounded-xl bg-foreground p-3 text-background shadow-xl md:flex-row md:items-center"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <p role="status" aria-live="polite" className="flex min-w-0 items-center gap-2 text-sm">
              <span className="shrink-0 font-semibold">{`${total} selected`}</span>
              <span className="flex min-w-0 items-center gap-1.5 text-background/75">
                {activeNotice?.failed && <TriangleAlert className="size-3.5 shrink-0" aria-hidden="true" />}
                <span className="truncate">{activeNotice?.text ?? progressText}</span>
              </span>
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClear}
              disabled={busy !== null}
              className="text-background hover:bg-background/15 hover:text-background"
            >
              Clear
            </Button>
          </div>
          <ul className="flex gap-1.5 overflow-x-auto p-0.5">
            {items.map((item) => (
              <TrayChip key={item.key} item={item} conversion={conversions.get(item.icon.id)} onRemove={onRemove} />
            ))}
          </ul>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="secondary"
            size="lg"
            onClick={handleCopy}
            disabled={busy !== null}
            className="flex-1 bg-background text-foreground hover:bg-background/90 md:flex-none"
          >
            {busy === 'copy' ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Copy aria-hidden="true" />}
            Copy for Figma
          </Button>
          <Button size="lg" onClick={handleDownload} disabled={busy !== null} className="flex-1 md:flex-none">
            {busy === 'zip' ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Download aria-hidden="true" />}
            Download ZIP
          </Button>
        </div>
      </section>
    </div>
  )
}
