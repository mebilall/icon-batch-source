'use client'

import { useSyncExternalStore } from 'react'

import { traceSourceUrl } from '@/lib/icons8'
import { createLimiter } from '@/lib/limiter'

export type ConversionStatus = 'queued' | 'fetching' | 'tracing' | 'ready' | 'error'
export type Conversion = { status: ConversionStatus; progress: number; svg?: string; error?: string }

type TraceResult = { svg: string; colors: number }

const EMPTY: ReadonlyMap<string, Conversion> = new Map()
let snapshot: ReadonlyMap<string, Conversion> = EMPTY
const listeners = new Set<() => void>()
const jobs = new Map<string, Promise<string>>()

// Tracing is CPU-heavy (one worker per icon), so a small pool keeps the page responsive.
const limit = createLimiter(3)

function setConversion(id: string, conversion: Conversion) {
  const next = new Map(snapshot)
  next.set(id, conversion)
  snapshot = next
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useConversions() {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => EMPTY,
  )
}

async function fetchPng(id: string) {
  const res = await fetch(traceSourceUrl(id), { credentials: 'omit' })
  const type = res.headers.get('content-type') ?? ''
  if (!res.ok || !type.startsWith('image/png')) {
    throw new Error(`Icons8 did not return an image (status ${res.status}).`)
  }
  return res.blob()
}

async function readPixels(png: Blob) {
  const bitmap = await createImageBitmap(png)
  const canvas =
    typeof OffscreenCanvas === 'undefined'
      ? Object.assign(document.createElement('canvas'), { width: bitmap.width, height: bitmap.height })
      : new OffscreenCanvas(bitmap.width, bitmap.height)
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null
  if (!ctx) throw new Error('Canvas is not supported in this browser.')
  ctx.drawImage(bitmap, 0, 0)
  bitmap.close()
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  return { width, height, pixels: data }
}

async function trace(png: Blob, onProgress: (progress: number) => void) {
  const request = await readPixels(png)
  const worker = new Worker('/trace-worker.js', { type: 'module' })
  return new Promise<TraceResult>((resolve, reject) => {
    worker.onmessage = ({ data }) => {
      if (data.type === 'progress') return onProgress(data.processed / data.total)
      worker.terminate()
      if (data.type === 'done') resolve({ svg: data.svg, colors: data.colors })
      else reject(new Error(data.message))
    }
    worker.onerror = (event) => {
      worker.terminate()
      reject(new Error(event.message || 'The tracing worker crashed.'))
    }
    worker.postMessage(request, [request.pixels.buffer])
  })
}

async function run(id: string) {
  setConversion(id, { status: 'fetching', progress: 0 })
  const png = await fetchPng(id)
  setConversion(id, { status: 'tracing', progress: 0 })
  const { svg, colors } = await trace(png, (progress) => setConversion(id, { status: 'tracing', progress }))
  if (colors === 0) throw new Error('No visible shapes found in that icon.')
  setConversion(id, { status: 'ready', progress: 1, svg })
  return svg
}

/** Converts an Icons8 icon to SVG once; repeat calls reuse the running or finished job. */
export function convertIcon(id: string): Promise<string> {
  const existing = jobs.get(id)
  if (existing) return existing

  setConversion(id, { status: 'queued', progress: 0 })
  const job = limit(() => run(id)).catch((error) => {
    // A failed icon is retried on the next request instead of caching the error.
    jobs.delete(id)
    const message = error instanceof Error ? error.message : 'Conversion failed.'
    setConversion(id, { status: 'error', progress: 0, error: message })
    throw new Error(message)
  })
  jobs.set(id, job)
  return job
}
