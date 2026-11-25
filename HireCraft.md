# HireCraft: Claude Code Build Prompt

Paste everything below the line into Claude Code in an empty project folder.

---

You are building **HireCraft**, a completely free, ATS-friendly resume builder with optional AI helpers, aimed at students and freshers in India. Read this whole brief first. Then propose a short plan and build it in phases, running the app and fixing errors at the end of each phase.

## 1. Product summary

- **Name:** HireCraft
- **Audience:** students and freshers in India applying for internships and first jobs. Professionals can use it too, but defaults and sample content are fresher-oriented (projects, internships, hackathons, certifications, CGPA).
- **Promise:** build a clean, ATS-friendly resume for free. No login, no paywall, no ads, no watermark.
- **Real product, not a demo.** Polish, error states and empty states matter.
- **Language:** English only.

### Hard constraints (do not violate)

1. **Zero cost to run.** Deploys on Vercel Hobby. No database, no auth, no paid service, no backend that holds secrets.
2. **No login.** All resume data lives in the user's browser `localStorage`.
3. **AI is optional, never required.** The full builder (wizard, templates, live preview, ATS score, PDF and DOCX export) works with no API key.
4. **Bring-your-own-key AI.** Users add their own key in Settings. Keys are stored only in the user's `localStorage` and AI calls go **directly from the browser to the provider**. Never send keys or resume content to our own server. Do not create Next.js API routes that proxy AI calls.
5. **Light mode only.** Desktop-first layout, fully responsive down to mobile (360px).
6. **A4 only.** One page is the target, but multi-page output must work correctly when content needs it.

## 2. Tech stack

- **Next.js (latest stable)**, App Router, TypeScript (strict). Scaffold with `npx create-next-app@latest` and check the current Next.js docs rather than relying on memory for APIs. Do not pin an old version.
- **Tailwind CSS** for styling. shadcn/ui components are welcome for accessible primitives.
- **State:** Zustand with the `persist` middleware (localStorage), with a versioned schema and a migration function so future changes do not break saved data.
- **Forms:** react-hook-form + zod.
- **Drag and drop (section and item reordering):** dnd-kit, with keyboard support.
- **PDF export:** must produce **real, selectable text** (never rasterized images of text). Preferred: `@react-pdf/renderer`, client-side. Fonts must be embedded standard-friendly fonts (for example Inter, Roboto, Lato, Open Sans, Source Sans, or Times-like serif). Do not use `html2canvas`-style image PDFs.
- **DOCX export:** the `docx` npm package, client-side.
- **Icons:** lucide-react.
- Everything client-side. The only server work is serving static and SSR pages for the landing page.

Architecture requirement: keep **one source of truth for each template's design** (design tokens plus layout config) so the live HTML preview and the PDF output stay visually consistent. Add a simple parity check or checklist in the README. If you must maintain separate HTML-preview and react-pdf components per template, share the same tokens and section-rendering logic wherever possible.

## 3. Screens and routes

1. **Landing page (`/`)**: hero explaining "Free, ATS-friendly resume builder for students", feature highlights (ATS-friendly templates, optional AI, no signup, PDF and DOCX), template previews, a "How it works" section (3 steps), FAQ (is it really free, where is my data stored, how does AI work, what is ATS), a footer with a privacy note, and a primary CTA "Build my resume" that goes to the dashboard. SEO metadata and Open Graph tags included.
2. **Dashboard (`/dashboard`)**:
   - Grid or list of saved resumes, each showing: name, template, last edited date, **ATS score %**, **completion %**, and quick actions (open/edit, duplicate, rename, delete with confirm).
   - "Create new resume" (new resumes open with **sample data** pre-filled so templates look good immediately; the user can clear it with one "Clear sample data" action).
   - Quick AI/ATS tips card (rule-based tips work without a key).
   - Empty state for first-time users.
   - **Settings entry point** (opens Settings, see below).
