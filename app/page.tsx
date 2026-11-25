"use client";

import Link from "next/link";
import { FileText, Star, LayoutDashboard, ArrowRight, Shield, Zap, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { TooltipProvider } from "@/components/ui/tooltip";

const features = [
  {
    icon: Shield,
    title: "ATS-Friendly Templates",
    description: "6 professionally designed templates (3 ATS-friendly, 3 designer) optimized for applicant tracking systems.",
  },
  {
    icon: Zap,
    title: "Optional AI Helpers",
    description: "Rewrite bullets, generate summaries, tailor to job descriptions, and check grammar — with your own API key.",
  },
  {
    icon: FileText,
    title: "PDF & DOCX Export",
    description: "Download real, selectable-text PDFs for all templates. DOCX export for ATS-friendly templates.",
  },
  {
    icon: Download,
    title: "Completely Free",
    description: "No login, no paywall, no ads, no watermark. Your data stays in your browser localStorage.",
  },
];

const steps = [
  {
    number: "01",
    title: "Pick a Template",
    description: "Choose from 6 templates — Classic, Minimal, Modern (ATS-friendly) or Sidebar, Bold Header, Creative Clean (Designer).",
  },
  {
    number: "02",
    title: "Fill in Your Details",
    description: "Use our step-by-step wizard with live preview. Add education, experience, projects, skills, and more.",
  },
  {
    number: "03",
    title: "Export & Apply",
    description: "Download your resume as PDF or DOCX. Use the ATS score and keyword suggestions to optimize before applying.",
  },
];

const faqs = [
  {
    question: "Is it really free?",
    answer: "Yes, 100% free. No hidden costs, no subscription, no watermarks on exports. We do not even have a payment system.",
  },
  {
    question: "Where is my data stored?",
    answer: "All your resume data and API keys stay in your browser localStorage. Nothing is sent to our servers. You own your data.",
  },
  {
    question: "How does the AI work?",
    answer: "AI features are optional. You provide your own API key (Gemini, OpenAI, Anthropic, Groq, OpenRouter, or custom). Requests go directly from your browser to the provider — we never see your keys or content.",
  },
  {
    question: "What is ATS and why does it matter?",
    answer: "ATS (Applicant Tracking System) is software employers use to filter resumes. Our ATS-friendly templates use standard headings, single-column layouts, and selectable text so parsers can read your resume correctly.",
  },
];

export default function LandingPage() {
  return (
    <TooltipProvider>
      <div className="min-h-screen bg-white">
        {/* Navigation */}
        <nav className="border-b border-neutral-200 sticky top-0 z-50 bg-white/95 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="flex items-center gap-2 font-bold text-xl text-neutral-900">
                <FileText className="h-6 w-6 text-blue-600" />
                <span>HireCraft</span>
              </Link>
              <div className="flex items-center gap-4">
                <Link href="/dashboard" className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors">
                  Dashboard
                </Link>
                <Link href="/dashboard">
                  <Button size="sm">Build My Resume</Button>
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="relative py-20 sm:py-32 lg:py-40 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <Badge className="mb-6 inline-flex items-center gap-2 bg-blue-50 text-blue-700 border-blue-100 px-3 py-1.5 text-sm font-medium">
                <Star className="h-3 w-3" />
                <span>New: AI-powered resume optimization with your own API key</span>
              </Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-neutral-900 tracking-tight leading-tight mb-6">
                Free, ATS-Friendly Resume Builder for Students
              </h1>
              <p className="text-lg sm:text-xl text-neutral-600 mb-10 max-w-2xl mx-auto leading-relaxed">
                Build a clean, professional resume in minutes. No login, no paywall, no ads.
                Designed for students and freshers in India applying for internships and first jobs.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/dashboard">
                  <Button size="lg" className="w-full sm:w-auto gap-2">
                    <LayoutDashboard className="h-5 w-5" />
                    Build My Resume
                  </Button>
                </Link>
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  View Templates
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 bg-neutral-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">Everything You Need</h2>
              <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
                From template selection to ATS optimization — all in one free tool.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <Card key={index} className="h-full border-neutral-200 hover:border-blue-200 transition-colors">
                  <CardHeader>
                    <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
                      <feature.icon className="h-6 w-6 text-blue-600" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-neutral-600 text-sm">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">How It Works</h2>
              <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
                Three simple steps to a professional resume.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {steps.map((step, index) => (
                <div key={index} className="relative">
                  <div className="absolute left-1/2 -translate-x-1/2 top-0 w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl">
                    {step.number}
                  </div>
                  <div className="pt-16 text-center">
                    <h3 className="text-xl font-semibold text-neutral-900 mb-3">{step.title}</h3>
                    <p className="text-neutral-600">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Template Previews */}
        <section className="py-20 bg-neutral-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">Choose Your Template</h2>
              <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
                6 professionally designed templates. All respect your font, color, and spacing choices.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries({
                classic: { name: "Classic", category: "ATS-Friendly", desc: "Traditional serif-leaning layout with ruled headings" },
                minimal: { name: "Minimal", category: "ATS-Friendly", desc: "Clean whitespace-heavy layout, maximum readability" },
                modern: { name: "Modern", category: "ATS-Friendly", desc: "Single column with tasteful accent color on headings" },
                sidebar: { name: "Sidebar", category: "Designer", desc: "Two-column with colored sidebar for contact & skills" },
                "bold-header": { name: "Bold Header", category: "Designer", desc: "Large colored header band with name and role" },
                "creative-clean": { name: "Creative Clean", category: "Designer", desc: "Clean layout with accent shapes and distinctive headings" },
              }).map(([id, template]) => (
                <Card key={id} className="border-neutral-200 hover:border-blue-200 hover:shadow-lg transition-all">
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <Badge variant={template.category === "ATS-Friendly" ? "default" : "secondary"} className="text-xs">
                        {template.category}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-neutral-600 mb-4">{template.desc}</p>
                    <div className="aspect-[210/297] bg-neutral-100 rounded border border-neutral-200 flex items-center justify-center">
                      <span className="text-neutral-400 text-sm">Template Preview</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link href="/dashboard">
                <Button size="lg">Try All Templates Free</Button>
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">Frequently Asked Questions</h2>
            </div>
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <details key={index} className="group border border-neutral-200 rounded-lg p-6 bg-white">
                  <summary className="flex items-start justify-between gap-4 cursor-pointer list-none">
                    <h3 className="text-lg font-medium text-neutral-900">{faq.question}</h3>
                    <ArrowRight className="h-5 w-5 text-neutral-400 group-open:rotate-90 transition-transform" />
                  </summary>
                  <p className="mt-4 text-neutral-600 leading-relaxed">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-neutral-900 text-neutral-400 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <div className="flex items-center gap-2 font-bold text-lg text-white mb-4">
                  <FileText className="h-6 w-6 text-blue-400" />
                  <span>HireCraft</span>
                </div>
                <p className="text-sm leading-relaxed">
                  Free, ATS-friendly resume builder for students and freshers in India.
                  No login, no paywall, no ads.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-white mb-4">Quick Links</h4>
                <ul className="space-y-2 text-sm">
                  <li><Link href="/dashboard" className="hover:text-white transition-colors">Build Resume</Link></li>
                  <li><Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
                  <li><Link href="#faq" className="hover:text-white transition-colors">FAQ</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-white mb-4">Privacy</h4>
                <p className="text-sm leading-relaxed">
                  Your resumes and API keys never leave your browser.
                  AI requests go directly from your browser to the provider you choose.
                </p>
              </div>
            </div>
            <Separator className="my-8 border-neutral-800" />
            <p className="text-center text-sm">
              Built with Next.js, Tailwind CSS, and &hearts; for students.
            </p>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  );
}