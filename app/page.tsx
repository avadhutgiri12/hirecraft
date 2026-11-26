"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FileText, ArrowRight, Check, Shield, Zap, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { TooltipProvider } from "@/components/ui/tooltip";
import { toast } from "@/components/ui/toast";
import { getAllTemplates, getEffectiveAppearance } from "@/lib/templates/definitions";
import { ClassicTemplate } from "@/components/templates/ClassicTemplate";
import { MinimalTemplate } from "@/components/templates/MinimalTemplate";
import { ModernTemplate } from "@/components/templates/ModernTemplate";
import { SidebarTemplate } from "@/components/templates/SidebarTemplate";
import { BoldHeaderTemplate } from "@/components/templates/BoldHeaderTemplate";
import { CreativeCleanTemplate } from "@/components/templates/CreativeCleanTemplate";
import { DEFAULT_APPEARANCE, type AppearanceSettings, type Resume, type TemplateId, type TemplateLayoutConfig } from "@/lib/store/types";
import { createSampleData } from "@/lib/constants/sampleData";

const templateComponentMap: Record<
  TemplateId,
  React.ComponentType<{
    resume: Resume;
    appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
  }>
> = {
  classic: ClassicTemplate,
  minimal: MinimalTemplate,
  modern: ModernTemplate,
  sidebar: SidebarTemplate,
  "bold-header": BoldHeaderTemplate,
  "creative-clean": CreativeCleanTemplate,
};

