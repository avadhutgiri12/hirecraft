"use client";

import { useMemo } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SectionEditor } from "@/components/builder/SectionEditor";
import type { Resume, Section } from "@/lib/store/types";

interface BuilderWizardProps {
  resume: Resume;
  visibleSections: Section[];
  jobDescription: string;
  onJobDescriptionChange: (jd: string) => void;
  onSectionUpdate: (sectionId: string, updates: Partial<Section>) => void;
  onAddEntry: (sectionId: string, entry: any) => void;
  onRemoveEntry: (sectionId: string, entryId: string) => void;
  onReorderEntries: (sectionId: string, entryIds: string[]) => void;
  hasAIKey: boolean;
  activeProvider: { name: string; id: string } | null;
}

export function BuilderWizard({
  resume,
  visibleSections,
  jobDescription,
  onJobDescriptionChange,
  onSectionUpdate,
  onAddEntry,
  onRemoveEntry,
  onReorderEntries,
  hasAIKey,
  activeProvider,
}: BuilderWizardProps) {
  return (
    <div className="space-y-6">
      {/* Job Description Panel */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
          <span className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </span>
          Job Description (for ATS & AI Tailoring)
        </h3>
        <textarea
          value={jobDescription}
          onChange={(e) => onJobDescriptionChange(e.target.value)}
          placeholder="Paste a job description here to get keyword suggestions and AI tailoring..."
          className="w-full min-h-[100px] p-3 border border-blue-200 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={4}
        />
        <p className="text-xs text-blue-700 mt-2">
          {hasAIKey
            ? `AI provider: ${activeProvider?.name} — Use "Tailor to JD" buttons in sections`
            : "Add an API key in Settings to enable AI tailoring and bullet rewriting"}
        </p>
      </div>

      {/* Sections */}
      <ScrollArea className="space-y-6 max-h-[calc(100vh-300px)]">
        {visibleSections.map((section) => (
          <SectionEditor
            key={section.id}
            section={section}
            resume={resume}
            onUpdate={onSectionUpdate}
            onAddEntry={onAddEntry}
            onRemoveEntry={onRemoveEntry}
            onReorderEntries={onReorderEntries}
            hasAIKey={hasAIKey}
            jobDescription={jobDescription}
          />
        ))}
      </ScrollArea>

      {visibleSections.length === 0 && (
        <div className="text-center py-12 text-neutral-500">
          No visible sections. Enable sections from the sidebar or add a custom section.
        </div>
      )}
    </div>
  );
}