# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**HireCraft** — A completely free, ATS-friendly resume builder for students and freshers in India. Built with Next.js 16 (App Router), TypeScript, Tailwind CSS, Zustand, and shadcn/ui.

**Hard Constraints:**
- Zero cost to run (deploys on Vercel Hobby)
- No login/auth — all data in browser `localStorage`
- AI is optional, bring-your-own-key (keys stored in localStorage, API calls from browser to provider)
- Light mode only, desktop-first responsive down to 360px
- A4 output only, selectable-text PDF (no html2canvas)

## Commands

```bash
# Development
npm run dev          # Start dev server (Turbopack)

# Build & Lint
npm run build        # Production build (includes TypeScript check)
npm run lint         # ESLint (uses next config)

# Testing
# No test framework configured yet
```

## Architecture

### Tech Stack
- **Next.js 16** (App Router, TypeScript strict)
- **Tailwind CSS v4** + **shadcn/ui** (Radix UI primitives)
- **Zustand** with `persist` middleware for localStorage state
- **react-hook-form + zod** for forms
- **dnd-kit** for drag-and-drop reordering
- **@react-pdf/renderer** for PDF export (selectable text)
- **docx** npm package for DOCX export
- **lucide-react** for icons
- **date-fns** for date formatting

### Folder Structure
```
app/
├── layout.tsx                 # Root layout with TooltipProvider
├── page.tsx                   # Landing page (/)
├── globals.css                # Tailwind + CSS variables
└── (dashboard)/
    ├── layout.tsx             # Dashboard layout with top nav
    ├── dashboard/
    │   └── page.tsx           # Dashboard (/dashboard)
    ├── settings/
    │   └── page.tsx           # AI settings page
    └── builder/
        └── [id]/
            └── page.tsx       # Builder wizard

components/
├── ui/                        # shadcn/ui components (18 installed)
├── builder/                   # Builder feature components
│   ├── BuilderSidebar.tsx
│   ├── BuilderPreview.tsx
│   ├── BuilderWizard.tsx
│   ├── AppearancePanel.tsx
│   └── SectionEditor.tsx
└── (to be organized by feature)

lib/
├── store/
│   ├── types.ts               # Core types: Resume, Section[], Template, AI, Appearance
│   ├── resumeStore.ts         # Zustand store (hirecraft:v1) with migration
│   └── aiSettingsStore.ts     # Zustand store (hirecraft:ai:v1) for API keys
├── templates/
│   ├── definitions.ts         # 6 template configs (single source of truth)
│   └── tokens.ts              # Design tokens (colors, spacing, fonts, A4 dims)
├── export/
│   ├── pdf.ts                 # PDF generation & download (entry point)
│   ├── docx.ts                # DOCX generation & download (entry point)
│   └── pdf-templates/         # 6 template-specific PDF components
│       ├── base.ts            # Shared styles, type guards, utilities
│       ├── ClassicPdfTemplate.tsx
│       ├── MinimalPdfTemplate.tsx
│       ├── ModernPdfTemplate.tsx
│       ├── SidebarPdfTemplate.tsx
│       ├── BoldHeaderPdfTemplate.tsx
│       └── CreativeCleanPdfTemplate.tsx
├── utils/
│   ├── storage.ts             # localStorage quota guards
│   ├── cn.ts                  # clsx + tailwind-merge helper
│   └── dates.ts               # Date formatting (MMM YYYY, etc.)
└── constants/
    └── sampleData.ts          # Indian fresher sample resume

hooks/
└── (to be created)
```

### Data Model (Key Types)

**Resume** — Single source of truth for a resume:
```typescript
interface Resume {
  id: string;
  name: string;
  templateId: TemplateId;
  appearance: AppearanceSettings;
  sections: Section[];        // Ordered, includes custom sections
  jobDescription?: string;    // For ATS keyword matching
  atsScore?: number;
  atsBreakdown?: Record<string, number>;
  createdAt: string;
  updatedAt: string;
}
```