const HERO_BASE: Resume = {
  id: "hero",
  name: "Rahul Sharma",
  templateId: "modern",
  appearance: {
    ...DEFAULT_APPEARANCE,
    templateId: "modern",
    accentColor: "#1e40af",
    fontSize: 10,
    margins: { top: 20, bottom: 20, left: 20, right: 20 },
  },
  sections: [],
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const HERO_RESUME: Resume = {
  ...HERO_BASE,
  ...createSampleData(HERO_BASE),
  templateId: "modern",
};

const effectiveHeroAppearance = getEffectiveAppearance(
  HERO_RESUME.appearance,
  HERO_RESUME.templateId
);

export default function LandingPage() {
  const [exportingType, setExportingType] = useState<"pdf" | "docx" | null>(null);

  const handleSampleExport = async (type: "pdf" | "docx") => {
    setExportingType(type);
    try {
      if (type === "pdf") {
        const { downloadPdf } = await import("@/lib/export/pdf");
        await downloadPdf(HERO_RESUME);
      } else {
        const { downloadDocx } = await import("@/lib/export/docx");
        await downloadDocx(HERO_RESUME);
      }
      toast.add({
        type: "success",
        title: `Sample ${type.toUpperCase()} downloaded`,
        description: "Open it to verify selectable text and formatting.",
      });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Export failed",
        description: error instanceof Error ? error.message : "Could not export sample resume.",
      });
    } finally {
      setExportingType(null);
    }
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-ground">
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
              <Link href="/settings" className="text-sm font-medium text-ink-muted hover:text-ink transition-fast">
                Settings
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

        {/* HERO */}
        <section className="hc-section relative overflow-hidden">
          <div className="hc-container">
            <div className="hc-grid lg:grid-cols-[1fr_420px] gap-8 lg:gap-12 items-start">
              <div className="motion-fade-up">
                <Badge className="mb-4 inline-flex items-center gap-1.5 bg-accent-light text-accent border-accent-faint px-3 py-1 text-sm font-medium rounded-square">
                  <Zap className="h-3 w-3" />
                  <span>100% Free · No Sign-up · Optional BYOK AI</span>
                </Badge>
                <h1 className="text-fluid-3xl font-bold text-ink tracking-tight leading-tight mb-4">
                  Free, ATS‑Friendly Resume Builder for Indian Students
                </h1>
                <p className="text-fluid-lg text-ink-muted leading-relaxed max-w-xl mb-8">
                  Build a clean, recruiter-ready resume in minutes. No login, no paywall, no ads, no watermark. Your data stays in your browser.
                </p>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <Link href="/dashboard">
                    <Button variant="pill" size="pill-lg" className="gap-2 w-full sm:w-auto">
                      Build My Resume
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="pill-lg"
                    className="w-full sm:w-auto"
                    onClick={() => document.getElementById("templates")?.scrollIntoView({ behavior: "smooth" })}
                  >
                    View All 6 Templates
                  </Button>
                </div>
                <p className="mt-6 text-sm text-ink-faint">
                  <Check className="h-4 w-4 inline mr-1 text-accent" /> No account needed
                  <span className="mx-3">·</span>
                  <Check className="h-4 w-4 inline mr-1 text-accent" /> localStorage only
                  <span className="mx-3">·</span>
                  <Check className="h-4 w-4 inline mr-1 text-accent" /> Selectable PDF + DOCX
                  <span className="mx-3">·</span>
                  <Check className="h-4 w-4 inline mr-1 text-accent" /> Rule-based ATS score
                </p>
              </div>

              <div className="relative motion-fade-up motion-delay-2" id="hero-resume">
                <div className="bg-neutral-100 rounded-square p-3 shadow-float">
                  <div className="bg-white shadow-card rounded-square overflow-hidden aspect-[210/297] relative">
                    <div
                      className="origin-top-left pointer-events-none"
                      style={{ width: "794px", transform: "scale(0.49)" }}
                    >
                      <ModernTemplate resume={HERO_RESUME} appearance={effectiveHeroAppearance} />
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex justify-end">
                  <span className="bg-accent text-white px-4 py-1.5 rounded-pill text-xs font-medium shadow-card">
                    Live A4 layout — edits update instantly
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="hc-section border-t border-accent-faint">
          <div className="hc-container">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="text-fluid-2xl font-bold text-ink tracking-tight mb-3">
                How HireCraft Works
              </h2>
              <p className="text-fluid-base text-ink-muted">
                Go from blank page to an ATS-checked A4 resume in three simple steps.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  step: "01",
                  title: "Start with Sample Data or Blank",
                  desc: "Open the dashboard and create a fresher-oriented resume pre-filled with projects, internships, and CGPA, or start clean.",
                },
                {
                  step: "02",
                  title: "Customize & Check ATS Score",
                  desc: "Edit sections step by step, reorder with drag-and-drop, paste a job description for instant keyword matching, and pick any of 6 templates.",
                },
                {
                  step: "03",
                  title: "Export Real PDF or DOCX",
                  desc: "Download selectable-text A4 PDFs for every template or editable DOCX files for ATS-friendly templates directly in your browser.",
                },
              ].map((item) => (
                <Card key={item.step} variant="bordered">
                  <CardContent className="p-6 space-y-2">
                    <span className="text-xs font-mono font-bold text-accent">{item.step}</span>
                    <h3 className="font-bold text-lg text-ink">{item.title}</h3>
                    <p className="text-sm text-ink-muted leading-relaxed">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* TEMPLATES */}
        <section id="templates" className="hc-section bg-ground-sunken">
          <div className="hc-container">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-fluid-2xl font-bold text-ink tracking-tight mb-3">
                Six Templates. Each with a Layout Philosophy.
              </h2>
              <p className="text-fluid-base text-ink-muted">
                Three single-column ATS-friendly templates for online portals, and three designer layouts for direct recruiter review.
              </p>
            </div>

            <div className="hc-grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {getAllTemplates().map((template) => (
                <TemplateCard key={template.id} template={template} />
              ))}
            </div>

            <div className="text-center mt-10">
              <Link href="/dashboard">
                <Button variant="pill" size="pill-lg">Try All Templates Free</Button>
              </Link>
            </div>
          </div>
        </section>

        {/* EXPORT */}
        <section className="hc-section">
          <div className="hc-container">
            <div className="hc-grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
              <div>
                <h2 className="text-fluid-2xl font-bold text-ink tracking-tight mb-3">
                  Selectable‑Text PDF. Real DOCX. No Screenshots.
                </h2>
                <p className="text-fluid-base text-ink-muted mb-6">
                  Every PDF is generated client-side with selectable text layers so ATS parsers read every word cleanly. ATS-friendly templates also export to editable Word (.docx).
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button
                    variant="pill"
                    size="pill"
                    className="gap-2"
                    disabled={exportingType !== null}
                    onClick={() => handleSampleExport("pdf")}
                  >
                    {exportingType === "pdf" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    Download Sample PDF
                  </Button>
                  <Button
                    variant="outline"
                    size="pill"
                    className="gap-2"
                    disabled={exportingType !== null}
                    onClick={() => handleSampleExport("docx")}
                  >
                    {exportingType === "docx" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                    Download Sample DOCX
                  </Button>
                </div>
              </div>

              <div className="bg-neutral-100 rounded-square p-4 shadow-float">
                <ExportDemo />
              </div>
            </div>
          </div>
        </section>

        {/* PRIVACY */}
        <section id="privacy" className="hc-section bg-ground-sunken">
          <div className="hc-container">
            <div className="hc-grid lg:grid-cols-3 gap-6 text-center">
              {[
                {
                  icon: Shield,
                  title: "No Server Storage",
                  desc: "Resumes and API keys live only in your browser localStorage. We never store or track your data.",
                },
                {
                  icon: Zap,
                  title: "Direct AI Calls",
                  desc: "Optional BYOK AI calls go straight from your browser to Gemini, OpenAI, Anthropic, Groq, OpenRouter, or custom endpoints.",
                },
                {
                  icon: Download,
                  title: "Zero Cost Forever",
                  desc: "No subscriptions, no paywalls, no watermarks. Everything runs locally in your browser.",
                },
              ].map((item, i) => (
                <PrivacyCard key={i} {...item} />
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="hc-section">
          <div className="hc-container max-w-4xl">
            <h2 className="text-fluid-2xl font-bold text-ink tracking-tight text-center mb-8">
              Frequently Asked Questions
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  q: "Is HireCraft really free?",
                  a: "Yes. Every template, the ATS scorer, and both PDF & DOCX exports are 100% free with no login, ads, or watermarks.",
                },
                {
                  q: "Where is my resume data stored?",
                  a: "All resumes and settings stay inside your browser's localStorage. Nothing is uploaded to a HireCraft database.",
                },
                {
                  q: "How do the AI features work?",
                  a: "AI is completely optional. If you add your own API key in Settings, requests go directly from your browser to the provider you chose.",
                },
                {
                  q: "What is ATS and which template should I pick?",
                  a: "Applicant Tracking Systems parse resumes automatically. Use Classic, Minimal, or Modern when applying on job portals, and Designer templates when emailing recruiters directly.",
                },
              ].map((item) => (
                <Card key={item.q} variant="bordered">
                  <CardContent className="p-5">
                    <h3 className="font-semibold text-base text-ink mb-2">{item.q}</h3>
                    <p className="text-sm text-ink-muted leading-relaxed">{item.a}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="bg-ink text-ground py-12">
          <div className="hc-container">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <div className="flex items-center gap-2 font-bold text-xl text-ground mb-2">
                  <FileText className="h-6 w-6 text-accent" />
                  <span>HireCraft</span>
                </div>
                <p className="text-ground/70 text-sm max-w-md">
                  Free, ATS-friendly resume builder for students and freshers. Privacy-first, browser-only storage.
                </p>
              </div>
              <nav className="flex flex-wrap gap-6 text-sm">
                <Link href="/dashboard" className="text-ground/80 hover:text-ground">Dashboard</Link>
                <Link href="/settings" className="text-ground/80 hover:text-ground">Settings</Link>
                <Link href="#templates" className="text-ground/80 hover:text-ground">Templates</Link>
                <Link href="#faq" className="text-ground/80 hover:text-ground">FAQ</Link>
              </nav>
            </div>
            <Separator className="my-6 border-ground/15" />
            <p className="text-center text-xs text-ground/60">
              Your resumes and API keys never leave your browser.
            </p>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}

function TemplateCard({ template }: { template: ReturnType<typeof getAllTemplates>[number] }) {
  const isATS = template.category === "ats-friendly";
  const [isHovered, setIsHovered] = useState(false);

  const miniResume: Resume = {
    ...HERO_RESUME,
    templateId: template.id,
    appearance: {
      ...HERO_RESUME.appearance,
      templateId: template.id,
      fontSize: 9,
      margins: { top: 16, bottom: 16, left: 16, right: 16 },
    },
  };
  const miniAppearance = getEffectiveAppearance(miniResume.appearance, template.id);
  const TemplateComponent = templateComponentMap[template.id] || ClassicTemplate;

  return (
    <Card
      variant="elevated"
      className={`relative overflow-hidden transition-normal ${isHovered ? "z-10 shadow-float" : ""}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="aspect-[210/297] bg-neutral-100 rounded-square overflow-hidden relative">
        <div
          className="origin-top-left pointer-events-none"
          style={{
            width: "794px",
            transform: `scale(${isHovered ? 0.44 : 0.41})`,
            transition: "transform 200ms ease-out",
          }}
        >
          <TemplateComponent resume={miniResume} appearance={miniAppearance} />
        </div>
        <div className="absolute top-3 left-3 right-3 flex justify-between pointer-events-none">
          <Badge variant={isATS ? "default" : "secondary"} className="text-xs rounded-square px-2 py-1">
            {isATS ? "ATS‑Friendly" : "Designer"}
          </Badge>
          <span className="text-xs text-ink bg-white/95 border border-neutral-200 px-2 py-1 rounded-square font-medium">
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

function ExportDemo() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-2">
      <div className="w-full bg-white border border-accent-faint rounded-square overflow-hidden shadow-card">
        <div className="flex items-center gap-2 px-3 py-2 bg-ground-sunken border-b border-accent-faint">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
          <span className="ml-2 text-xs text-ink-muted font-mono">Rahul-Sharma-Resume.pdf</span>
        </div>
        <div className="p-4 text-xs text-ink-muted font-mono leading-relaxed max-h-56 overflow-auto whitespace-pre-wrap">
          {`RAHUL SHARMA
Software Developer | B.Tech Computer Science
rahul.sharma@email.com | +91 98765 43210 | Bangalore, Karnataka

EDUCATION
Indian Institute of Technology, Delhi — B.Tech CSE (CGPA: 8.7)

EXPERIENCE
Software Development Intern — Microsoft India (May 2023 – Jul 2023)
• Developed internal dashboard using React and TypeScript, reducing manual reporting time by 40%
• Implemented RESTful APIs with Node.js and Express, integrating with Azure Cosmos DB`}
        </div>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Badge variant="secondary" className="text-xs px-2.5 py-1">
          <Check className="h-3 w-3 mr-1 text-accent" /> Selectable text
        </Badge>
        <Badge variant="secondary" className="text-xs px-2.5 py-1">
          <Check className="h-3 w-3 mr-1 text-accent" /> Logical reading order
        </Badge>
        <Badge variant="secondary" className="text-xs px-2.5 py-1">
          <Check className="h-3 w-3 mr-1 text-accent" /> Zero html2canvas
        </Badge>
      </div>
    </div>
  );
}

function PrivacyCard({
  icon: Icon,
  title,
  desc,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}) {
  return (
    <Card variant="sunken">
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