3. **Builder (`/builder/[id]`)**: step-by-step wizard with live preview (see section 4).
4. **Settings (modal or `/dashboard/settings`)**: AI provider configuration (see section 6) and a privacy note: "Your resumes and API keys never leave your browser. AI requests go directly from your browser to the provider you choose."

Navigation: a simple top bar with the HireCraft logo, Dashboard link and Settings. Handle 404s and a missing/invalid resume id gracefully.

## 4. Builder: wizard plus live preview

**Layout (desktop):** left panel = wizard form (about 45%), right panel = live A4 preview (about 55%), scrollable and zoomable (fit width, zoom in/out). **Mobile:** form and preview become two tabs ("Edit" / "Preview") with a sticky bottom action bar.

**Wizard behaviour:**
- **Free jumping**: a step list (vertical on desktop, horizontal scroller on mobile) lets the user jump to any step at any time, with a progress indicator and a checkmark/dot for steps with content. Also Back/Next buttons.
- Autosave to localStorage on every change (debounced). Show a subtle "Saved" indicator.
- Live preview updates as the user types.

**Default sections (typical set):**
1. Personal info: full name, headline/target role, email, phone, city/state/country, LinkedIn, GitHub, portfolio/website, other links. **No photo, no date of birth, no marital status, no father's name** (ATS and modern-resume best practice; add a short tooltip explaining why).
2. Professional summary / career objective (with AI helper).
3. Education: institution, degree, field, start and end date, **CGPA or percentage** (with a toggle for which), location, optional coursework and honors.
4. Experience / internships: role, company, location, dates (with "Present"), bullet points (with AI rewrite helper per bullet).
5. Projects: name, tech stack, link, dates, bullets (with AI helper).
6. Skills: grouped (for example Languages, Frameworks, Tools, Soft skills), editable groups, with tag-style entry.
7. Certifications.
8. Achievements / hackathons.
9. Languages.
10. Extracurriculars / positions of responsibility.

**Customization (user can):**
- Add **custom sections** (title plus free-form entries or bullet list), rename sections, hide/show sections, delete custom sections.
- **Reorder sections** (drag and drop plus keyboard-accessible up/down buttons) and reorder entries within a section.
- **Appearance panel:** template choice, accent color (preset swatches plus custom picker), font family (a curated list of ATS-safe fonts), font size, line spacing, section spacing, and margins (within safe limits).
- Date format option (for example "Jan 2026" vs "01/2026").

**One-page indicator:** show whether content fits on one A4 page and the current page count. If it overflows, show a friendly hint (for example "Slightly over one page: try reducing spacing or trimming bullets"). Multi-page must render and export correctly, with sensible page breaks (never split a heading from its first line; avoid splitting a single bullet across pages).

## 5. Templates (6)

Each template shows a badge in the picker and in the dashboard: **"ATS-Friendly"** or **"Designer"**.

ATS-Friendly (single column, standard section headings, no tables, no icon fonts, no text in images, logical reading order):
1. **Classic**: traditional serif-leaning layout, ruled section headings.
2. **Minimal**: lots of whitespace, plain type.
3. **Modern**: single column, tasteful accent color on headings.

Designer (more visual; ATS-safe is not guaranteed; show a small tooltip: "Great for humans, but some ATS may parse multi-column layouts poorly"):
4. **Sidebar**: two-column with a colored sidebar for contact and skills.
5. **Bold Header**: large colored header band with name and role.
6. **Creative Clean**: clean layout with accent shapes and a distinctive heading style.

Rules:
- All six must be generated from the same resume data model and must respect the user's accent color, font, size and spacing settings (where sensible).
- **PDF export for all six**, with selectable text.
- **DOCX export only for the three ATS-Friendly templates.** For Designer templates, show the DOCX button disabled with the tooltip "DOCX is available for ATS-Friendly templates only."
- Switching templates must never lose data.
- Provide a template picker with thumbnail previews rendered from sample data.

## 6. AI features (optional, bring-your-own-key)

