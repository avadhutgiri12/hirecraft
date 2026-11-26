"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Edit,
  Copy,
  Trash2,
  MoreVertical,
  FileText,
  Zap,
  Download,
  CheckCircle,
  Settings,
  Cog,
  ChevronRight,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { useResumeStore, selectResumes } from "@/lib/store/resumeStore";
import type {
  AppearanceSettings,
  Resume,
  Section,
  TemplateId,
  TemplateLayoutConfig,
} from "@/lib/store/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TooltipProvider } from "@/components/ui/tooltip";
import { toast } from "@/components/ui/toast";
import { format } from "date-fns";
import { getEffectiveAppearance, isATSFriendly } from "@/lib/templates/definitions";
import { ClassicTemplate } from "@/components/templates/ClassicTemplate";
import { MinimalTemplate } from "@/components/templates/MinimalTemplate";
import { ModernTemplate } from "@/components/templates/ModernTemplate";
import { SidebarTemplate } from "@/components/templates/SidebarTemplate";
import { BoldHeaderTemplate } from "@/components/templates/BoldHeaderTemplate";
import { CreativeCleanTemplate } from "@/components/templates/CreativeCleanTemplate";

type TemplateComponentType = React.ComponentType<{
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
}>;

const templateComponents: Record<TemplateId, TemplateComponentType> = {
  classic: ClassicTemplate,
  minimal: MinimalTemplate,
  modern: ModernTemplate,
  sidebar: SidebarTemplate,
  "bold-header": BoldHeaderTemplate,
  "creative-clean": CreativeCleanTemplate,
};

const templateNames: Record<TemplateId, string> = {
  classic: "Classic",
  minimal: "Minimal",
  modern: "Modern",
  sidebar: "Sidebar",
  "bold-header": "Bold Header",
  "creative-clean": "Creative Clean",
};

