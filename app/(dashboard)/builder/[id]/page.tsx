"use client";

export const dynamic = 'force-dynamic';

import { useEffect, useState, useCallback, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Save, Download, Zap, Settings, X, Loader2, Eye, EyeOff } from "lucide-react";
import { useResumeStore, selectResumeById } from "@/lib/store/resumeStore";
import { useAIStore, selectActiveProvider } from "@/lib/store/aiSettingsStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils/cn";
import type { Resume, Section, TemplateId, AppearanceSettings } from "@/lib/store/types";
import { getAllTemplates, getTemplateConfig, isATSFriendly } from "@/lib/templates/definitions";
import { getEffectiveAppearance } from "@/lib/templates/definitions";
import { BuilderSidebar } from "@/components/builder/BuilderSidebar";
import { BuilderPreview } from "@/components/builder/BuilderPreview";
import { BuilderWizard } from "@/components/builder/BuilderWizard";
import { AppearancePanel } from "@/components/builder/AppearancePanel";
import { SectionEditor } from "@/components/builder/SectionEditor";
import { downloadPdf } from "@/lib/export/pdf";
import { downloadDocx, isDocxSupported } from "@/lib/export/docx";

export default function BuilderPage() {
  const params = useParams();
  const router = useRouter();
  const resumeId = params.id as string;

  const resume = useResumeStore(selectResumeById(resumeId));
  const updateResume = useResumeStore((state) => state.updateResume);
  const updateSection = useResumeStore((state) => state.updateSection);
  const addSection = useResumeStore((state) => state.addSection);
  const removeSection = useResumeStore((state) => state.removeSection);
  const reorderSections = useResumeStore((state) => state.reorderSections);
  const updateAppearance = useResumeStore((state) => state.updateAppearance);
  const setTemplate = useResumeStore((state) => state.setTemplate);
  const setJobDescription = useResumeStore((state) => state.setJobDescription);
  const setATSScore = useResumeStore((state) => state.setATSScore);

  const activeProvider = useAIStore(selectActiveProvider);
  const hasAIKey = !!activeProvider?.apiKey;

  const [activeTab, setActiveTab] = useState<"edit" | "preview" | "appearance" | "ats">("edit");
  const [mobileView, setMobileView] = useState<"wizard" | "preview">("wizard");
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "idle">("idle");
  const [showAppearance, setShowAppearance] = useState(false);
  const [showATS, setShowATS] = useState(false);
  const [jobDescription, setJobDescriptionState] = useState(resume?.jobDescription || "");
  const [atsScore, setAtsScore] = useState(resume?.atsScore || 0);
  const [atsBreakdown, setAtsBreakdown] = useState<Record<string, number>>(resume?.atsBreakdown || {});

  // Debounced autosave
  const saveTimeoutRef = useMemo(() => ({ current: null as NodeJS.Timeout | null }), []);

  const triggerAutosave = useCallback((updates: Partial<Resume>) => {
    if (!resume) return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    setSaveStatus("saving");
    setIsSaving(true);
    saveTimeoutRef.current = setTimeout(() => {
      updateResume(resumeId, updates);
      setSaveStatus("saved");
      setIsSaving(false);
      setTimeout(() => setSaveStatus("idle"), 2000);
    }, 500);
  }, [resume, resumeId, updateResume]);

  // Handle section updates with autosave
  const handleSectionUpdate = useCallback((sectionId: string, updates: Partial<Section>) => {
    if (!resume) return;
    updateSection(resumeId, sectionId, updates);
    triggerAutosave({ updatedAt: new Date().toISOString() });
  }, [resume, resumeId, updateSection, triggerAutosave]);

  // Handle appearance updates
  const handleAppearanceUpdate = useCallback((appearance: Partial<AppearanceSettings>) => {
    if (!resume) return;
    updateAppearance(resumeId, appearance);
    triggerAutosave({ updatedAt: new Date().toISOString() });
  }, [resume, resumeId, updateAppearance, triggerAutosave]);

  // Handle template change
  const handleTemplateChange = useCallback((templateId: string) => {
    if (!resume) return;
    setTemplate(resumeId, templateId as TemplateId);
    triggerAutosave({ updatedAt: new Date().toISOString() });
  }, [resume, resumeId, setTemplate, triggerAutosave]) as (templateId: string) => void;

  // Handle JD update
  const handleJDChange = useCallback((jd: string) => {
    setJobDescriptionState(jd);
    setJobDescription(resumeId, jd);
  }, [resumeId, setJobDescription]);

  // Handle ATS score calculation (placeholder - will be implemented in Phase 6)
  const calculateATS = useCallback(() => {
    // TODO: Implement in Phase 6
    const score = 75; // Placeholder
    const breakdown = {
      contact: 15,
      sections: 20,
      summary: 10,
      bullets: 15,
      skills: 10,
      length: 5,
      formatting: 10,
      keywords: 10,
    };
    setAtsScore(score);
    setAtsBreakdown(breakdown);
    setATSScore(resumeId, score, breakdown);
  }, [resumeId, setATSScore]);

  // Handler for section reordering
  const handleReorderSections = useCallback((sectionIds: string[]) => {
    if (!resume) return;
    reorderSections(resumeId, sectionIds);
    triggerAutosave({ updatedAt: new Date().toISOString() });
  }, [resume, resumeId, reorderSections, triggerAutosave]);

  // Handler for toggling section visibility
  const handleToggleVisibility = useCallback((sectionId: string, visible: boolean) => {
    if (!resume) return;
    updateSection(resumeId, sectionId, { visible });
    triggerAutosave({ updatedAt: new Date().toISOString() });
  }, [resume, resumeId, updateSection, triggerAutosave]);

  // Handler for removing section
  const handleRemoveSection = useCallback((sectionId: string) => {
    if (!resume) return;
    removeSection(resumeId, sectionId);
    triggerAutosave({ updatedAt: new Date().toISOString() });
  }, [resume, resumeId, removeSection, triggerAutosave]);

  // Handler for entry reordering
  const handleReorderEntries = useCallback((sectionId: string, entryIds: string[]) => {
    if (!resume) return;
    // The store function handles this - we need to add it or use updateSection
    // For now, we'll use updateSection with the reordered entries
    const section = resume.sections.find((s) => s.id === sectionId);
    // Check if section has entries array
    if (section && "entries" in section) {
      const entries = section.entries as any[]; // Cast to any[] since we know it's an array
      if (Array.isArray(entries)) {
        const reorderedEntries = entryIds
          .map((id) => entries.find((e) => e.id === id))
          .filter((e): e is any => e !== undefined);
        updateSection(resumeId, sectionId, { entries: reorderedEntries });
        triggerAutosave({ updatedAt: new Date().toISOString() });
      }
    }
  }, [resume, resumeId, updateSection, triggerAutosave]);

  // Check if resume exists
  if (!resume) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="py-12 px-8 text-center">
            <Alert className="border-red-200 bg-red-50 text-red-800 mb-4">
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
  const completionPercentage = useMemo(() => {
    let filled = 0;
    let total = 0;
    resume.sections?.forEach((section) => {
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
  }, [resume.sections]);

  const visibleSections = resume.sections.filter((s) => s.visible).sort((a, b) => a.order - b.order);

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-neutral-50">
        {/* Top Bar */}
        <header className="sticky top-0 z-40 bg-white border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Left: Back + Title */}
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard")} className="lg:hidden">
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <div>
                  <h1 className="text-lg font-semibold text-neutral-900 truncate max-w-xs sm:max-w-md lg:max-w-lg">{resume.name}</h1>
                  <div className="flex items-center gap-2 text-xs text-neutral-500 mt-0.5">
                    <Badge variant="outline" className="text-[10px]">
                      {getTemplateConfig(resume.templateId).name}
                    </Badge>
                    <span className="hidden sm:inline">•</span>
                    <Badge variant={atsScore > 0 ? "default" : "secondary"} className="text-[10px]">
                      {atsScore > 0 ? `ATS: ${atsScore}%` : "Not scored"}
                    </Badge>
                    <span className="hidden sm:inline">•</span>
                    <span>{completionPercentage}% complete</span>
                  </div>
                </div>
              </div>

              {/* Center: Desktop tabs */}
              <div className="hidden lg:flex items-center gap-1 bg-neutral-100 rounded-lg p-1">
                {[
                  { id: "edit", label: "Edit", icon: <Settings className="h-4 w-4" /> },
                  { id: "preview", label: "Preview", icon: <Eye className="h-4 w-4" /> },
                  { id: "appearance", label: "Design", icon: <Zap className="h-4 w-4" /> },
                  { id: "ats", label: "ATS", icon: <Zap className="h-4 w-4" /> },
                ].map((tab) => (
                  <Tooltip key={tab.id}>
                    <TooltipTrigger>
                      <Button
                        variant={activeTab === tab.id ? "default" : "ghost"}
                        size="sm"
                        className="gap-1.5 px-3 py-1.5"
                        onClick={() => setActiveTab(tab.id as typeof activeTab)}
                      >
                        {tab.icon} <span className="hidden sm:inline">{tab.label}</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{tab.label}</TooltipContent>
                  </Tooltip>
                ))}
              </div>

              {/* Right: Actions */}
              <div className="flex items-center gap-2">
                {/* Save indicator */}
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-50 text-xs text-neutral-600">
                  {saveStatus === "saving" && <Loader2 className="h-3 w-3 animate-spin text-blue-600" />}
                  {saveStatus === "saved" && <span className="text-green-600">Saved</span>}
                  {saveStatus === "idle" && <span>Auto-save</span>}
                </div>

                {/* Mobile view toggle */}
                <div className="lg:hidden flex items-center gap-1 bg-neutral-100 rounded-lg p-1">
                  <Button
                    variant={mobileView === "wizard" ? "default" : "ghost"}
                    size="sm"
                    className="px-3"
                    onClick={() => setMobileView("wizard")}
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={mobileView === "preview" ? "default" : "ghost"}
                    size="sm"
                    className="px-3"
                    onClick={() => setMobileView("preview")}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>

                {/* Export buttons */}
                <Tooltip>
                  <TooltipTrigger>
                    <Button variant="outline" size="sm" className="hidden sm:flex items-center gap-1.5" onClick={() => downloadPdf(resume)}>
                      <Download className="h-4 w-4" />
                      PDF
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Export PDF</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger>
                    <Button variant="outline" size="sm" className="hidden sm:flex items-center gap-1.5" disabled={!isDocxSupported(resume.templateId)} onClick={() => downloadDocx(resume)}>
                      <Download className="h-4 w-4" />
                      DOCX
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{isDocxSupported(resume.templateId) ? "Export DOCX" : "DOCX only for ATS-friendly templates"}</TooltipContent>
                </Tooltip>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Mobile tabs */}
          <div className="lg:hidden mb-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="edit"><Settings className="h-4 w-4 mr-1" />Edit</TabsTrigger>
                <TabsTrigger value="preview"><Eye className="h-4 w-4 mr-1" />Preview</TabsTrigger>
                <TabsTrigger value="appearance"><Zap className="h-4 w-4 mr-1" />Design</TabsTrigger>
                <TabsTrigger value="ats"><Zap className="h-4 w-4 mr-1" />ATS</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Desktop: 3-column layout (Sidebar | Wizard | Preview) | Mobile: Tabs */}
          <div className="lg:grid lg:grid-cols-[280px_1fr_380px] lg:gap-6">
            {/* Left Sidebar - Section Navigation */}
            <aside className="lg:block hidden lg:sticky lg:top-20 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
              <BuilderSidebar
                resume={resume}
                visibleSections={visibleSections}
                activeTab={activeTab}
                onSectionClick={(sectionId) => {
                  // Scroll to section in wizard
                  const el = document.getElementById(`section-${sectionId}`);
                  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                onReorder={handleReorderSections}
                onToggleVisibility={handleToggleVisibility}
                onRemove={handleRemoveSection}
                onAddSection={() => {
                  // TODO: Add custom section dialog
                }}
                completionPercentage={completionPercentage}
                atsScore={atsScore}
              />
            </aside>

            {/* Center: Wizard / Preview / Appearance / ATS */}
            <div className="lg:col-span-1">
              {activeTab === "edit" && (
                <BuilderWizard
                  resume={resume}
                  visibleSections={visibleSections}
                  jobDescription={jobDescription}
                  onJobDescriptionChange={handleJDChange}
                  onSectionUpdate={handleSectionUpdate}
                  onAddEntry={(sectionId, entry) => {
                    // Handled by SectionEditor
                  }}
                  onRemoveEntry={(sectionId, entryId) => {
                    // Handled by SectionEditor
                  }}
                  onReorderEntries={handleReorderEntries}
                  hasAIKey={hasAIKey}
                  activeProvider={activeProvider}
                />
              )}

              {activeTab === "preview" && (
                <BuilderPreview
                  resume={resume}
                  appearance={effectiveAppearance}
                />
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
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Zap className="h-5 w-5 text-blue-600" />
                        ATS Score
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-center py-8">
                        <div className="text-6xl font-bold text-blue-600">{atsScore}%</div>
                        <p className="text-neutral-500 mt-2">Overall ATS Compatibility</p>
                        <Button variant="outline" onClick={calculateATS} className="mt-4">
                          Recalculate
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Category Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {Object.entries(atsBreakdown).map(([category, score]) => (
                          <div key={category} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span className="capitalize">{category.replace("_", " ")}</span>
                              <span className="font-medium">{score}%</span>
                            </div>
                            <div className="h-2 bg-neutral-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-600 rounded-full transition-all"
                                style={{ width: `${score}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-blue-200 bg-blue-50">
                    <CardContent className="pt-6">
                      <Alert className="border-blue-200 bg-blue-50 text-blue-800">
                        <AlertDescription className="flex items-start gap-2">
                          <Zap className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          <div>
                            <strong>Rule-based scoring (Phase 6):</strong> Full ATS analysis with keyword
                            extraction, bullet quality checks, and prioritized fixes coming in Phase 6.
                          </div>
                        </AlertDescription>
                      </Alert>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>

            {/* Right: Live Preview (Desktop only) */}
            <aside className="lg:block hidden lg:sticky lg:top-20 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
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
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 p-4 safe-area-bottom">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <Button variant="outline" className="flex-1" onClick={() => router.push("/dashboard")}>
              <ChevronLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Button className="flex-1" onClick={() => downloadPdf(resume)}>
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}