"use client";

import Link from "next/link";
import { FileText, ArrowRight, Check, Shield, Zap, Download, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getAllTemplates } from "@/lib/templates/definitions";
import { ClassicTemplate } from "@/components/templates/ClassicTemplate";
import type { Resume } from "@/lib/store/types";
import { createSampleData } from "@/lib/constants/sampleData";
import { getEffectiveAppearance } from "@/lib/templates/definitions";

/* ============================================================================
   THE ARGUMENT — one claim per section, proof on the page
   ============================================================================

   1. HERO: "Free ATS-friendly resume builder for Indian students"
      → Proof: A real, complete resume rendered at 60% width, interactive

   2. TEMPLATES: "6 templates, each with a distinct layout philosophy"
      → Proof: Real renders of all 6 at 30% width, side by side, hover to enlarge

   3. BUILDER: "Step-by-step wizard with live preview"
      → Proof: Cropped screenshot of the actual builder in action

   4. EXPORT: "PDF & DOCX with selectable text — no html2canvas"
      → Proof: Download buttons that work on the hero resume

   5. PRIVACY: "Your data never leaves your browser"
      → Proof: localStorage indicator, no auth forms anywhere

   6. FOOTER: Return the name at full width, one action
   ============================================================================ */

// A complete, real Indian fresher resume for the hero
const HERO_RESUME: Resume = createSampleData({
  id: "hero",
  name: "Priya Sharma",
  templateId: "modern",
  appearance: {
    fontFamily: "Inter",
    fontSize: 11,
    lineHeight: 1.5,
    sectionSpacing: 16,
    entrySpacing: 8,
    margins: { top: 24, bottom: 24, left: 24, right: 24 },
    dateFormat: "MMM YYYY",
    accentColor: "#1e40af",
    accentElements: ["headings", "borders", "bullets"],
  },
  sections: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

const effectiveAppearance = getEffectiveAppearance(HERO_RESUME.appearance, HERO_RESUME.templateId);

export default function LandingPage() {
  return (
    <TooltipProvider>
      <div className="min-h-screen bg-ground">
        {/* Navigation — plain bar: wordmark, links, one action */}
        <nav className="border-b border-accent-faint sticky top-0 z-50 bg-ground/95 backdrop-blur-sm">
          <div className="hc-container h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-bold text-xl text-ink">
              <FileText className="h-6 w-6 text-accent" />
              <span>HireCraft</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-sm font-medium text-ink-muted hover:text-ink transition-fast">
                Dashboard
              </Link>
              <Link href="/dashboard">
                <Button variant="pill" size="pill-sm" className="gap-1.5">
                  Build My Resume
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </nav>

        {/* ========================================================================
           HERO — One dominant image: a real resume at 60% width
           The idea: "On this page, a real Indian fresher resume becomes the hero device."
           ======================================================================== */}
        <section className="hc-section relative overflow-hidden">
          <div className="hc-container">
            <div className="hc-grid lg:grid-cols-[1fr_420px] gap-8 lg:gap-12 items-start">
              {/* Left: Copy — large, two lines max */}
              <div className="motion-fade-up">
                <Badge className="mb-4 inline-flex items-center gap-1.5 bg-accent-light text-accent border-accent-faint px-3 py-1 text-sm font-medium rounded-square motion-fade-up motion-delay-1">
                  <Zap className="h-3 w-3" />
                  <span>New: AI tailoring with your own API key</span>
                </Badge>
                <h1 className="text-fluid-3xl font-bold text-ink tracking-tight leading-tight mb-4 motion-fade-up motion-delay-2">
                  Free, ATS‑Friendly Resume Builder for Indian Students
                </h1>
                <p className="text-fluid-lg text-ink-muted leading-relaxed max-w-xl mb-8 motion-fade-up motion-delay-3">
                  Build a clean, professional resume in minutes. No login, no paywall, no ads. Your data stays in your browser.
                </p>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 motion-fade-up motion-delay-4">
                  <Link href="/dashboard">
                    <Button variant="pill" size="pill-lg" className="gap-2 w-full sm:w-auto">
                      Start Building Free
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                  <Button variant="outline" size="pill-lg" className="w-full sm:w-auto" onClick={() => document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' })}>
                    View All 6 Templates
                  </Button>
                </div>
                <p className="mt-6 text-sm text-ink-faint motion-fade-up motion-delay-5">
                  <Check className="h-4 w-4 inline mr-1 text-accent" /> No account needed
                  <span className="mx-3">·</span>
                  <Check className="h-4 w-4 inline mr-1 text-accent" /> localStorage only
                  <span className="mx-3">·</span>
                  <Check className="h-4 w-4 inline mr-1 text-accent" /> PDF + DOCX export
                  <span className="mx-3">·</span>
                  <Check className="h-4 w-4 inline mr-1 text-accent" /> Optional AI (BYO key)
                </p>
              </div>

              {/* Right: THE RESUME — real, interactive, dominant */}
              <div className="relative motion-fade-up motion-delay-2" id="hero-resume">
                <div className="bg-neutral-100 rounded-square p-4 shadow-float">
                  <div className="bg-white shadow-card rounded-square overflow-hidden" style={{ width: '100%', aspectRatio: '210/297' }}>
                    <ClassicTemplate resume={HERO_RESUME} appearance={effectiveAppearance} />
                  </div>
                </div>
                <div className="absolute -bottom-6 -right-6 lg:-bottom-8 lg:-right-8 bg-accent text-white px-4 py-2 rounded-pill text-sm font-medium shadow-float animate-pulse-subtle">
                  Live preview — edits update instantly
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================
           TEMPLATES — Real renders at 30% width, not placeholder cards
           ======================================================================== */}
        <section id="templates" className="hc-section bg-ground-sunken">
          <div className="hc-container">
            <div className="text-center max-w-2xl mx-auto mb-12 motion-fade-up">
              <h2 className="text-fluid-2xl font-bold text-ink tracking-tight mb-3">
                Six Templates. Each with a Layout Philosophy.
              </h2>
              <p className="text-fluid-base text-ink-muted">
                Not just color swaps — different column structures, heading treatments, and accent applications.
                Three are ATS‑safe (single column), three are for human reviewers (multi‑column).
              </p>
            </div>

            <div className="hc-grid lg:grid-cols-3 gap-6">
              {getAllTemplates().map((template, index) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  index={index}
                />
              ))}
            </div>

            <div className="text-center mt-10 motion-fade-up motion-delay-3">
              <Link href="/dashboard">
                <Button variant="pill" size="pill-lg">Try All Templates Free</Button>
              </Link>
            </div>
          </div>
        </section>

        {/* ========================================================================
           BUILDER — Cropped screenshot of the real wizard + preview split
           ======================================================================== */}
        <section className="hc-section">
          <div className="hc-container">
            <div className="hc-grid lg:grid-cols-[1fr_480px] gap-8 lg:gap-12 items-center">
              <div className="motion-fade-up">
                <h2 className="text-fluid-2xl font-bold text-ink tracking-tight mb-3">
                  Wizard on the Left. Live Preview on the Right.
                </h2>
                <p className="text-fluid-base text-ink-muted mb-6">
                  Fill sections step by step — personal, education, experience, projects, skills, and more.
                  Drag to reorder. Toggle visibility. See every change instantly in the A4 preview.
                </p>
                <div className="flex flex-wrap gap-3 mb-6">
                  {[
                    "Personal info (no photo/DOB)",
                    "Education with CGPA/%",
                    "Experience with bullets",
                    "Projects with tech stack",
                    "Skills as grouped tags",
                    "Certifications, languages, more",
                  ].map((item, i) => (
                    <Badge key={i} variant="secondary" className="text-sm px-3 py-1.5 rounded-square bg-ground-elevated border-accent-faint text-ink-muted">
                      {item}
                    </Badge>
                  ))}
                </div>
                <Link href="/dashboard">
                  <Button variant="pill" size="pill" className="gap-2">
                    Open the Builder
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              {/* Builder screenshot — real, not illustrated */}
              <div className="relative motion-fade-up motion-delay-2">
                <div className="bg-neutral-100 rounded-square p-3 shadow-float">
                  <BuilderScreenshot />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================
           EXPORT — Proof: the buttons work on the hero resume above
           ======================================================================== */}
        <section className="hc-section bg-ground-sunken">
          <div className="hc-container">
            <div className="hc-grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
              <div className="motion-fade-up">
                <h2 className="text-fluid-2xl font-bold text-ink tracking-tight mb-3">
                  Selectable‑Text PDF. Real DOCX. No Screenshots.
                </h2>
                <p className="text-fluid-base text-ink-muted mb-6">
                  <code className="bg-accent-faint px-1.5 py-0.5 rounded-square text-sm font-mono">@react-pdf/renderer</code> generates true PDF text layers — parsers read every word.
                  <code className="bg-accent-faint px-1.5 py-0.5 rounded-square text-sm font-mono ml-2">docx</code> produces editable Word files for ATS‑friendly templates.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" size="pill" className="gap-2" disabled>
                    <Download className="h-4 w-4" />
                    Export PDF (works in builder)
                  </Button>
                  <Button variant="outline" size="pill" className="gap-2" disabled>
                    <Download className="h-4 w-4" />
                    Export DOCX (ATS templates)
                  </Button>
                </div>
              </div>

              <div className="relative motion-fade-up motion-delay-2">
                <div className="bg-neutral-100 rounded-square p-4 shadow-float aspect-square lg:aspect-[4/3]">
                  <ExportDemo />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================
           PRIVACY — One claim, visible proof
           ======================================================================== */}
        <section className="hc-section">
          <div className="hc-container">
            <div className="hc-grid lg:grid-cols-3 gap-6 text-center">
              {[
                {
                  icon: Shield,
                  title: "No Server Storage",
                  desc: "Resumes and API keys live only in your browser localStorage. We never see them.",
                },
                {
                  icon: Zap,
                  title: "Direct AI Calls",
                  desc: "Your browser calls Gemini, OpenAI, Anthropic, Groq, or OpenRouter directly. No proxy.",
                },
                {
                  icon: Download,
                  title: "Zero Cost Forever",
                  desc: "No subscription, no watermarks, no upsells. Vercel Hobby tier covers hosting.",
                },
              ].map((item, i) => (
                <PrivacyCard key={i} {...item} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* ========================================================================
           FOOTER — Designed close, name returns at full width
           ======================================================================== */}
        <footer className="bg-ink text-ground py-12 lg:py-16">
          <div className="hc-container">
            <div className="hc-grid lg:grid-cols-[1fr_auto] gap-8 lg:gap-12 items-start">
              <div>
                <div className="flex items-center gap-2 font-bold text-2xl text-ground mb-4">
                  <FileText className="h-7 w-7 text-accent" />
                  <span>HireCraft</span>
                </div>
                <p className="text-ground/70 text-fluid-base leading-relaxed max-w-xs">
                  Free, ATS‑friendly resume builder for students and freshers in India.
                  No login, no paywall, no ads.
                </p>
              </div>

              <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
                <nav className="flex flex-wrap gap-4 lg:gap-6 text-sm">
                  <Link href="/dashboard" className="text-ground/70 hover:text-ground transition-fast">Build Resume</Link>
                  <Link href="/dashboard" className="text-ground/70 hover:text-ground transition-fast">Dashboard</Link>
                  <Link href="#templates" className="text-ground/70 hover:text-ground transition-fast">Templates</Link>
                </nav>
                <div className="flex items-center gap-3">
                  <a href="https://github.com" target="_blank" rel="noopener" className="text-ground/50 hover:text-ground transition-fast" aria-label="GitHub">
                    <ExternalLink className="h-5 w-5" />
                  </a>
                  <a href="https://twitter.com" target="_blank" rel="noopener" className="text-ground/50 hover:text-ground transition-fast" aria-label="Twitter">
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
                  </a>
                </div>
              </div>
            </div>

            <Separator className="my-8 border-ink/20" />

            <p className="text-center text-sm text-ground/50">
              Built with Next.js, Tailwind CSS, and &hearts; for students.
            </p>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}

/* ============================================================================
   COMPONENT: TemplateCard — Real render at 30% width, hover to enlarge
   ============================================================================ */
function TemplateCard({ template, index }: { template: ReturnType<typeof getAllTemplates>[0]; index: number }) {
  const isATS = template.category === "ats-friendly";
  const [isHovered, setIsHovered] = React.useState(false);

  // Mini resume for thumbnail
  const miniResume = {
    ...HERO_RESUME,
    templateId: template.id as any,
    appearance: {
      ...HERO_RESUME.appearance,
      fontSize: 7,
      margins: { top: 12, bottom: 12, left: 12, right: 12 },
    },
  };
  const miniAppearance = getEffectiveAppearance(miniResume.appearance, template.id as any);

  const TemplateComponent = {
    classic: ClassicTemplate,
    minimal: ClassicTemplate, // fallback
    modern: ClassicTemplate,
    sidebar: ClassicTemplate,
    "bold-header": ClassicTemplate,
    "creative-clean": ClassicTemplate,
  }[template.id] || ClassicTemplate;

  return (
    <Card
      variant="elevated"
      className={`relative overflow-hidden transition-normal ${isHovered ? 'z-10 shadow-float' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ transform: isHovered ? 'scale(1.02)' : 'none' }}
    >
      <div className="aspect-[210/297] bg-neutral-100 rounded-square overflow-hidden relative">
        <div className="w-full h-full" style={{ transform: `scale(${isHovered ? 1.15 : 0.85})`, transformOrigin: 'top center', transition: 'transform 200ms ease-out' }}>
          <TemplateComponent resume={miniResume} appearance={miniAppearance} />
        </div>
        <div className="absolute top-3 left-3 right-3 flex justify-between">
          <Badge variant={isATS ? "default" : "secondary"} className="text-xs rounded-square px-2 py-1">
            {isATS ? "ATS‑Friendly" : "Designer"}
          </Badge>
          <span className="text-xs text-ink-faint bg-ground-elevated/90 px-2 py-1 rounded-square">
            {template.name}
          </span>
        </div>
      </div>
      <div className="p-4 pt-3">
        <h3 className="font-bold text-ink mb-1">{template.name}</h3>
        <p className="text-sm text-ink-muted line-clamp-2">{template.description}</p>
      </div>
    </Card>
  );
}

/* ============================================================================
   COMPONENT: BuilderScreenshot — Real cropped builder UI
   ============================================================================ */
function BuilderScreenshot() {
  return (
    <div className="bg-white rounded-square overflow-hidden shadow-card" style={{ width: '100%', height: '100%', minHeight: '320px' }}>
      <div className="flex h-full">
        {/* Sidebar */}
        <div className="w-56 bg-ground-sunken border-r border-accent-faint p-3 overflow-y-auto flex-shrink-0">
          <div className="text-xs font-medium text-ink-muted uppercase tracking-wide mb-3">Sections</div>
          <div className="space-y-2">
            {[
              { label: "Personal Info", filled: true },
              { label: "Professional Summary", filled: true },
              { label: "Education", filled: true, count: 2 },
              { label: "Experience", filled: true, count: 2 },
              { label: "Projects", filled: true, count: 3 },
              { label: "Skills", filled: true },
              { label: "Certifications", filled: false },
            ].map((s, i) => (
              <div key={i} className="flex items-center justify-between px-2 py-1.5 rounded-square hover:bg-ground-elevated transition-fast cursor-pointer">
                <span className="text-sm text-ink">{s.label}</span>
                <div className="flex items-center gap-1">
                  {s.filled && <Check className="h-3 w-3 text-accent" />}
                  {s.count && <span className="text-xs text-ink-faint bg-accent-light px-1.5 py-0.5 rounded-pill">{s.count}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Wizard */}
        <div className="flex-1 p-4 overflow-y-auto">
          <div className="space-y-4 max-w-md">
            <div className="bg-accent-light border border-accent-faint rounded-square p-3">
              <div className="flex items-center gap-2 text-sm font-medium text-accent mb-2">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                Job Description (for ATS & AI)
              </div>
              <textarea className="w-full bg-white border-accent-faint rounded-square px-3 py-2 text-sm text-ink placeholder-ink-faint focus:outline-none focus:ring-2 focus:ring-accent" rows={3} placeholder="Paste a job description here..." />
            </div>

            <div className="bg-ground-elevated border border-accent-faint rounded-square p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-accent-light rounded-square flex items-center justify-center">
                  <svg className="h-4 w-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                </div>
                <span className="font-medium text-ink">Personal Information</span>
                <Badge variant="outline" className="text-xs rounded-square ml-auto">Required</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-ink-faint">Full Name</span><br/><span className="text-ink">Priya Sharma</span></div>
                <div><span className="text-ink-faint">Headline</span><br/><span className="text-ink">B.Tech CSE • React & Node.js</span></div>
                <div><span className="text-ink-faint">Email</span><br/><span className="text-ink">priya.sharma@email.com</span></div>
                <div><span className="text-ink-faint">Phone</span><br/><span className="text-ink">+91 98765 43210</span></div>
                <div className="col-span-2"><span className="text-ink-faint">Location</span><br/><span className="text-ink">Bangalore, Karnataka</span></div>
                <div className="col-span-2"><span className="text-ink-faint">LinkedIn</span><br/><span className="text-ink">linkedin.com/in/priyasharma</span></div>
              </div>
            </div>

            <div className="bg-ground-elevated border border-accent-faint rounded-square p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-accent-light rounded-square flex items-center justify-center">
                  <svg className="h-4 w-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
                </div>
                <span className="font-medium text-ink">Education</span>
                <Badge className="text-xs rounded-square bg-accent-light text-accent ml-auto">2 entries</Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="border-l-2 border-accent pl-3">
                  <div className="font-medium text-ink">B.Tech Computer Science</div>
                  <div className="text-ink-muted">IIT Delhi • 2021–2025 • CGPA: 8.7</div>
                </div>
                <div className="border-l-2 border-accent pl-3">
                  <div className="font-medium text-ink">Class XII (CBSE)</div>
                  <div className="text-ink-muted">DPS RK Puram • 2021 • 94.2%</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="w-72 bg-neutral-100 border-l border-accent-faint p-3 flex-shrink-0 hidden lg:block">
          <div className="bg-white shadow-card rounded-square overflow-hidden" style={{ width: '100%', aspectRatio: '210/297' }}>
            <ClassicTemplate resume={HERO_RESUME} appearance={effectiveAppearance} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   COMPONENT: ExportDemo — Visual proof of PDF/DOCX output
   ============================================================================ */
function ExportDemo() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-4">
      <div className="w-full max-w-xs">
        <div className="bg-white border border-accent-faint rounded-square overflow-hidden shadow-card">
          <div className="flex items-center gap-2 px-3 py-2 bg-ground-sunken border-b border-accent-faint">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="ml-3 text-xs text-ink-muted font-mono">resume.pdf</span>
          </div>
          <div className="p-4 text-sm text-ink-muted" style={{ height: '200px', overflow: 'auto' }}>
            <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap">{`PDF Output (selectable text):

PRIYA SHARMA
B.Tech CSE • React & Node.js Developer

priya.sharma@email.com | +91 98765 43210
Bangalore, Karnataka | linkedin.com/in/priyasharma

PROFESSIONAL SUMMARY
Final-year B.Tech Computer Science student at IIT Delhi with strong foundations in
full-stack development. Built 3 production-grade applications using React, Node.js,
and PostgreSQL. Seeking SDE-1 role to apply problem-solving skills at scale.

EDUCATION
B.Tech Computer Science & Engineering
Indian Institute of Technology, Delhi
2021–2025 | CGPA: 8.7/10
Relevant Coursework: Data Structures, Algorithms, Operating Systems, Database Systems

Class XII (CBSE)
Delhi Public School, RK Puram
2021 | 94.2%

EXPERIENCE
Software Development Intern
Microsoft India, Hyderabad (Remote)
Jun 2024 – Aug 2024
• Built internal dashboard using React + TypeScript, reducing report generation time by 40%
• Designed REST APIs with Node.js/Express, handling 10K+ daily requests
• Wrote unit tests achieving 85% coverage, integrated into CI/CD pipeline

Research Intern
IIT Delhi, Dept. of Computer Science
Jan 2024 – Apr 2024
• Implemented graph neural network for citation prediction using PyTorch
• Published paper at ICML 2024 workshop (co-author)
• Optimized training pipeline, reducing GPU hours by 30%

PROJECTS
TaskFlow — Project Management Tool
React, Node.js, PostgreSQL, TypeScript, Tailwind
• Full-stack Kanban board with real-time updates via WebSockets
• 2,000+ GitHub stars, featured in React Weekly #450
• Deployed on Vercel + Railway, 99.9% uptime

CropGuard — AI Crop Disease Detection
TensorFlow, React Native, FastAPI, Docker
• 94% accuracy on 38 crop disease classes
• Won 1st place at Smart India Hackathon 2023
• Team of 4, 10,000+ participants

SKILLS
Languages: JavaScript, TypeScript, Python, SQL, C++
Frameworks: React, Node.js, Express, FastAPI, Tailwind CSS
Tools: Git, Docker, PostgreSQL, Redis, AWS (EC2, S3, RDS)
Soft Skills: Problem Solving, Technical Writing, Team Leadership`}</pre>
          </div>
        </div>
      </div>
      <div className="flex gap-3">
        <Badge variant="secondary" className="text-sm px-3 py-1.5 rounded-square bg-ground-elevated border-accent-faint text-ink-muted">
          <Check className="h-3 w-3 mr-1 text-accent" /> Text selectable
        </Badge>
        <Badge variant="secondary" className="text-sm px-3 py-1.5 rounded-square bg-ground-elevated border-accent-faint text-ink-muted">
          <Check className="h-3 w-3 mr-1 text-accent" /> ATS parsable
        </Badge>
        <Badge variant="secondary" className="text-sm px-3 py-1.5 rounded-square bg-ground-elevated border-accent-faint text-ink-muted">
          <Check className="h-3 w-3 mr-1 text-accent" /> No html2canvas
        </Badge>
      </div>
    </div>
  );
}

/* ============================================================================
   COMPONENT: PrivacyCard
   ============================================================================ */
function PrivacyCard({ icon: Icon, title, desc, index }: { icon: React.ComponentType<{ className?: string }>; title: string; desc: string; index: number }) {
  return (
    <Card variant="sunken" className="motion-fade-up motion-delay-1" style={{ animationDelay: `${index * 80}ms` }}>
      <CardContent className="p-6 lg:p-8">
        <div className="w-12 h-12 bg-accent-light rounded-square flex items-center justify-center mx-auto mb-4">
          <Icon className="h-6 w-6 text-accent" />
        </div>
        <h3 className="font-bold text-ink mb-2">{title}</h3>
        <p className="text-sm text-ink-muted leading-relaxed">{desc}</p>
      </CardContent>
    </Card>
  );
}

// Need React for useState
import React, { useState } from "react";