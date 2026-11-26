"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ChevronLeft,
  Download,
  Zap,
  Settings,
  Loader2,
  Eye,
  Palette,
  Eraser,
  Plus,
} from "lucide-react";
import { useResumeStore, selectResumeById } from "@/lib/store/resumeStore";
import { useAIStore, selectActiveProvider } from "@/lib/store/aiSettingsStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import type {
  AppearanceSettings,
  CustomSection,
  Section,
  SectionType,
  TemplateId,
} from "@/lib/store/types";
import {
  getAllTemplates,
  getEffectiveAppearance,
  getTemplateConfig,
} from "@/lib/templates/definitions";
import { BuilderSidebar } from "@/components/builder/BuilderSidebar";
import { BuilderPreview } from "@/components/builder/BuilderPreview";
import { BuilderWizard } from "@/components/builder/BuilderWizard";
import { AppearancePanel } from "@/components/builder/AppearancePanel";
import { ATSPanel } from "@/components/builder/ATSPanel";
import { isDocxSupported } from "@/lib/export/docx";

export default function BuilderPage() {
  const params = useParams();
  const router = useRouter();
  const resumeId = params.id as string;

  const resume = useResumeStore(selectResumeById(resumeId));
  const updateSection = useResumeStore((state) => state.updateSection);
  const addSection = useResumeStore((state) => state.addSection);
  const removeSection = useResumeStore((state) => state.removeSection);
  const reorderSections = useResumeStore((state) => state.reorderSections);
  const updateAppearance = useResumeStore((state) => state.updateAppearance);
  const setTemplate = useResumeStore((state) => state.setTemplate);
  const setJobDescription = useResumeStore((state) => state.setJobDescription);
  const refreshATSScore = useResumeStore((state) => state.refreshATSScore);
  const clearSampleData = useResumeStore((state) => state.clearSampleData);

  const activeProvider = useAIStore(selectActiveProvider);
  const hasAIKey = !!activeProvider?.apiKey?.trim();

  const [activeTab, setActiveTab] = useState<"edit" | "preview" | "appearance" | "ats">("edit");
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "idle">("idle");
  const [exporting, setExporting] = useState<"pdf" | "docx" | null>(null);
  const [customSectionOpen, setCustomSectionOpen] = useState(false);
  const [customSectionTitle, setCustomSectionTitle] = useState("");
  const [clearSampleOpen, setClearSampleOpen] = useState(false);

  const jobDescription = resume?.jobDescription || "";

  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetIdleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      if (resetIdleTimeoutRef.current) clearTimeout(resetIdleTimeoutRef.current);
    };
  }, []);

  const markSaved = useCallback(() => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    if (resetIdleTimeoutRef.current) clearTimeout(resetIdleTimeoutRef.current);
    setSaveStatus("saving");
    saveTimeoutRef.current = setTimeout(() => {
      setSaveStatus("saved");
      resetIdleTimeoutRef.current = setTimeout(() => setSaveStatus("idle"), 2000);
    }, 300);
  }, []);

  const handleSectionUpdate = useCallback(
    (sectionId: string, updates: Partial<Section>) => {
      updateSection(resumeId, sectionId, updates);
      markSaved();
    },
    [resumeId, updateSection, markSaved]
  );

  const handleAppearanceUpdate = useCallback(
    (appearance: Partial<AppearanceSettings>) => {
      updateAppearance(resumeId, appearance);
      markSaved();
    },
    [resumeId, updateAppearance, markSaved]
  );

  const handleTemplateChange = useCallback(
    (templateId: string) => {
      setTemplate(resumeId, templateId as TemplateId);
      markSaved();
    },
    [resumeId, setTemplate, markSaved]
  );

  const handleJDChange = useCallback(
    (jd: string) => {
      setJobDescription(resumeId, jd);
      markSaved();
    },
    [resumeId, setJobDescription, markSaved]
  );

  const handleReorderSections = useCallback(
    (sectionIds: string[]) => {
      reorderSections(resumeId, sectionIds);
      markSaved();
    },
    [resumeId, reorderSections, markSaved]
  );

  const handleToggleVisibility = useCallback(
    (sectionId: string, visible: boolean) => {
      updateSection(resumeId, sectionId, { visible });
      markSaved();
    },
    [resumeId, updateSection, markSaved]
  );

  const handleRemoveSection = useCallback(
    (sectionId: string) => {
      removeSection(resumeId, sectionId);
      markSaved();
    },
    [resumeId, removeSection, markSaved]
  );

  const completionPercentage = useMemo(() => {
    if (!resume) return 0;
    let filled = 0;
    let total = 0;
    resume.sections.forEach((section) => {
      if (!section.visible) return;
      total++;
      if (section.type === "personal") {
        if (section.fullName || section.headline || section.email) filled++;
      } else if (section.type === "summary") {
        if (section.content?.trim()) filled++;
      } else if (section.type === "skills") {
        if (section.groups?.some((g) => g.skills?.length > 0)) filled++;
      } else if (section.entries?.length > 0) {
        filled++;
      }
    });
    return total > 0 ? Math.round((filled / total) * 100) : 0;
  }, [resume]);

  const visibleSections = useMemo(() => {
    if (!resume) return [];
    return [...resume.sections].filter((s) => s.visible).sort((a, b) => a.order - b.order);
  }, [resume]);

  if (!resume) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="py-10 px-6 text-center space-y-4">
            <Alert className="border-red-200 bg-red-50 text-red-800">
              <AlertDescription>Resume not found. It may have been deleted.</AlertDescription>
            </Alert>
            <Button onClick={() => router.push("/dashboard")} className="w-full">
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const templates = getAllTemplates();
  const effectiveAppearance = getEffectiveAppearance(resume.appearance, resume.templateId);
  const docxSupported = isDocxSupported(resume.templateId);

  const handleExport = async (type: "pdf" | "docx") => {
    setExporting(type);
    try {
      if (type === "pdf") {
        const { downloadPdf } = await import("@/lib/export/pdf");
        await downloadPdf(resume);
      } else {
        const { downloadDocx } = await import("@/lib/export/docx");
        await downloadDocx(resume);
      }
      toast.add({ type: "success", title: `${type.toUpperCase()} downloaded` });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Export failed",
        description: error instanceof Error ? error.message : "Could not generate export.",
      });
    } finally {
      setExporting(null);
    }
  };

  const handleAddCustomSection = () => {
    const title = customSectionTitle.trim();
    if (!title) return;
    const id =
      (typeof crypto !== "undefined" && crypto.randomUUID?.()) ||
      Math.random().toString(36).slice(2);
    const newSection: CustomSection = {
      id,
      type: "custom",
      title,
      visible: true,
      order: resume.sections.length,
      entries: [],
    };
    addSection(resumeId, newSection);
    setCustomSectionTitle("");
    setCustomSectionOpen(false);
    setActiveTab("edit");
    setActiveSectionId(id);
    markSaved();
  };

  const handleJumpToSection = (sectionId?: string, sectionType?: SectionType) => {
    const target =
      (sectionId && resume.sections.find((s) => s.id === sectionId)) ||
      (sectionType && resume.sections.find((s) => s.type === sectionType));
    if (!target) return;

    if (!target.visible) {
      updateSection(resumeId, target.id, { visible: true });
    }
    setActiveTab("edit");
    setActiveSectionId(target.id);
    setTimeout(() => {
      document.getElementById(`section-${target.id}`)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-neutral-50">
        {/* Builder Header */}
        <header className="sticky top-16 z-30 bg-white border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16 gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => router.push("/dashboard")}
                  aria-label="Back to dashboard"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <div className="min-w-0">
                  <h1 className="text-base sm:text-lg font-semibold text-neutral-900 truncate">
                    {resume.name}
                  </h1>
                  <div className="flex items-center gap-2 text-xs text-neutral-500">
                    <Badge variant="outline" className="text-[10px]">
                      {getTemplateConfig(resume.templateId).name}
                    </Badge>
                    <Badge
                      variant={resume.atsScore && resume.atsScore > 0 ? "default" : "secondary"}
                      className="text-[10px]"
                    >
                      {resume.atsScore && resume.atsScore > 0
                        ? `ATS: ${resume.atsScore}%`
                        : "Not scored"}
                    </Badge>
                    <span className="hidden sm:inline">{completionPercentage}% complete</span>
                  </div>
                </div>
              </div>

              {/* Desktop tabs */}
              <div className="hidden lg:flex items-center gap-1 bg-neutral-100 rounded-lg p-1">
                {(
                  [
                    { id: "edit", label: "Edit", icon: <Settings className="h-4 w-4" /> },
                    { id: "preview", label: "Preview", icon: <Eye className="h-4 w-4" /> },
                    { id: "appearance", label: "Design", icon: <Palette className="h-4 w-4" /> },
                    { id: "ats", label: "ATS", icon: <Zap className="h-4 w-4" /> },
                  ] as const
                ).map((tab) => (
                  <Button
                    key={tab.id}
                    variant={activeTab === tab.id ? "default" : "ghost"}
                    size="sm"
                    className="gap-1.5 px-3"
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </Button>
                ))}
              </div>

              {/* Right actions */}
              <div className="flex items-center gap-2 shrink-0">
                <div
                  aria-live="polite"
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded bg-neutral-100 text-xs text-neutral-600"
                >
                  {saveStatus === "saving" && <Loader2 className="h-3 w-3 animate-spin text-blue-600" />}
                  {saveStatus === "saved" && <span className="text-green-700 font-medium">Saved</span>}
                  {saveStatus === "idle" && <span>Auto-save</span>}
                </div>

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="sm"
                        className="hidden md:flex items-center gap-1 text-neutral-600"
                        onClick={() => setClearSampleOpen(true)}
                      />
                    }
                  >
                    <Eraser className="h-4 w-4" />
                    <span className="hidden xl:inline">Clear Sample</span>
                  </TooltipTrigger>
                  <TooltipContent>Clear all fields to start fresh</TooltipContent>
                </Tooltip>

                <Button
                  variant="outline"
                  size="sm"
                  className="hidden sm:flex items-center gap-1.5"
                  disabled={exporting !== null}
                  onClick={() => handleExport("pdf")}
                >
                  {exporting === "pdf" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  PDF
                </Button>

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <span className="hidden sm:inline-flex">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-1.5"
                          disabled={!docxSupported || exporting !== null}
                          onClick={() => handleExport("docx")}
                        >
                          {exporting === "docx" ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Download className="h-4 w-4" />
                          )}
                          DOCX
                        </Button>
                      </span>
                    }
                  />
                  <TooltipContent>
                    {docxSupported
                      ? "Export DOCX"
                      : "DOCX is available for ATS-Friendly templates only"}
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8">
          <div className="lg:hidden mb-4">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="edit">Edit</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
                <TabsTrigger value="appearance">Design</TabsTrigger>
                <TabsTrigger value="ats">ATS</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="lg:grid lg:grid-cols-[260px_1fr_390px] lg:gap-6 items-start">
            <aside className="hidden lg:block lg:sticky lg:top-36">
              <BuilderSidebar
                resume={resume}
                activeSectionId={activeSectionId}
                onSectionClick={(sectionId) => {
                  setActiveTab("edit");
                  setActiveSectionId(sectionId);
                  setTimeout(() => {
                    document.getElementById(`section-${sectionId}`)?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }, 40);
                }}
                onReorder={handleReorderSections}
                onToggleVisibility={handleToggleVisibility}
                onRemove={handleRemoveSection}
                onAddSection={() => setCustomSectionOpen(true)}
                completionPercentage={completionPercentage}
                atsScore={resume.atsScore || 0}
              />
            </aside>

            <div className="min-w-0">
              {activeTab === "edit" && (
                <BuilderWizard
                  resume={resume}
                  visibleSections={visibleSections}
                  activeSectionId={activeSectionId}
                  onSelectSection={setActiveSectionId}
                  jobDescription={jobDescription}
                  onJobDescriptionChange={handleJDChange}
                  onSectionUpdate={handleSectionUpdate}
                  hasAIKey={hasAIKey}
                  activeProvider={activeProvider}
                />
              )}

              {activeTab === "preview" && (
                <BuilderPreview resume={resume} appearance={effectiveAppearance} />
              )}

              {activeTab === "appearance" && (
                <AppearancePanel
                  resume={resume}
                  appearance={resume.appearance}
                  effectiveAppearance={effectiveAppearance}
                  templates={templates}
                  onAppearanceChange={handleAppearanceUpdate}
                  onTemplateChange={handleTemplateChange}
                />
              )}

              {activeTab === "ats" && (
                <ATSPanel
                  resume={resume}
                  onRecalculate={() => {
                    refreshATSScore(resumeId);
                    toast.add({ type: "success", title: "ATS score updated" });
                  }}
                  onJumpToSection={handleJumpToSection}
                />
              )}
            </div>

            <aside className="hidden lg:block lg:sticky lg:top-36">
              {activeTab !== "preview" && (
                <BuilderPreview
                  resume={resume}
                  appearance={effectiveAppearance}
                  compact={true}
                />
              )}
            </aside>
          </div>
        </main>

        {/* Mobile bottom bar */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 p-3 z-30">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-1"
              onClick={() => setCustomSectionOpen(true)}
            >
              <Plus className="h-4 w-4" />
              Section
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 gap-1.5"
              disabled={!docxSupported || exporting !== null}
              onClick={() => handleExport("docx")}
            >
              <Download className="h-4 w-4" />
              DOCX
            </Button>
            <Button
              size="sm"
              className="flex-1 gap-1.5"
              disabled={exporting !== null}
              onClick={() => handleExport("pdf")}
            >
              {exporting === "pdf" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Export PDF
            </Button>
          </div>
        </div>

        {/* Add Custom Section Dialog */}
        <Dialog open={customSectionOpen} onOpenChange={setCustomSectionOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Custom Section</DialogTitle>
              <DialogDescription>
                Create a custom section such as Publications, Patents, Volunteering, or Open Source.
              </DialogDescription>
            </DialogHeader>
            <div className="py-2">
              <Label htmlFor="custom-section-title" className="block mb-2">
                Section Title
              </Label>
              <Input
                id="custom-section-title"
                value={customSectionTitle}
                onChange={(e) => setCustomSectionTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddCustomSection()}
                placeholder="e.g., Publications"
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCustomSectionOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddCustomSection} disabled={!customSectionTitle.trim()}>
                Add Section
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Clear Sample Data Confirmation */}
        <Dialog open={clearSampleOpen} onOpenChange={setClearSampleOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Clear Resume Content?</DialogTitle>
              <DialogDescription>
                This resets all sections and clears any sample data on this resume so you can start with a blank slate.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setClearSampleOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  clearSampleData(resumeId);
                  setClearSampleOpen(false);
                  toast.add({ type: "success", title: "Resume cleared" });
                }}
              >
                Clear All Fields
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}
