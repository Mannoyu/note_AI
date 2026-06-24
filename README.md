# NotesAI

NotesAI is a local-first note assistant built with Next.js 16 App Router. It supports Markdown note taking, image OCR, AI summaries, supplement generation, and quiz creation, while storing note history in the browser with `IndexedDB`.

## Features

- Markdown editing with preview
- Image upload with OCR text extraction
- AI summary and supplement generation
- AI quiz generation from note content
- Local theme and API settings persistence
- Note history browsing, searching, and deletion

## Developer Docs

- [Developer Onboarding](./docs/developer-onboarding.md)

## Stack

- Next.js 16
- React 19
- Tailwind CSS 4
- TypeScript
- Browser `IndexedDB` and `localStorage`

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Optionally create `.env.local` in the project root:

```bash
DEEPSEEK_API_KEY=your_deepseek_key
BAIDU_OCR_API_KEY=your_baidu_ocr_key
BAIDU_OCR_SECRET_KEY=your_baidu_ocr_secret
```

These secrets can also be entered in the app settings. When environment variables are absent, the current browser's local settings are used for requests.

3. Start the dev server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Data and Settings

- Note content is stored in the current browser's `IndexedDB`.
- Theme and API settings are stored in `localStorage`.
- The current OCR route accepts only Baidu OCR requests.

## Key Directories

```text
app/
  layout.tsx          Root layout, metadata, theme bootstrap
  globals.css         Global tokens and shared styles
  page.tsx            Main editor page
  history/page.tsx    Note history page
  api/                AI and OCR route handlers
  components/         UI components
  lib/                Storage, settings, server helpers, types
```

## Maintenance Notes

- This project uses Next.js 16. Before changing framework conventions, read the relevant docs under `node_modules/next/dist/docs/`.
- Keep global CSS limited to shared tokens, base resets, and a small set of reusable classes.
- Avoid reintroducing build-time network dependencies like Google Fonts unless they are vendored locally.