### Settings
- Providers supported: **Google Gemini, OpenAI, Anthropic, Groq, OpenRouter, and a Custom OpenAI-compatible endpoint** (user supplies base URL, API key, model name).
- For each provider: API key field (password-type with show/hide), model field with a sensible editable default (do not hard-code a model as the only choice, because model names change; let the user type any model id), and a "Test connection" button with clear success/error messages.
- User picks one **active provider**. Keys are saved only in `localStorage`, with a "Remove key" button for each provider and a "Clear all HireCraft data" button.
- Clear privacy note next to the key fields.
- Implementation notes: call provider REST APIs directly with `fetch` from the browser through a single `AIProvider` abstraction (one adapter per provider plus the OpenAI-compatible adapter). Handle provider-specific requirements (for example Anthropic's browser-access header `anthropic-dangerous-direct-browser-access: true`). Handle CORS failures with a helpful message (especially for custom endpoints that don't allow browser requests). Handle timeouts, rate limits (429) and invalid keys with friendly errors. Support cancel for in-flight requests.

### AI helpers (all optional)
1. **Rewrite / improve:** a small "AI" button next to summary and bullet fields. The user can give an optional instruction (for example "make it shorter", "more impact") and the result appears as a **suggestion with Accept / Reject / Regenerate**. Never overwrite the user's text silently.
2. **Generate professional summary** from the user's resume data (and optional target role).
3. **Tailor to job description:** the user pastes a JD, and AI suggests edits to the summary, bullets and skills to match it. Show suggestions as a reviewable list (accept per item).
4. **Grammar and tone check:** returns specific issues and fixes, shown inline or in a panel.

### Without a key
The AI buttons stay visible. Clicking one opens a friendly prompt: "Add your API key in Settings to use AI" with a button to Settings. Nothing else in the app is blocked.

### Prompting rules for all AI calls
- **Never invent facts**: do not add employers, degrees, tools, metrics or achievements the user did not provide. If a quantified metric would help, suggest a placeholder like "[X]%" or ask the user, instead of fabricating numbers.
- Write in ATS-friendly, concise, action-verb-led style (past tense for past roles), suited to freshers.
- Return structured JSON where the UI needs structure, and validate it with zod. Handle malformed output gracefully.

## 7. ATS score (hybrid, percentage-based)

### Always available (rule-based, no AI), shown as a **percentage (0-100%)** with a breakdown
Keep the scoring weights in one config file so they are easy to tune. Suggested starting categories (adjust sensibly):
- Contact info complete and parseable (name, email, phone, location, LinkedIn/GitHub)
- Standard section headings present (Education, Experience/Projects, Skills, etc.)
- Summary present and a reasonable length
- Bullet quality: starts with action verbs, avoids first-person pronouns, reasonable length, **quantified results present**
- Skills section present and populated
- Resume length and density (one page target, not overstuffed or sparse)
- Formatting safety: whether the selected template is ATS-Friendly (Designer templates lose points with an explanation)
- Consistency: dates formatted consistently, no empty sections, no placeholder text left in
- **Keyword match against a pasted job description** (optional input): if a JD is pasted, this category carries significant weight; if not, redistribute its weight and say so

The score panel shows: overall %, per-category bars, and a prioritized "Fix these first" list with clickable items that jump to the relevant wizard step.

### Keyword suggestions: **work without AI**
- Extract keywords from the pasted JD locally (tokenize, remove stopwords, match against a bundled dictionary of common tech, tools, and soft-skill terms for freshers, plus frequent noun phrases).
- Show: matched keywords, **missing keywords**, and where in the resume they could fit (for example Skills or a project bullet). Do not auto-insert keywords.

### Optional "Deep AI analysis" button (hybrid part)
When a key is configured, add a "Deep AI analysis" button that gives qualitative feedback and suggestions on top of the rule-based score. It must not replace or change the rule-based percentage. Without a key, show the standard "Add your API key" prompt.

Store the latest score on each resume so the dashboard can display it.

## 8. Export