**Section** — Discriminated union of 11 types:
- `personal` — name, headline, email, phone, location, links (no photo/DOB)
- `summary` — professional summary content
- `education` — entries with institution, degree, CGPA/%, dates
- `experience` — entries with role, company, bullets
- `projects` — entries with name, tech stack, link, bullets
- `skills` — grouped tags (Languages, Frameworks, Tools, Soft Skills)
- `certifications` — entries with name, issuer, date, link
- `achievements` — entries with title, description, date
- `languages` — entries with language, proficiency
- `extracurriculars` — entries with role, org, dates, description
- `custom` — user-defined title + free-form entries

**Templates** (6 total):
- ATS-Friendly (single column): `classic`, `minimal`, `modern`
- Designer (multi-column): `sidebar`, `bold-header`, `creative-clean`

### State Management

Two separate Zustand stores with persist middleware:

1. **`useResumeStore`** (`lib/store/resumeStore.ts`) — key: `hirecraft:v1`
   - `resumes: Resume[]`, `activeResumeId`, CRUD actions
   - Versioned schema with `migrate` function for future changes
   - Section factories, reordering, appearance updates

2. **`useAIStore`** (`lib/store/aiSettingsStore.ts`) — key: `hirecraft:ai:v1`
   - 6 providers: Gemini, OpenAI, Anthropic, Groq, OpenRouter, Custom
   - Per-provider: API key, model, baseUrl (custom), active flag
   - `activeProviderId`, test connection, clear all data

### Template System

Single source of truth in `lib/templates/definitions.ts`:
- `TEMPLATE_DEFINITIONS` — config for all 6 templates
- `TEMPLATE_LAYOUTS` — layout metadata used by both HTML preview and PDF
- `getEffectiveAppearance()` — merges user settings with template defaults
- DOCX export only for ATS-Friendly templates

### LocalStorage

- **`hirecraft:v1`** — resumes (array of Resume objects)
- **`hirecraft:ai:v1`** — AI provider settings (keys never leave browser)
- Quota guards in `lib/utils/storage.ts` — warns at 80% capacity

## Current Phase Status

**Phase 1 Complete** ✅
- Project scaffolding, dependencies, shadcn/ui
- Types, stores, sample data, template definitions
- Landing page, dashboard layout, dashboard page
- Build + lint passing

**Phase 2 Complete** ✅
- Settings page (`/dashboard/settings`) with AI provider configuration
- 6 providers: Gemini, OpenAI, Anthropic, Groq, OpenRouter, Custom OpenAI-compatible
- Per-provider: API key (password + show/hide), model input, test connection
- Active provider selector, remove key, clear all data
- Added Alert component, Settings link in dashboard header
- Build + lint passing

**Phase 3 Complete** ✅
- Builder wizard with step-by-step section editing
- Live preview with template switching
- Classic template (ATS-friendly single column)
- Drag-and-drop section reordering (dnd-kit)
- SectionEditor for all 11 section types

**Phase 4 Complete** ✅
- All 6 templates: classic, minimal, modern, sidebar, bold-header, creative-clean
- Appearance panel with font, spacing, margins, accent color, date format, heading style
- Template-aware layout system (single vs multi-column)

**Phase 5 Complete** ✅
- PDF export for all 6 templates using @react-pdf/renderer
- DOCX export for ATS-friendly templates (classic, minimal, modern) using docx package
- Export buttons integrated in builder header
- Selectable text PDF output (no html2canvas)
- Template-specific PDF components in `lib/export/pdf-templates/`

**Next Phases:**
- Phase 6: Rule-based ATS scoring + keyword extraction
- Phase 7: AI provider layer + 4 helpers + Deep Analysis
- Phase 8: Polish, accessibility, README, deploy

## Key Patterns

