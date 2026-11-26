"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, FileText, Loader2, Sparkles, X } from "lucide-react";
import { SectionEditor } from "@/components/builder/SectionEditor";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useAIStore, selectActiveProvider } from "@/lib/store/aiSettingsStore";
import { tailorResumeToJDWithAI, type TailorResult } from "@/lib/ai";
import type { Resume, Section } from "@/lib/store/types";

interface BuilderWizardProps {
  resume: Resume;
  visibleSections: Section[];
  activeSectionId: string | null;
  onSelectSection: (sectionId: string) => void;
  jobDescription: string;
  onJobDescriptionChange: (jd: string) => void;
  onSectionUpdate: (sectionId: string, updates: Partial<Section>) => void;
  hasAIKey: boolean;
  activeProvider: { name: string; id: string } | null;
}

export function BuilderWizard({
  resume,
  visibleSections,
  activeSectionId,
  onSelectSection,
  jobDescription,
  onJobDescriptionChange,
  onSectionUpdate,
  hasAIKey,
  activeProvider,
}: BuilderWizardProps) {
  const aiProvider = useAIStore(selectActiveProvider);
  const [tailorLoading, setTailorLoading] = useState(false);
  const [tailorResult, setTailorResult] = useState<TailorResult | null>(null);
  const [tailorError, setTailorError] = useState<string | null>(null);
  const [showNoKeyPrompt, setShowNoKeyPrompt] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const currentIdx = Math.max(
    0,
    visibleSections.findIndex((s) => s.id === activeSectionId)
  );

  const handleTailor = async () => {
    if (!hasAIKey || !aiProvider) {
      setShowNoKeyPrompt(true);
      return;
    }
    if (!jobDescription.trim()) {
      setTailorError("Paste a job description first to tailor your resume.");
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setTailorLoading(true);
    setTailorError(null);
    try {
      const result = await tailorResumeToJDWithAI(aiProvider, resume, jobDescription, {
        signal: controller.signal,
      });
      setTailorResult(result);
    } catch (err) {
      setTailorError(err instanceof Error ? err.message : "Failed to tailor resume.");
    } finally {
      setTailorLoading(false);
    }
  };

  const acceptSummarySuggestion = (text: string) => {
    const summarySection = resume.sections.find((s) => s.type === "summary");
    if (summarySection) {
      onSectionUpdate(summarySection.id, { content: text });
    }
    setTailorResult((prev) => (prev ? { ...prev, summarySuggestion: undefined } : null));
  };

  const acceptBulletSuggestion = (
    item: TailorResult["bulletSuggestions"][number],
    idx: number
  ) => {
    const targetSection = resume.sections.find((s) => s.id === item.sectionId);
    if (targetSection && (targetSection.type === "experience" || targetSection.type === "projects")) {
      const updatedEntries = targetSection.entries.map((entry) => {
        if (entry.id !== item.entryId) return entry;
        const bullets = [...entry.bullets];
        if (item.bulletIndex >= 0 && item.bulletIndex < bullets.length) {
          bullets[item.bulletIndex] = item.suggested;
        }
        return { ...entry, bullets };
      });
      onSectionUpdate(targetSection.id, { entries: updatedEntries } as Partial<Section>);
    }
    setTailorResult((prev) =>
      prev
        ? {
            ...prev,
            bulletSuggestions: prev.bulletSuggestions.filter((_, i) => i !== idx),
          }
        : null
    );
  };

  return (
    <div className="space-y-6">
      {/* Mobile / Tablet horizontal step scroller */}
      {visibleSections.length > 0 && (
        <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-2">
          {visibleSections.map((section, idx) => (
            <button
              key={section.id}
              type="button"
              onClick={() => {
                onSelectSection(section.id);
                document.getElementById(`section-${section.id}`)?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                activeSectionId === section.id
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-neutral-700 border-neutral-200"
              }`}
            >
              {idx + 1}. {section.title}
            </button>
          ))}
        </div>
      )}

      {/* Job Description Panel */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-blue-900 flex items-center gap-2 text-sm">
            <FileText className="w-4 h-4 text-blue-600" />
            Job Description (for ATS &amp; AI Tailoring)
          </h3>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="bg-white gap-1.5 h-8"
              disabled={tailorLoading}
              onClick={handleTailor}
            >
              {tailorLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
              )}
              Tailor to JD
            </Button>
            {tailorLoading && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="h-8"
                onClick={() => abortRef.current?.abort()}
              >
                Cancel
              </Button>
            )}
          </div>
        </div>

        <textarea
          value={jobDescription}
          onChange={(e) => onJobDescriptionChange(e.target.value)}
          placeholder="Paste a target job description here for local keyword matching and optional AI tailoring..."
          className="w-full min-h-[90px] p-3 border border-blue-200 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={3}
        />

        <p className="text-xs text-blue-800">
          {hasAIKey
            ? `Active AI provider: ${activeProvider?.name}. Keyword matching in the ATS tab works offline with or without AI.`
            : "Local ATS keyword matching works with no key. Add an optional API key in Settings for AI tailoring."}
        </p>

        {showNoKeyPrompt && !hasAIKey && (
          <Alert className="border-blue-300 bg-white text-blue-900">
            <AlertDescription className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>Add your API key in Settings to use AI.</span>
              <div className="flex gap-2">
                <Link href="/settings">
                  <Button size="sm" variant="outline">Open Settings</Button>
                </Link>
                <Button size="sm" variant="ghost" onClick={() => setShowNoKeyPrompt(false)}>
                  Dismiss
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {tailorError && (
          <Alert className="border-red-200 bg-red-50 text-red-800">
            <AlertDescription className="text-xs">{tailorError}</AlertDescription>
          </Alert>
        )}

        {tailorResult && (
          <div className="bg-white border border-blue-200 rounded-lg p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-sm text-neutral-900">
                Review AI Tailoring Suggestions
              </h4>
              <Button type="button" variant="ghost" size="icon-sm" onClick={() => setTailorResult(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            {tailorResult.summarySuggestion && (
              <div className="p-3 rounded bg-neutral-50 border border-neutral-200 space-y-2">
                <div className="text-xs font-semibold text-blue-700">Suggested Summary</div>
                <p className="text-sm text-neutral-800">{tailorResult.summarySuggestion}</p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => acceptSummarySuggestion(tailorResult.summarySuggestion!)}
                    className="gap-1 h-7 text-xs"
                  >
                    <Check className="h-3 w-3" /> Accept
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setTailorResult((prev) => (prev ? { ...prev, summarySuggestion: undefined } : null))
                    }
                    className="h-7 text-xs"
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            )}

            {tailorResult.bulletSuggestions.map((item, idx) => (
              <div key={idx} className="p-3 rounded bg-neutral-50 border border-neutral-200 space-y-1.5">
                <div className="text-xs text-red-700 line-through">{item.original}</div>
                <div className="text-sm text-green-900 font-medium">{item.suggested}</div>
                <div className="text-xs text-neutral-500">{item.reason}</div>
                <div className="flex gap-2 pt-1">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => acceptBulletSuggestion(item, idx)}
                    className="gap-1 h-7 text-xs"
                  >
                    <Check className="h-3 w-3" /> Accept
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setTailorResult((prev) =>
                        prev
                          ? {
                              ...prev,
                              bulletSuggestions: prev.bulletSuggestions.filter((_, i) => i !== idx),
                            }
                          : null
                      )
                    }
                    className="h-7 text-xs"
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))}

            {tailorResult.missingSkillsToConsider.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-neutral-700 mb-1.5">
                  JD Skills to Consider Adding (only if you know them):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tailorResult.missingSkillsToConsider.map((skill) => (
                    <Badge key={skill} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sections */}
      <div className="space-y-6">
        {visibleSections.map((section) => (
          <div
            key={section.id}
            id={`section-${section.id}`}
            className="scroll-mt-24"
            onFocusCapture={() => onSelectSection(section.id)}
          >
            <SectionEditor
              section={section}
              resume={resume}
              onUpdate={onSectionUpdate}
              hasAIKey={hasAIKey}
              jobDescription={jobDescription}
            />
          </div>
        ))}
      </div>

      {visibleSections.length > 0 && (
        <div className="flex items-center justify-between pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentIdx <= 0}
            onClick={() => {
              const prev = visibleSections[Math.max(0, currentIdx - 1)];
              if (prev) {
                onSelectSection(prev.id);
                document.getElementById(`section-${prev.id}`)?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }
            }}
            className="gap-1"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous Section
          </Button>
          <span className="text-xs text-neutral-500">
            Section {currentIdx + 1} of {visibleSections.length}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentIdx >= visibleSections.length - 1}
            onClick={() => {
              const next = visibleSections[Math.min(visibleSections.length - 1, currentIdx + 1)];
              if (next) {
                onSelectSection(next.id);
                document.getElementById(`section-${next.id}`)?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }
            }}
            className="gap-1"
          >
            Next Section
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {visibleSections.length === 0 && (
        <div className="text-center py-12 text-neutral-500 border border-dashed rounded-lg bg-white">
          No visible sections. Enable sections from the sidebar or add a custom section.
        </div>
      )}
    </div>
  );
}
