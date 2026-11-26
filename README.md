# HireCraft

A free, privacy-first, ATS-friendly resume builder with optional bring-your-own-key (BYOK) AI helpers, built for students and freshers in India.

- **Zero cost to run:** Static/SSR Next.js App Router app deployable on Vercel Hobby with no database, no auth, and no environment variables.
- **Browser-only storage:** All resumes (`hirecraft:v1`) and AI keys (`hirecraft:ai:v1`) stay in your browser's `localStorage`.
- **Optional AI:** Every core feature (guided builder, 6 templates, live A4 preview, rule-based ATS score, local JD keyword matching, selectable-text PDF export, and DOCX export) works with **no API key**.

---

## Local Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Useful Scripts

```bash
npm run dev          # Start development server
npm run build        # Production Next.js build
npm run lint         # ESLint check
npm test             # Run ATS scoring & keyword extraction unit tests
npx tsc --noEmit     # TypeScript strict type check
```

---

## Project Structure

```text
app/
├── page.tsx                         # Landing page (hero, how it works, 6 template previews, export demo, FAQ)
├── not-found.tsx                    # Custom 404 page
├── layout.tsx                       # Root layout with TooltipProvider & Toaster
└── (dashboard)/
    ├── layout.tsx                   # Shared header/nav, storage quota warning, footer
    ├── dashboard/page.tsx           # Resume list, expandable preview, export, duplicate/rename/delete
    ├── settings/page.tsx            # BYOK AI provider configuration & local data controls
    └── builder/[id]/page.tsx        # 3-column builder (sidebar, wizard/design/ATS, live A4 preview)
components/
├── builder/                         # BuilderSidebar, BuilderWizard, SectionEditor, BuilderPreview, AppearancePanel, ATSPanel
├── templates/                       # 6 HTML preview templates (Classic, Minimal, Modern, Sidebar, BoldHeader, CreativeClean)
└── ui/                              # shadcn/ui + Base UI primitives
lib/
├── ai/                              # Browser-direct AIProvider fetch adapters + Zod-validated helpers
├── ats/                             # Rule-based ATS scorer (ATS_CONFIG) + local JD keyword extractor
├── constants/                       # Curated ATS-safe fonts + Indian fresher sample resume data
├── export/                          # Selectable-text PDF (@react-pdf/renderer) + DOCX (docx) exporters
├── store/                           # Zustand persisted stores (resumeStore, aiSettingsStore) + types
├── templates/                       # Single source of truth definitions, layout configs, tokens, and render helpers
└── utils/                           # cn, date formatting, localStorage quota helpers
```

---

## Templates & HTML/PDF Parity

Template metadata and layout configuration live in [`lib/templates/definitions.ts`](lib/templates/definitions.ts) and design tokens in [`lib/templates/tokens.ts`](lib/templates/tokens.ts). Shared section helpers live in [`lib/templates/renderHelpers.ts`](lib/templates/renderHelpers.ts).

- **ATS-Friendly (single column, PDF + DOCX):** `classic`, `minimal`, `modern`
- **Designer (multi-column / visual bands, PDF only):** `sidebar`, `bold-header`, `creative-clean`

### Adding a New Template

1. Add the new ID to `TemplateId` in `lib/store/types.ts`.
2. Add its metadata to `TEMPLATE_DEFINITIONS` and layout rules to `TEMPLATE_LAYOUTS` in `lib/templates/definitions.ts`, and include its ID in `ATS_FRIENDLY_TEMPLATES` or `DESIGNER_TEMPLATES`.
3. Create the HTML preview component in `components/templates/<Name>Template.tsx` using `lib/templates/renderHelpers.ts` and register it in `BuilderPreview.tsx`, `app/page.tsx`, and `app/(dashboard)/dashboard/page.tsx`.
4. Create the matching `@react-pdf/renderer` component in `lib/export/pdf-templates/<Name>PdfTemplate.tsx` using `lib/export/pdf-templates/base.ts` and register it in `lib/export/pdf.ts`.

### HTML ↔ PDF Parity Checklist

- Both HTML and PDF templates read from `getEffectiveAppearance(resume.appearance, resume.templateId)` and sort `resume.sections` by `order` while filtering `visible`.
- Both use `getAccentPalette` (via `getAccentColorVariations`) so preset and custom hex colors produce identical contrast and light tints.
- Both format dates through `lib/utils/dates.ts` (`getEntryDateText`) so `YYYY-MM` inputs never shift across timezones.
- Fonts in PDF export map cleanly via `resolvePdfFontFamily` to embedded PDF standard fonts (`Helvetica` / `Times-Roman`) for reliable, selectable-text output offline and online.

---

## ATS Scoring Configuration

Rule-based ATS scoring lives in [`lib/ats/scoring.ts`](lib/ats/scoring.ts) and local keyword extraction in [`lib/ats/keywords.ts`](lib/ats/keywords.ts).

All scoring weights are centralized in `ATS_CONFIG` inside `lib/ats/scoring.ts`:

- **With a pasted Job Description:** `completeness` (30%), `bulletQuality` (20%), `keywordMatch` (35%), `formatting` (15%).
- **Without a Job Description:** the 35% keyword weight is redistributed proportionally (`completeness` 46%, `bulletQuality` 31%, `formatting` 23%), and the ATS panel displays a notice explaining the redistribution.
- Designer templates receive an automatic formatting deduction with a clickable suggestion explaining why.

---

## AI Providers & Privacy Model

- **Browser-direct calls:** [`lib/ai/providers.ts`](lib/ai/providers.ts) calls provider REST endpoints directly from the browser (`fetch`) with no Next.js API proxy routes.
- **Supported providers:** Google Gemini, OpenAI, Anthropic (with `anthropic-dangerous-direct-browser-access: true`), Groq, OpenRouter, and any Custom OpenAI-compatible endpoint.
- **Adding a new provider:** Add a default entry in `DEFAULT_PROVIDERS` (`lib/store/aiSettingsStore.ts`) and add a branch in `callAIProvider` (`lib/ai/providers.ts`).
- **Storage separation:** Resume data (`hirecraft:v1`) and AI keys (`hirecraft:ai:v1`) are stored in separate `localStorage` keys.
- **No tracking:** Zero analytics, telemetry, or third-party tracking scripts.

---

## Deploying to Vercel

No environment variables are required.

1. Push the repository to GitHub (or GitLab/Bitbucket).
2. Import the project in [Vercel](https://vercel.com/new).
3. Keep the default **Next.js** framework preset (`npm run build`).
4. Deploy — works on the Vercel Hobby plan.