### Adding a New Template
1. Add config to `TEMPLATE_DEFINITIONS` in `lib/templates/definitions.ts`
2. Add layout to `TEMPLATE_LAYOUTS` with column structure, heading styles
3. Update `ATS_FRIENDLY_TEMPLATES` or `DESIGNER_TEMPLATES` array
4. Create preview thumbnail (later)
5. Create PDF component in `lib/export/pdf.ts` (later)
6. Create DOCX component if ATS-friendly (later)

### Working with Discriminated Unions (Section)
TypeScript requires explicit type guards:
```typescript
// Check section type before accessing properties
if (section.type === "skills") {
  section.groups // ✅ works
}
if ("entries" in section && Array.isArray(section.entries)) {
  section.entries // ✅ works for all except skills
}
```

### PDF/DOCX Export Patterns
**PDF Export** (`lib/export/pdf.ts`):
- Uses `@react-pdf/renderer`'s `pdf()` function for programmatic blob generation
- Dynamic template loading via `React.createElement` (not variable JSX components)
- Template components in `lib/export/pdf-templates/` receive `{ resume, appearance }` props
- `generatePdfBlob(resume)` → `Promise<Blob>`, `downloadPdf(resume, fileName?)`

**DOCX Export** (`lib/export/docx.ts`):
- Only for ATS-friendly templates (check via `isDocxSupported(templateId)`)
- Uses `docx` package with `Document`, `Packer`, `Paragraph`, `TextRun`
- Type-safe entry property access using `in` operator checks
- `generateDocx(resume)` → `Promise<Blob>`, `downloadDocx(resume, fileName?)`

**@react-pdf/renderer Style System**:
- Use `StyleSheet.create()` for all styles
- Flexbox-only layout (no CSS Grid)
- Cast literal values with `as const` for `flexDirection`, `alignItems`, `textTransform`, `textDecoration`
- Use `pt` units for font sizes in styles (e.g., `${fontSize}pt`)

### Navigation in Client Components
Use `useRouter` from `next/navigation` instead of `window.location.href`:
```typescript
const router = useRouter();
router.push(`/builder/${resumeId}`);
```

### localStorage Safety
Always use `safeSetItem` / `safeGetItem` from `lib/utils/storage.ts`:
```typescript
const result = safeSetItem(key, value);
if (!result.success) { /* show quota banner */ }
```

## Important Files to Know

| File | Purpose |
|------|---------|
| `lib/store/types.ts` | All core TypeScript interfaces |
| `lib/store/resumeStore.ts` | Resume CRUD, sections, appearance |
| `lib/store/aiSettingsStore.ts` | AI provider keys, active provider |
| `lib/templates/definitions.ts` | Template configs (single source of truth) |
| `lib/templates/tokens.ts` | Design tokens, A4 dimensions |
| `lib/export/pdf.ts` | PDF generation entry point, download helpers |
| `lib/export/docx.ts` | DOCX generation entry point, download helpers |
| `lib/export/pdf-templates/base.ts` | Shared PDF styles, type guards, utilities |
| `lib/export/pdf-templates/*.tsx` | 6 template-specific PDF components |
| `lib/constants/sampleData.ts` | Fresher sample data factory |
| `app/(dashboard)/layout.tsx` | Dashboard top nav, mobile menu |
| `app/(dashboard)/dashboard/page.tsx` | Resume grid, empty state, actions |
| `app/(dashboard)/builder/[id]/page.tsx` | Builder wizard with export buttons |
| `app/page.tsx` | Landing page with all marketing content |

## Vercel Deployment

No environment variables required. Deploy directly:
1. Push to GitHub
2. Import in Vercel
3. Framework preset: Next.js
4. Deploy — works on Hobby plan

## Notes for Future Development

- **No API routes** — all AI calls from browser directly to provider
- **Client-side only** — PDF/DOCX generators loaded lazily on export
- **Font embedding** — use ATS-safe fonts from `ATS_SAFE_FONTS` constant
- **Accessibility** — semantic HTML, labels, focus states, keyboard drag-drop
- **Performance** — lazy-load heavy libs, landing page Lighthouse 90+