export default function DashboardPage() {
  const router = useRouter();
  const resumes = useResumeStore(selectResumes);
  const createResume = useResumeStore((state) => state.createResume);
  const deleteResume = useResumeStore((state) => state.deleteResume);
  const duplicateResume = useResumeStore((state) => state.duplicateResume);
  const renameResume = useResumeStore((state) => state.renameResume);
  const setActiveResume = useResumeStore((state) => state.setActiveResume);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState<string | null>(null);
  const [renameDialogOpen, setRenameDialogOpen] = useState<{ id: string; name: string } | null>(null);
  const [renameInput, setRenameInput] = useState("");
  const [creating, setCreating] = useState(false);
  const [expandedResumeId, setExpandedResumeId] = useState<string | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);

  const handleCreateResume = (useSampleData = true) => {
    setCreating(true);
    try {
      const newId = createResume("Untitled Resume", useSampleData);
      setActiveResume(newId);
      router.push(`/builder/${newId}`);
    } finally {
      setCreating(false);
    }
  };

  const confirmDelete = (id: string) => {
    deleteResume(id);
    setDeleteDialogOpen(null);
    toast.add({ type: "success", title: "Resume deleted" });
  };

  const handleRename = (id: string, name: string) => {
    setRenameDialogOpen({ id, name });
    setRenameInput(name);
  };

  const confirmRename = () => {
    if (renameDialogOpen && renameInput.trim()) {
      renameResume(renameDialogOpen.id, renameInput.trim());
      setRenameDialogOpen(null);
      toast.add({ type: "success", title: "Resume renamed" });
    }
  };

  const handleExport = async (resume: Resume, type: "pdf" | "docx") => {
    setExportingId(`${resume.id}:${type}`);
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
        description: error instanceof Error ? error.message : "Could not generate file.",
      });
    } finally {
      setExportingId(null);
    }
  };

  const getCompletionPercentage = (resume: { sections?: Section[] }) => {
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
  };

  return (
    <TooltipProvider>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-neutral-200">
          <div>
            <h1 className="text-3xl font-bold text-ink tracking-tight">My Resumes</h1>
            <p className="text-sm text-ink-muted mt-1">
              Manage your resumes, track ATS scores, and export applications.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="ghost" size="pill-sm" onClick={() => router.push("/settings")} className="gap-1.5">
              <Cog className="h-4 w-4" />
              Settings
            </Button>
            <Button variant="outline" size="pill-sm" onClick={() => handleCreateResume(false)} className="gap-1.5">
              <Plus className="h-4 w-4" />
              Blank Resume
            </Button>
            <Button variant="pill" size="pill-sm" onClick={() => handleCreateResume(true)} disabled={creating} className="gap-1.5">
              <Plus className="h-4 w-4" />
              {creating ? "Creating..." : "Create with Sample Data"}
            </Button>
          </div>
        </div>

        <div className="bg-accent-light border border-accent-faint rounded-square p-4 lg:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-3">
              <Zap className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-ink">Quick ATS Tips (No API Key Needed)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-ink-muted mt-2">
                  <span>Start bullets with strong action verbs: Built, Led, Reduced</span>
                  <span>Quantify impact: Improved API latency by 40%, 500+ users</span>
                  <span>Paste a target job description in Builder to match keywords</span>
                </div>
              </div>
            </div>
            <Button variant="ghost" size="pill-sm" onClick={() => router.push("/settings")} className="gap-1.5 shrink-0">
              <Settings className="h-4 w-4" />
              Configure AI Key
            </Button>
          </div>
        </div>

        {resumes.length === 0 ? (
          <Card variant="bordered" className="py-12 lg:py-16">
            <CardContent className="text-center max-w-md mx-auto">
              <FileText className="h-12 w-12 text-ink-faint mx-auto mb-4" />
              <h3 className="text-xl font-bold text-ink mb-2">No Resumes Yet</h3>
              <p className="text-ink-muted mb-6 leading-relaxed">
                Create your first resume with our guided builder. Start with realistic fresher sample data or begin from scratch.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button variant="pill" size="pill-lg" onClick={() => handleCreateResume(true)} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create with Sample Data
                </Button>
                <Button variant="outline" size="pill-lg" onClick={() => handleCreateResume(false)} className="gap-2">
                  Start Blank
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {resumes.map((resume) => {
              const completion = getCompletionPercentage(resume);
              const atsScore = resume.atsScore || 0;
              const templateName = templateNames[resume.templateId] || resume.templateId;
              const isExpanded = expandedResumeId === resume.id;
              const effectiveAppearance = getEffectiveAppearance(resume.appearance, resume.templateId);

              return (
                <ResumeRow
                  key={resume.id}
                  resume={resume}
                  templateName={templateName}
                  completion={completion}
                  atsScore={atsScore}
                  atsFriendly={isATSFriendly(resume.templateId)}
                  effectiveAppearance={effectiveAppearance}
                  isExpanded={isExpanded}
                  exportingId={exportingId}
                  onToggleExpand={() => setExpandedResumeId(isExpanded ? null : resume.id)}
                  onEdit={() => router.push(`/builder/${resume.id}`)}
                  onDuplicate={() => {
                    const newId = duplicateResume(resume.id);
                    if (newId) router.push(`/builder/${newId}`);
                  }}
                  onRename={() => handleRename(resume.id, resume.name)}
                  onDelete={() => setDeleteDialogOpen(resume.id)}
                  onExport={(type) => handleExport(resume, type)}
                />
              );
            })}
          </div>
        )}

        <Dialog open={!!deleteDialogOpen} onOpenChange={(open) => !open && setDeleteDialogOpen(null)}>
          <DialogContent className="rounded-square">
            <DialogHeader>
              <DialogTitle>Delete Resume</DialogTitle>
              <DialogDescription className="text-ink-muted">
                Are you sure you want to delete this resume? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="border-t border-accent-faint">
              <Button variant="outline" onClick={() => setDeleteDialogOpen(null)}>Cancel</Button>
              <Button variant="destructive" onClick={() => deleteDialogOpen && confirmDelete(deleteDialogOpen)}>
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={!!renameDialogOpen} onOpenChange={(open) => !open && setRenameDialogOpen(null)}>
          <DialogContent className="rounded-square">
            <DialogHeader>
              <DialogTitle>Rename Resume</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <Label htmlFor="rename-input" className="block text-sm font-medium mb-2 text-ink">
                Resume Name
              </Label>
              <Input
                id="rename-input"
                value={renameInput}
                onChange={(e) => setRenameInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && confirmRename()}
                placeholder="Enter new name"
                autoFocus
              />
            </div>
            <DialogFooter className="border-t border-accent-faint">
              <Button variant="outline" onClick={() => setRenameDialogOpen(null)}>Cancel</Button>
              <Button onClick={confirmRename} disabled={!renameInput.trim()}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}

