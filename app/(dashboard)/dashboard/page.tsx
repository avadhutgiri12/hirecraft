"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit, Copy, Trash2, MoreVertical, FileText, Zap, Download, CheckCircle, Settings, Cog, ChevronRight } from "lucide-react";
import { useResumeStore, selectResumes } from "@/lib/store/resumeStore";
import type { Section } from "@/lib/store/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TooltipProvider } from "@/components/ui/tooltip";
import { format } from "date-fns";
import { createSampleData } from "@/lib/constants/sampleData";
import { getEffectiveAppearance } from "@/lib/templates/definitions";
import { ClassicTemplate } from "@/components/templates/ClassicTemplate";
import { MinimalTemplate } from "@/components/templates/MinimalTemplate";
import { ModernTemplate } from "@/components/templates/ModernTemplate";
import { SidebarTemplate } from "@/components/templates/SidebarTemplate";
import { BoldHeaderTemplate } from "@/components/templates/BoldHeaderTemplate";
import { CreativeCleanTemplate } from "@/components/templates/CreativeCleanTemplate";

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

  const handleCreateResume = async (useSampleData = true) => {
    setCreating(true);
    try {
      const newId = createResume("Untitled Resume", useSampleData);
      if (useSampleData) {
        setTimeout(() => {
          const resume = useResumeStore.getState().resumes.find(r => r.id === newId);
          if (resume) {
            const sampleData = createSampleData(resume);
            useResumeStore.getState().updateResume(newId, sampleData);
          }
        }, 0);
      }
      setActiveResume(newId);
      router.push(`/builder/${newId}`);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = (id: string) => {
    setDeleteDialogOpen(id);
  };

  const confirmDelete = (id: string) => {
    deleteResume(id);
    setDeleteDialogOpen(null);
  };

  const handleRename = (id: string, name: string) => {
    setRenameDialogOpen({ id, name });
    setRenameInput(name);
  };

  const confirmRename = () => {
    if (renameDialogOpen) {
      renameResume(renameDialogOpen.id, renameInput);
      setRenameDialogOpen(null);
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

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    try {
      return format(new Date(dateStr), "MMM d, yyyy");
    } catch {
      return dateStr;
    }
  };

  const templateNames: Record<string, string> = {
    classic: "Classic",
    minimal: "Minimal",
    modern: "Modern",
    sidebar: "Sidebar",
    "bold-header": "Bold Header",
    "creative-clean": "Creative Clean",
  };

  const isATSFriendly = (templateId: string) => ["classic", "minimal", "modern"].includes(templateId);

  // Template component map for preview
  const templateComponents: Record<string, React.ComponentType<{ resume: any; appearance: any }>> = {
    classic: ClassicTemplate,
    minimal: MinimalTemplate,
    modern: ModernTemplate,
    sidebar: SidebarTemplate,
    "bold-header": BoldHeaderTemplate,
    "creative-clean": CreativeCleanTemplate,
  };

  return (
    <TooltipProvider>
      <div className="hc-container py-8 lg:py-12 space-y-8">
        {/* Header — plain, no card wrapper */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-accent-faint">
          <div>
            <h1 className="text-fluid-2xl font-bold text-ink tracking-tight">My Resumes</h1>
            <p className="text-fluid-sm text-ink-muted mt-1">
              Manage your resumes, track ATS scores, and export applications.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="ghost" size="pill-sm" onClick={() => router.push("/dashboard/settings")} className="gap-1.5">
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

        {/* Tips Panel — inline, not a card with icon badge */}
        <div className="bg-accent-light border border-accent-faint rounded-square p-4 lg:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-3">
              <Zap className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-ink">Quick Tips (No API Key Needed)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-ink-muted mt-2">
                  <span>Use action verbs: Built, Led, Improved, Reduced</span>
                  <span>Add numbers: Increased sales by 25%, Managed team of 5</span>
                  <span>Match keywords from job descriptions in Skills section</span>
                </div>
              </div>
            </div>
            <Button variant="ghost" size="pill-sm" onClick={() => router.push("/dashboard/settings")} className="gap-1.5 lg:ml-auto">
              <Settings className="h-4 w-4" />
              Add AI Key for More
            </Button>
          </div>
        </div>

        {/* Resume List — not a grid, a proper list with density */}
        {resumes.length === 0 ? (
          /* Empty State — real content, not an illustration */
          <Card variant="bordered" className="py-12 lg:py-16">
            <CardContent className="text-center max-w-md mx-auto">
              <FileText className="h-12 w-12 text-ink-faint mx-auto mb-4" />
              <h3 className="text-fluid-xl font-bold text-ink mb-2">No Resumes Yet</h3>
              <p className="text-ink-muted mb-6 leading-relaxed">
                Create your first resume with our guided wizard. Start with sample data to see how it looks, or begin with a blank slate.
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
            {resumes.map((resume, index) => {
              const completion = getCompletionPercentage(resume);
              const atsScore = resume.atsScore || 0;
              const templateName = templateNames[resume.templateId] || resume.templateId;
              const isExpanded = expandedResumeId === resume.id;
              const effectiveAppearance = getEffectiveAppearance(resume.appearance, resume.templateId as any);

              return (
                <ResumeRow
                  key={resume.id}
                  resume={resume}
                  templateName={templateName}
                  completion={completion}
                  atsScore={atsScore}
                  isATSFriendly={isATSFriendly(resume.templateId)}
                  effectiveAppearance={effectiveAppearance}
                  isExpanded={isExpanded}
                  onToggleExpand={() => setExpandedResumeId(isExpanded ? null : resume.id)}
                  onEdit={() => router.push(`/builder/${resume.id}`)}
                  onDuplicate={() => {
                    const newId = duplicateResume(resume.id);
                    router.push(`/builder/${newId}`);
                  }}
                  onRename={() => handleRename(resume.id, resume.name)}
                  onDelete={() => handleDelete(resume.id)}
                  index={index}
                />
              );
            })}
          </div>
        )}

        {/* Delete Confirmation Dialog */}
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
              <Button variant="destructive" onClick={() => deleteDialogOpen && confirmDelete(deleteDialogOpen)}>Delete</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Rename Dialog */}
        <Dialog open={!!renameDialogOpen} onOpenChange={(open) => !open && setRenameDialogOpen(null)}>
          <DialogContent className="rounded-square">
            <DialogHeader>
              <DialogTitle>Rename Resume</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <Label htmlFor="rename-input" className="block text-sm font-medium mb-2 text-ink">Resume Name</Label>
              <Input
                id="rename-input"
                value={renameInput}
                onChange={(e) => setRenameInput(e.target.value)}
                placeholder="Enter new name"
                autoFocus
                className="border-accent-faint"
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

/* ============================================================================
   RESUME ROW — List item with expandable preview, no hover shadows, no stat cards
   ============================================================================ */
interface ResumeRowProps {
  resume: { id: string; name: string; templateId: string; updatedAt: string; atsScore?: number; sections?: Section[] };
  templateName: string;
  completion: number;
  atsScore: number;
  isATSFriendly: boolean;
  effectiveAppearance: any;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onRename: () => void;
  onDelete: () => void;
  index: number;
}

function ResumeRow({
  resume,
  templateName,
  completion,
  atsScore,
  isATSFriendly,
  effectiveAppearance,
  isExpanded,
  onToggleExpand,
  onEdit,
  onDuplicate,
  onRename,
  onDelete,
  index,
}: ResumeRowProps) {
  return (
    <Card variant="sunken" className="motion-fade-up overflow-hidden" style={{ animationDelay: `${index * 60}ms` }}>
      <CardContent className="p-0">
        {/* Main row — always visible */}
        <button
          onClick={onToggleExpand}
          className="w-full flex items-center gap-4 p-4 lg:p-6 hover:bg-ground-elevated transition-fast text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ground"
          aria-expanded={isExpanded}
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h3 className="font-semibold text-ink truncate">{resume.name}</h3>
              <Badge variant={isATSFriendly ? "default" : "secondary"} className="text-xs rounded-square px-2 py-1 whitespace-nowrap">
                {templateName}
              </Badge>
              {atsScore > 0 && (
                <Badge variant="default" className="text-xs rounded-square px-2 py-1 whitespace-nowrap bg-accent-light text-accent border-accent-faint">
                  ATS: {atsScore}%
                </Badge>
              )}
              {atsScore === 0 && (
                <Badge variant="secondary" className="text-xs rounded-square px-2 py-1 whitespace-nowrap">
                  Not scored
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-4 mt-2 text-sm text-ink-muted">
              <span>Updated {format(new Date(resume.updatedAt), "MMM d, yyyy")}</span>
              <span className="flex items-center gap-1">
                <CheckCircle className="h-3 w-3 text-accent" />
                {completion}% complete
              </span>
            </div>
          </div>

          {/* Primary action — Edit */}
          <Button variant="pill" size="pill-sm" className="gap-1.5 shrink-0">
            Edit
            <ChevronRight className="h-3 w-3" />
          </Button>

          {/* Overflow menu */}
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="ghost" size="icon-sm" className="text-ink-muted hover:text-ink">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rounded-square border-accent-faint">
              <DropdownMenuItem onClick={onDuplicate} className="flex items-center gap-2 rounded-square">
                <Copy className="h-4 w-4" /> Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onRename} className="flex items-center gap-2 rounded-square">
                <FileText className="h-4 w-4" /> Rename
              </DropdownMenuItem>
              <DropdownMenuSeparator className="border-accent-faint" />
              <DropdownMenuItem onClick={onDelete} className="text-red-600 focus:text-red-600 flex items-center gap-2 rounded-square">
                <Trash2 className="h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </button>

        {/* Expanded preview — real resume render */}
        {isExpanded && (
          <div className="border-t border-accent-faint bg-ground-elevated animate-in slide-down-100 duration-200 ease-out">
            <div className="p-4 lg:p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium text-ink">Live Preview — {templateName} Template</h4>
                <div className="flex gap-2">
                  <Button variant="outline" size="pill-sm" onClick={onEdit} className="gap-1.5">
                    <Edit className="h-3 w-3" />
                    Open in Builder
                  </Button>
                  <Button variant="pill" size="pill-sm" onClick={onEdit} className="gap-1.5">
                    <FileText className="h-3 w-3" />
                    Edit
                  </Button>
                </div>
              </div>
              <div className="bg-neutral-100 rounded-square p-3 overflow-x-auto">
                <div className="bg-white shadow-card rounded-square" style={{ width: '794px', minHeight: '1122px' }}>
                  {templateComponents[resume.templateId] ? (
                    React.createElement(templateComponents[resume.templateId], { resume, appearance: effectiveAppearance })
                  ) : (
                    React.createElement(ClassicTemplate, { resume, appearance: effectiveAppearance })
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                <Button variant="outline" size="pill-sm" className="gap-1.5" disabled>
                  <Download className="h-3 w-3" />
                  Export PDF
                </Button>
                <Button variant="outline" size="pill-sm" className="gap-1.5" disabled={!isATSFriendly}>
                  <Download className="h-3 w-3" />
                  Export DOCX
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Need React for useState, format
import React, { useState } from "react";
import { CheckCircle } from "lucide-react";