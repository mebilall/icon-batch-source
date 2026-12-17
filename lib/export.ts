import { strToU8, zipSync } from 'fflate'

export type ExportItem = { name: string; svg: string }

export function uniqueNames<T extends { name: string }>(items: T[]): T[] {
  const counts = new Map<string, number>()
  return items.map((item) => {
    const base = item.name || 'icon'
    const count = (counts.get(base) ?? 0) + 1
    counts.set(base, count)
    return { ...item, name: count === 1 ? base : `${base}-${count}` }
  })
}

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/**
 * Lays the SVGs out in a grid inside one SVG document. Figma turns pasted SVG markup
 * into vector layers, and each icon lands as its own group named after its term.
 */
export function combineSvgsForFigma(items: ExportItem[], { columns = 6, gap = 48 } = {}) {
  const parser = new DOMParser()
  let maxCell = 0
  const parsed = items.flatMap(({ name, svg }) => {
    const root = parser.parseFromString(svg, 'image/svg+xml').documentElement
    if (root.nodeName !== 'svg') return []
    const [minX, minY, vbWidth, vbHeight] = (root.getAttribute('viewBox') ?? '').split(/[\s,]+/).map(Number)
    const width = Number.parseFloat(root.getAttribute('width') ?? '') || vbWidth || 512
    const height = Number.parseFloat(root.getAttribute('height') ?? '') || vbHeight || 512
    maxCell = Math.max(maxCell, width, height)
    return [
      {
        name,
        inner: root.innerHTML,
        width,
        height,
        minX: minX || 0,
        minY: minY || 0,
        vbWidth: vbWidth || width,
        vbHeight: vbHeight || height,
      },
    ]
  })
  if (!parsed.length) return ''

  const cols = Math.min(columns, parsed.length)
  const rows = Math.ceil(parsed.length / cols)
  const parts = parsed.map((icon, index) => {
    const x = (index % cols) * (maxCell + gap)
    const y = Math.floor(index / cols) * (maxCell + gap)
    const sx = icon.width / icon.vbWidth
    const sy = icon.height / icon.vbHeight
    return `<g id="${escapeAttr(icon.name)}" transform="translate(${x} ${y}) scale(${sx} ${sy}) translate(${-icon.minX} ${-icon.minY})">${icon.inner}</g>`
  })

  const totalWidth = cols * maxCell + (cols - 1) * gap
  const totalHeight = rows * maxCell + (rows - 1) * gap
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${totalHeight}" viewBox="0 0 ${totalWidth} ${totalHeight}">${parts.join('')}</svg>`
}

export function buildZip(items: ExportItem[]) {
  const files = Object.fromEntries(items.map(({ name, svg }) => [`${name}.svg`, strToU8(svg)]))
  return new Blob([zipSync(files, { level: 6 }) as BlobPart], { type: 'application/zip' })
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function legacyCopy(text: string) {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  const ok = document.execCommand('copy')
  textarea.remove()
  return ok
}

/**
 * Takes a promise so the clipboard write can start inside the click handler: Safari
 * drops clipboard access if the text only becomes available after an await.
 */
export async function copyToClipboard(text: Promise<string>) {
  if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
    try {
      const blob = text.then((value) => new Blob([value], { type: 'text/plain' }))
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })])
      return
    } catch {
      // Fall through to the simpler clipboard paths.
    }
  }
  const value = await text
  try {
    await navigator.clipboard.writeText(value)
    return
  } catch {
    if (!legacyCopy(value)) throw new Error('Your browser blocked the clipboard. Click Copy for Figma again.')
  }
}
