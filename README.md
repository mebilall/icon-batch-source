# Icon Batch

Bulk Icons8 search to SVG — paste a JSON list of icon names, browse Icons8 results for every term in one place, and export your picks as optimized SVGs in a ZIP archive or a combined SVG grid ready to paste straight into Figma.

**Live App:** [https://icon-batch-source.vercel.app](https://icon-batch-source.vercel.app)

## Features

- **Batch search:** Paste a JSON array of icon terms and search Icons8 across all of them at once, with optional style filtering.
- **Instant SVG conversion:** Converts selected Icons8 PNGs to clean vector SVGs in the browser using `esm-potrace-wasm` and `svgo`.
- **Ordered exports:** Exports preserve the order of your pasted list rather than click order.
- **ZIP & Figma export:** Download all selected icons as individual `.svg` files in a `.zip` (via `fflate`), or copy a combined grid SVG with named groups directly into Figma.

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling & UI:** Tailwind CSS v4, `@base-ui/react`, `lucide-react`, `shadcn`
- **Vectorization & Export:** `esm-potrace-wasm`, `svgo`, `fflate`
- **Data Fetching:** `swr`

## Getting Started

Install dependencies and start the development server using `pnpm`:

```bash
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

- `pnpm dev` — Start the Next.js development server
- `pnpm build` — Build the production bundle
- `pnpm start` — Start the production server

## Project Structure

- `app/` — Next.js App Router pages, layout, global styles, and `/api/search` route handler
- `components/icon-batch/` — Main workspace, query panel, term index, icon tiles, and selection tray
- `lib/` — Term parsing, Icons8 client helpers, rate limiting, PNG-to-SVG converter, and ZIP/Figma export utilities
