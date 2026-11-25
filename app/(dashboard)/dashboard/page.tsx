"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit, Copy, Trash2, MoreVertical, FileText, Zap, Download, CheckCircle, Settings, Cog } from "lucide-react";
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

  const handleCreateResume = async (useSampleData = true) => {
    setCreating(true);
    try {
      const newId = createResume("Untitled Resume", useSampleData);
      if (useSampleData) {
        // Apply sample data after creation
        setTimeout(() => {
          const resume = useResumeStore.getState().resumes.find(r => r.id === newId);
          if (resume) {
            const sampleData = createSampleData(resume);
            useResumeStore.getState().updateResume(newId, sampleData);
          }
        }, 0);
      }
      setActiveResume(newId);
      // Navigate to builder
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

  return (
    <TooltipProvider>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">My Resumes</h1>
            <p className="text-neutral-600 mt-1">
              Manage your resumes, track ATS scores, and export applications.
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => router.push("/dashboard/settings")}>
              <Cog className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button variant="outline" onClick={() => handleCreateResume(false)}>
              <Plus className="h-4 w-4 mr-2" />
              Blank Resume
            </Button>
            <Button onClick={() => handleCreateResume(true)} disabled={creating}>
              <Plus className="h-4 w-4 mr-2" />
              {creating ? "Creating..." : "Create with Sample Data"}
            </Button>
          </div>
        </div>

        {/* AI/ATS Tips Card */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Zap className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-neutral-900 mb-2">Quick Tips (No API Key Needed)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-neutral-700">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span>Use action verbs: Built, Led, Improved, Reduced</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span>Add numbers: Increased sales by 25%, Managed team of 5</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span>Match keywords from job descriptions in Skills section</span>
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard/settings")}>
                <Settings className="h-4 w-4 mr-1" />
                Add AI Key for More
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Resume Grid */}
        {resumes.length === 0 ? (
          /* Empty State */
          <Card className="border-dashed border-neutral-300 bg-neutral-50/50">
            <CardContent className="py-16 px-8 text-center">
              <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <FileText className="h-8 w-8 text-neutral-400" />
              </div>
              <h3 className="text-xl font-semibold text-neutral-900 mb-2">No Resumes Yet</h3>
              <p className="text-neutral-600 mb-6 max-w-md mx-auto">
                Create your first resume with our guided wizard. Start with sample data to see how it looks, or begin with a blank slate.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button onClick={() => handleCreateResume(true)} size="lg">
                  <Plus className="h-4 w-4 mr-2" />
                  Create with Sample Data
                </Button>
                <Button variant="outline" onClick={() => handleCreateResume(false)} size="lg">
                  Start Blank
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {resumes.map((resume) => {
              const completion = getCompletionPercentage(resume);
              const atsScore = resume.atsScore || 0;
              const templateName = resume.templateId.charAt(0).toUpperCase() + resume.templateId.slice(1).replace("-", " ");

              return (
                <Card key={resume.id} className="relative hover:shadow-lg transition-shadow group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-neutral-900 truncate pr-4">{resume.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-xs">
                            {templateName}
                          </Badge>
                          <Badge variant={atsScore > 0 ? "default" : "secondary"} className="text-xs">
                            {atsScore > 0 ? `ATS: ${atsScore}%` : "Not scored"}
                          </Badge>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger>
                          <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => router.push(`/builder/${resume.id}`)}
                            className="flex items-center gap-2"
                          >
                            <Edit className="h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            const newId = duplicateResume(resume.id);
                            router.push(`/builder/${newId}`);
                          }} className="flex items-center gap-2">
                            <Copy className="h-4 w-4" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleRename(resume.id, resume.name)} className="flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Rename
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDelete(resume.id)}
                            className="text-red-600 focus:text-red-600 flex items-center gap-2"
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div className="p-3 bg-neutral-50 rounded-lg">
                        <div className="text-2xl font-bold text-neutral-900">{atsScore || "-"}</div>
                        <div className="text-xs text-neutral-500">ATS Score</div>
                      </div>
                      <div className="p-3 bg-neutral-50 rounded-lg">
                        <div className="text-2xl font-bold text-neutral-900">{completion}%</div>
                        <div className="text-xs text-neutral-500">Complete</div>
                      </div>
                      <div className="p-3 bg-neutral-50 rounded-lg">
                        <div className="text-sm font-medium text-neutral-900">{formatDate(resume.updatedAt)}</div>
                        <div className="text-xs text-neutral-500">Updated</div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      <Button className="flex-1" variant="default" onClick={() => router.push(`/builder/${resume.id}`)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button className="flex-1" variant="outline" onClick={() => {
                        // TODO: Implement PDF export
                        alert("PDF export coming soon");
                      }}>
                        <Download className="h-4 w-4 mr-2" />
                        PDF
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog open={!!deleteDialogOpen} onOpenChange={(open) => !open && setDeleteDialogOpen(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Resume</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this resume? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(null)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={() => deleteDialogOpen && confirmDelete(deleteDialogOpen)}>
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Rename Dialog */}
        <Dialog open={!!renameDialogOpen} onOpenChange={(open) => !open && setRenameDialogOpen(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rename Resume</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <Label htmlFor="rename-input" className="block text-sm font-medium mb-2">
                Resume Name
              </Label>
              <Input
                id="rename-input"
                value={renameInput}
                onChange={(e) => setRenameInput(e.target.value)}
                placeholder="Enter new name"
                autoFocus
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setRenameDialogOpen(null)}>
                Cancel
              </Button>
              <Button onClick={confirmRename} disabled={!renameInput.trim()}>
                Save
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  );
}