interface ResumeRowProps {
  resume: Resume;
  templateName: string;
  completion: number;
  atsScore: number;
  atsFriendly: boolean;
  effectiveAppearance: AppearanceSettings & { layout: TemplateLayoutConfig };
  isExpanded: boolean;
  exportingId: string | null;
  onToggleExpand: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onRename: () => void;
  onDelete: () => void;
  onExport: (type: "pdf" | "docx") => void;
}

function ResumeRow({
  resume,
  templateName,
  completion,
  atsScore,
  atsFriendly,
  effectiveAppearance,
  isExpanded,
  exportingId,
  onToggleExpand,
  onEdit,
  onDuplicate,
  onRename,
  onDelete,
  onExport,
}: ResumeRowProps) {
  const PreviewTemplate = templateComponents[resume.templateId] || ClassicTemplate;
  const formattedUpdated = (() => {
    try {
      return format(new Date(resume.updatedAt), "MMM d, yyyy");
    } catch {
      return resume.updatedAt;
    }
  })();

  return (
    <Card variant="bordered" className="p-0 overflow-hidden">
      <CardContent className="p-0">
        <div className="flex items-center gap-3 p-4 lg:p-5 hover:bg-neutral-50 transition-fast">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={isExpanded}
            className="flex-1 min-w-0 flex items-start gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            <ChevronDown
              className={`h-5 w-5 text-ink-muted shrink-0 mt-0.5 transition-transform ${isExpanded ? "rotate-180" : ""}`}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-base text-ink truncate">{resume.name}</h3>
                <Badge variant={atsFriendly ? "default" : "secondary"} className="text-xs rounded-square">
                  {templateName} · {atsFriendly ? "ATS-Friendly" : "Designer"}
                </Badge>
                {atsScore > 0 ? (
                  <Badge variant="outline" className="text-xs rounded-square bg-accent-light text-accent border-accent-faint">
                    ATS: {atsScore}%
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs rounded-square">Not scored</Badge>
                )}
              </div>
              <div className="flex items-center gap-4 mt-1.5 text-xs text-ink-muted">
                <span>Updated {formattedUpdated}</span>
                <span className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3 text-accent" />
                  {completion}% complete
                </span>
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <Button variant="pill" size="pill-sm" className="gap-1.5" onClick={onEdit}>
              Edit
              <ChevronRight className="h-3 w-3" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-ink-muted hover:text-ink"
                    aria-label={`More actions for ${resume.name}`}
                  />
                }
              >
                <MoreVertical className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-square border-accent-faint">
                <DropdownMenuItem onClick={() => onExport("pdf")} className="flex items-center gap-2">
                  <Download className="h-4 w-4" /> Export PDF
                </DropdownMenuItem>
                {atsFriendly && (
                  <DropdownMenuItem onClick={() => onExport("docx")} className="flex items-center gap-2">
                    <Download className="h-4 w-4" /> Export DOCX
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={onDuplicate} className="flex items-center gap-2">
                  <Copy className="h-4 w-4" /> Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onRename} className="flex items-center gap-2">
                  <FileText className="h-4 w-4" /> Rename
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onDelete}
                  className="text-red-600 focus:text-red-600 flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {isExpanded && (
          <div className="border-t border-neutral-200 bg-neutral-50 p-4 lg:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h4 className="font-medium text-ink">Live Preview — {templateName} Template</h4>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="pill-sm"
                  className="gap-1.5"
                  disabled={exportingId === `${resume.id}:pdf`}
                  onClick={() => onExport("pdf")}
                >
                  {exportingId === `${resume.id}:pdf` ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  Export PDF
                </Button>
                <Button
                  variant="outline"
                  size="pill-sm"
                  className="gap-1.5"
                  disabled={!atsFriendly || exportingId === `${resume.id}:docx`}
                  title={atsFriendly ? "Export editable DOCX" : "DOCX is available for ATS-Friendly templates only"}
                  onClick={() => onExport("docx")}
                >
                  {exportingId === `${resume.id}:docx` ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  Export DOCX
                </Button>
                <Button variant="pill" size="pill-sm" onClick={onEdit} className="gap-1.5">
                  <Edit className="h-3.5 w-3.5" />
                  Open in Builder
                </Button>
              </div>
            </div>
            <div className="bg-neutral-200/70 rounded p-4 overflow-x-auto">
              <div className="bg-white shadow-card mx-auto" style={{ width: "794px", minHeight: "1122px" }}>
                <PreviewTemplate resume={resume} appearance={effectiveAppearance} />
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