- **PDF (all templates):** A4, selectable text, proper fonts embedded, correct multi-page handling, clean file name like `Firstname-Lastname-Resume.pdf`. Clicking the button downloads directly (no print dialog).
- **DOCX (ATS-Friendly templates only):** A4, real Word headings and bullet lists, no tables for layout, a faithful approximation of the chosen template's fonts and accent color.
- Both are generated entirely in the browser. Show a loading state and a clear error message if generation fails.
- Export buttons are available in the builder header and on dashboard cards.
- Test: open the exported PDF, confirm the text is selectable and copyable, and confirm the reading order is logical.

## 9. Data model and storage

- Define a TypeScript `Resume` type (id, name, template id, appearance settings, ordered sections including custom ones, section content, JD text, last ATS result, createdAt, updatedAt).
- Zustand store with `persist`, a storage key like `hirecraft:v1`, and a `version` plus `migrate` function.
- AI settings are stored under a separate key so that clearing resumes doesn't wipe keys and vice versa.
- Guard against localStorage being unavailable or full (private mode, quota): show a clear banner rather than crashing.
- There is **no import/export backup (JSON) feature** in v1. Do not build one. (Importing an existing PDF/DOCX resume is also out of scope for v1.)

## 10. UI/UX direction

- Light mode only. Clean, friendly, modern, trustworthy. Think "student-friendly" rather than corporate. Use the `frontend-design` skill if it is available to avoid a generic, templated look.
- Pick one consistent design system: a primary accent color, neutral grays, consistent radii, spacing and typography scale. Define tokens in Tailwind config or CSS variables.
- Desktop-first, responsive down to 360px. On mobile, the wizard and preview become tabs, with large tap targets and a sticky bottom bar.
- Accessibility: semantic HTML, labels for every input, visible focus states, keyboard-operable drag-and-drop alternatives, sufficient contrast, `aria-live` for save/AI status.
- Helpful microcopy: inline tips for each field (for example "Start with a strong verb and add a number if you can"), good empty states, skeleton and loading states, confirmation for destructive actions, and toasts for success/error.
- Performance: lazy-load heavy libraries (PDF and DOCX generators) only when exporting; keep the landing page fast (Lighthouse performance 90+).

## 11. Sample data

Create realistic, fresher-oriented sample content (an Indian B.Tech/BCA/BBA-style student with 2 projects, 1 internship, skills, certifications and a hackathon). It should fit nicely on one A4 page in every template.

## 12. Deliverables and process

1. **Plan first:** summarize your understanding, the folder structure, and the phases. Then start building without waiting for approval, unless something in this brief is contradictory or impossible.
2. Suggested phases:
   - Phase 1: project setup, design tokens, data model, store, routing, landing page.
   - Phase 2: dashboard, multi-resume management, settings shell.
   - Phase 3: wizard forms for all sections, section reorder and custom sections, live preview with the first ATS-Friendly template.
   - Phase 4: remaining templates, template picker, appearance customization, one-page indicator.
   - Phase 5: PDF export (all templates), DOCX export (ATS-Friendly templates).
   - Phase 6: rule-based ATS score and local keyword suggestions.
   - Phase 7: AI provider layer, settings, AI helpers, Deep AI analysis.
   - Phase 8: polish, responsive pass, accessibility pass, error states, README, Vercel deployment notes.
3. At the end of each phase: run `npm run build` and lint, fix issues, and give me a 2-3 line summary of what works and how to try it.
4. Write a **README** covering: what HireCraft is, local setup, project structure, how templates are defined and how to add a new one, how ATS scoring weights are configured, how AI providers are added, privacy model, and deploy steps for Vercel (no environment variables should be required).
5. Keep the code clean, typed, and modular (features in separate folders, no giant files). Add a few unit tests for the ATS scoring logic and the keyword extraction.
6. Do not add analytics, tracking, or third-party scripts.

If any requirement is ambiguous, choose the simplest option consistent with the hard constraints in section 1, note your decision in the README, and keep going.
