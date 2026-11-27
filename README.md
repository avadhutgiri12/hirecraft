<div align="center">

# HireCraft

### Free, privacy-first, ATS-friendly resume builder for students and freshers in India

No sign-up. No paywall. No ads. No watermark. Your resume never leaves your browser.

[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Deploys on Vercel](https://img.shields.io/badge/Deploys_on-Vercel_Hobby-000000?logo=vercel&logoColor=white)](https://vercel.com/)

</div>

## Why HireCraft?

Most "free" resume builders hide the PDF download behind a paywall or a watermark, and many export image-based PDFs that ATS software can't read. HireCraft fixes that:

- **Actually free.** Build, score and export with no account and no payment.
- **ATS-friendly by default.** Selectable-text PDFs and editable `.docx` files, plus a built-in ATS score against any job description.
- **Private.** No backend, no database, no analytics. Resumes live in your browser's `localStorage`.
- **AI only if you want it.** Bring your own API key (Gemini, OpenAI, Anthropic, Groq, OpenRouter or any OpenAI-compatible endpoint). Requests go straight from your browser to the provider.
- **Made for Indian freshers.** CGPA or percentage, projects, internships, hackathons and certifications, with a sample fresher resume to start from.

---

## Tools & Tech Stack Used

| Layer | Tools & Libraries |
| :--- | :--- |
| **Framework & Language** | Next.js 16 (App Router), React 19, TypeScript (strict) |
| **Styling & UI** | Tailwind CSS v4, shadcn/ui, Base UI (`@base-ui/react`), Lucide Icons |
| **State & Validation** | Zustand (persisted to `localStorage` with schema migrations), `react-hook-form`, Zod |
| **Drag & Drop** | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` |
| **PDF & DOCX Export** | `@react-pdf/renderer` (selectable-text PDFs), `docx`, `file-saver` |
| **Dates & Testing** | `date-fns`, custom `lib/utils/dates.ts`, Node.js built-in test runner (`node --test`) |
| **Optional BYOK AI** | Direct browser `fetch` adapters for Google Gemini, OpenAI, Anthropic, Groq, OpenRouter, and Custom OpenAI-compatible endpoints |

---

## About & How HireCraft Works

HireCraft is designed around a **zero-server, browser-first** architecture:

1. **Create a Resume (Sample or Blank):** Open the Dashboard (`/dashboard`) to start with a pre-filled Indian fresher resume (projects, internships, CGPA/percentage, certifications, hackathons) or start from a blank slate. You can create, duplicate, rename, preview, and manage multiple resumes.
2. **Edit & Customize Live:** Use the 3-column Builder (`/builder/[id]`) to edit sections, drag-and-drop or keyboard-reorder sections, toggle visibility, add custom sections, and customize templates, accent colors, fonts, margins, spacing, and date formats with an instant A4 live preview and page-break indicator.
3. **Score & Tailor for ATS:** Paste a target job description to get an instant rule-based ATS score (`0–100%`), local keyword match/missing analysis with placement hints, and clickable **"Fix These First"** shortcuts — all without an API key.
4. **Optional AI Assistance (BYOK):** If you add your own API key in Settings (`/settings`), your browser sends requests **directly** to your chosen AI provider (no HireCraft proxy or server). AI suggestions always appear as reviewable previews (Accept / Reject / Regenerate) and never overwrite your text silently.
5. **Export Anywhere:** Download **selectable-text A4 PDFs** for all 6 templates or **editable `.docx` files** for the 3 ATS-friendly templates directly from your browser.

---

## Key Features

- **6 Resume Templates:**
  - **ATS-Friendly (Single Column — PDF & DOCX):** `Classic`, `Minimal`, `Modern`
  - **Designer (Visual / Multi-Column — PDF only):** `Sidebar`, `Bold Header`, `Creative Clean`
- **11 Section Types:** Personal Info (with guidance on omitting photo/DOB/marital status), Professional Summary, Education (CGPA or Percentage toggle), Experience, Projects (with tech stack), Skills (grouped tags), Certifications, Achievements & Hackathons, Languages, Extracurriculars, plus unlimited **Custom Sections** and inline section renaming.
- **Hybrid ATS Scoring:**
  - **Rule-based (always free, offline):** Checks contact completeness, section structure, action verbs, first-person pronouns, quantified metrics, bullet length, Designer template penalty, and local job-description keyword matching (with automatic weight redistribution when no JD is pasted).
  - **Optional Deep AI Review:** Qualitative recruiter feedback and grammar/tone checks when an API key is configured.
- **Optional AI Helpers:** Bullet point rewriter, professional summary generator, JD tailoring with per-item review, grammar/tone checker, and Deep AI analysis — with strict anti-hallucination prompts (`[X]%` placeholders instead of invented metrics).
- **Privacy & Storage Safety:** Resumes (`hirecraft:v1`) and API keys (`hirecraft:ai:v1`) are stored in separate `localStorage` keys, with quota/private-mode warnings and zero analytics or tracking scripts.

---

## For Developers: Local Setup & Project Structure

### Prerequisites

- Node.js 20+ (Node 22+ recommended for the built-in test runner)
- npm

### Setup & Scripts

```bash
git clone https://github.com/avadhutgiri12/hirecraft.git
cd hirecraft
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run dev                        # Start Next.js dev server (Turbopack)
npm run build                      # Production build
npm run lint                       # Run ESLint
npm test                           # Run ATS scoring & keyword unit tests
npx tsc --noEmit --incremental false  # Run strict TypeScript check
```

### Folder Structure

```text
app/
├── page.tsx                         # Landing page (hero, how it works, 6 template previews, export demo, FAQ)
├── not-found.tsx                    # Custom 404 page
├── layout.tsx                       # Root layout with TooltipProvider & Toaster
└── (dashboard)/
    ├── layout.tsx                   # Shared nav, localStorage quota warning banner, footer
    ├── dashboard/page.tsx           # Resume list, expandable preview, export, rename/duplicate/delete
    ├── settings/page.tsx            # BYOK AI provider configuration & local data controls
    └── builder/[id]/page.tsx        # 3-column builder (sidebar, wizard/design/ATS, live A4 preview)
components/
├── builder/                         # BuilderSidebar, BuilderWizard, SectionEditor, BuilderPreview, AppearancePanel, ATSPanel
├── templates/                       # 6 HTML preview templates + AccentColor
└── ui/                              # shadcn/ui + Base UI primitives
lib/
├── ai/                              # Browser-direct AIProvider fetch adapters + Zod-validated helpers
├── ats/                             # Rule-based ATS scorer (ATS_CONFIG), keyword extractor, unit tests
├── constants/                       # Curated ATS-safe fonts + Indian fresher sample resume data
├── export/                          # Selectable-text PDF (@react-pdf/renderer) + DOCX (docx) exporters
├── store/                           # Zustand persisted stores (resumeStore, aiSettingsStore) + types
├── templates/                       # Template definitions, layout configs, design tokens, render helpers
└── utils/                           # cn, timezone-safe date formatting, localStorage quota helpers
```

---

## How to Contribute

Contributions are welcome! Before opening a pull request:

1. **Fork & Branch:** Create a focused branch from `main` (e.g., `feat/new-template` or `fix/ats-rule`).
2. **Respect Core Constraints:**
   - **Zero backend / zero paid services:** Keep everything deployable on Vercel Hobby with no required environment variables.
   - **No AI proxy routes:** Never send user resumes or API keys to a server route — AI calls must go directly from browser `fetch` to the provider.
   - **No image-based PDFs:** PDF output must remain real, selectable text via `@react-pdf/renderer`.
   - **No `any` & strict types:** Follow TypeScript strict mode and Base UI trigger composition (`render={<Button ... />}` to avoid nested `<button>` tags).
3. **Verify Before Opening a PR:**

   ```bash
   npx tsc --noEmit --incremental false
   npm run lint
   npm test
   npm run build
   ```

---

## Developer Guides

### 1. Adding a New Resume Template

HireCraft keeps template metadata and layout rules in a single source of truth so HTML previews and PDF exports stay aligned.

1. **Register the Template ID:** Add your template ID to `TemplateId` in `lib/store/types.ts`.
2. **Define Config & Layout:** In `lib/templates/definitions.ts`:
   - Add a thumbnail SVG + metadata entry to `TEMPLATE_DEFINITIONS`.
   - Add layout rules (`columns`, `headerStyle`, `headingStyle`, `headingDecoration`, `accentElements`) to `TEMPLATE_LAYOUTS`.
   - Add the ID to either `ATS_FRIENDLY_TEMPLATES` (single-column, enables DOCX export) or `DESIGNER_TEMPLATES` (multi-column/visual, PDF-only).
3. **Create the HTML Preview Component:** Add `components/templates/<YourTemplate>Template.tsx`. Reuse helpers from `lib/templates/renderHelpers.ts` (`getAccentPalette`, `getEntryDateText`, `getEntryPrimaryTitle`, `getEntrySubtitle`, `getEducationGradeText`, `getContactItems`, type guards) so custom colors, date formats, and custom sections work automatically.
4. **Register the HTML Component:** Add it to `templateComponents` / `templateComponentMap` in:
   - `components/builder/BuilderPreview.tsx`
   - `app/(dashboard)/dashboard/page.tsx`
   - `app/page.tsx`
5. **Create the Matching PDF Component:** Add `lib/export/pdf-templates/<YourTemplate>PdfTemplate.tsx` using `createBaseStyles` and `resolvePdfFontFamily` from `lib/export/pdf-templates/base.ts`, then register it in `lib/export/pdf.ts`.

#### HTML ↔ PDF Parity Checklist

- Read appearance through `getEffectiveAppearance(resume.appearance, resume.templateId)`.
- Filter `section.visible` and sort sections by `section.order`.
- Use `getAccentPalette(accentColor)` instead of hardcoded color tables so custom hex colors work in both HTML and PDF.
- Use `getEntryDateText(entry, dateFormat)` instead of `new Date(dateStr)` to prevent timezone shifts on `YYYY-MM` dates.
- Use `minPresenceAhead` on PDF headings and `wrap={false}` on PDF entries to prevent orphaned headings or split entries.

### 2. Adding a New Builder Feature or Resume Section

- **New Section Type:**
  1. Extend `SectionType`, add the new interface, and include it in the `Section` union in `lib/store/types.ts`.
  2. Add a default factory in `lib/store/resumeStore.ts` (and bump `STORAGE_VERSION` + update `migrate` so saved user resumes migrate cleanly).
  3. Add form fields in `components/builder/SectionEditor.tsx` and sidebar icon/completion logic in `components/builder/BuilderSidebar.tsx`.
  4. Update `lib/ats/keywords.ts` (`generateResumeText`), `lib/ats/scoring.ts`, HTML/PDF templates, and `lib/export/docx.ts` to render and score the new section.
- **Tuning ATS Scoring Rules:**
  - Adjust weights (`weightsWithJD`, `weightsWithoutJD`, `sectionWeights`) and thresholds inside `ATS_CONFIG` in `lib/ats/scoring.ts`.
  - Add or update unit tests in `lib/ats/ats.test.ts` and run `npm test`.
- **Adding a New AI Provider or Helper:**
  1. Add provider defaults to `DEFAULT_PROVIDERS` in `lib/store/aiSettingsStore.ts`.
  2. Implement its direct browser `fetch` handler in `lib/ai/providers.ts` (`callAIProvider`), handling `401/403`, `429`, timeouts, `AbortSignal`, and CORS errors.
  3. For new AI helpers in `lib/ai/helpers.ts`, define a Zod output schema, enforce the non-fabrication prompt rules, and parse with `callAIProviderJSON`.

---

## License

No license file has been added yet, so all rights are reserved by default. Open an issue if you'd like to reuse the code.

---

## Author

Built by **Avadhut Giri** ([@avadhutgiri12](https://github.com/avadhutgiri12)), who shares free tech and AI tools on Instagram at [@techie.addy](https://instagram.com/techie.addy).

If HireCraft helped you land an interview, give the repo a ⭐ and share it with a friend who's job hunting.

