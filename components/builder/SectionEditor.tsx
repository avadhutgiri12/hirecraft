"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  Trash2,
  Plus,
  Copy,
  Sparkles,
  Loader2,
  Check,
  X,
  RotateCcw,
  Pencil,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAIStore, selectActiveProvider } from "@/lib/store/aiSettingsStore";
import { generateSummaryWithAI, rewriteBulletWithAI } from "@/lib/ai";
import type {
  AchievementEntry,
  CertificationEntry,
  CustomEntry,
  EducationEntry,
  EntryBasedSection,
  ExperienceEntry,
  ExtracurricularEntry,
  LanguageEntry,
  PersonalSection as PersonalSectionType,
  ProjectEntry,
  Resume,
  ResumeEntry,
  Section,
  SectionType,
  SkillsSection as SkillsSectionType,
  SummarySection as SummarySectionType,
} from "@/lib/store/types";

interface SectionEditorProps {
  section: Section;
  resume: Resume;
  onUpdate: (sectionId: string, updates: Partial<Section>) => void;
  hasAIKey: boolean;
  jobDescription: string;
}

const generateId = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID?.()) ||
  Math.random().toString(36).slice(2);

function isPersonalSection(section: Section): section is PersonalSectionType {
  return section.type === "personal";
}
function isSummarySection(section: Section): section is SummarySectionType {
  return section.type === "summary";
}
function isSkillsSection(section: Section): section is SkillsSectionType {
  return section.type === "skills";
}
function hasEntries(section: Section): section is EntryBasedSection {
  return "entries" in section && Array.isArray(section.entries);
}

function createBlankEntry(type: EntryBasedSection["type"]): ResumeEntry {
  const id = generateId();
  switch (type) {
    case "education":
      return {
        id,
        institution: "",
        degree: "",
        field: "",
        startDate: "",
        endDate: "",
        isPresent: false,
        cgpa: "",
        percentage: "",
        useCgpa: true,
        location: "",
        coursework: "",
        honors: "",
      } satisfies EducationEntry;
    case "experience":
      return {
        id,
        role: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        isPresent: false,
        bullets: [""],
      } satisfies ExperienceEntry;
    case "projects":
      return {
        id,
        name: "",
        techStack: [],
        link: "",
        startDate: "",
        endDate: "",
        bullets: [""],
      } satisfies ProjectEntry;
    case "certifications":
      return {
        id,
        name: "",
        issuer: "",
        date: "",
        link: "",
      } satisfies CertificationEntry;
    case "achievements":
      return {
        id,
        title: "",
        description: "",
        date: "",
      } satisfies AchievementEntry;
    case "languages":
      return {
        id,
        language: "",
        proficiency: "",
      } satisfies LanguageEntry;
    case "extracurriculars":
      return {
        id,
        role: "",
        organization: "",
        startDate: "",
        endDate: "",
        description: "",
      } satisfies ExtracurricularEntry;
    case "custom":
      return {
        id,
        title: "",
        description: "",
        startDate: "",
        endDate: "",
      } satisfies CustomEntry;
  }
}

function getEntryTitleLabel(sectionType: SectionType, entry: ResumeEntry, index: number): string {
  switch (sectionType) {
    case "education": {
      const e = entry as EducationEntry;
      return e.institution || e.degree || `Education ${index + 1}`;
    }
    case "experience": {
      const e = entry as ExperienceEntry;
      return e.role || e.company || `Experience ${index + 1}`;
    }
    case "projects": {
      const e = entry as ProjectEntry;
      return e.name || `Project ${index + 1}`;
    }
    case "certifications": {
      const e = entry as CertificationEntry;
      return e.name || `Certification ${index + 1}`;
    }
    case "achievements": {
      const e = entry as AchievementEntry;
      return e.title || `Achievement ${index + 1}`;
    }
    case "languages": {
      const e = entry as LanguageEntry;
      return e.language || `Language ${index + 1}`;
    }
    case "extracurriculars": {
      const e = entry as ExtracurricularEntry;
      return e.role || e.organization || `Activity ${index + 1}`;
    }
    case "custom": {
      const e = entry as CustomEntry;
      return e.title || `Entry ${index + 1}`;
    }
    default:
      return `Entry ${index + 1}`;
  }
}

function getEntrySubtitleLabel(sectionType: SectionType, entry: ResumeEntry): string {
  switch (sectionType) {
    case "education": {
      const e = entry as EducationEntry;
      return [e.degree, e.field].filter(Boolean).join(" in ");
    }
    case "experience": {
      const e = entry as ExperienceEntry;
      return e.company || "";
    }
    case "certifications": {
      const e = entry as CertificationEntry;
      return e.issuer || "";
    }
    case "languages": {
      const e = entry as LanguageEntry;
      return e.proficiency || "";
    }
    case "extracurriculars": {
      const e = entry as ExtracurricularEntry;
      return e.organization || "";
    }
    default:
      return "";
  }
}

function EditableSectionTitle({
  section,
  onUpdate,
}: {
  section: Section;
  onUpdate: (sectionId: string, updates: Partial<Section>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(section.title);

  if (section.type === "personal") {
    return <span>{section.title}</span>;
  }

  if (editing) {
    return (
      <div className="flex items-center gap-1.5">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && draft.trim()) {
              onUpdate(section.id, { title: draft.trim() });
              setEditing(false);
            } else if (e.key === "Escape") {
              setDraft(section.title);
              setEditing(false);
            }
          }}
          className="h-7 text-sm font-semibold w-48"
          autoFocus
        />
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          onClick={() => {
            if (draft.trim()) onUpdate(section.id, { title: draft.trim() });
            setEditing(false);
          }}
          aria-label="Save section title"
        >
          <Check className="h-3.5 w-3.5" />
        </Button>
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <span>{section.title}</span>
      <button
        type="button"
        onClick={() => {
          setDraft(section.title);
          setEditing(true);
        }}
        className="text-neutral-400 hover:text-neutral-700 p-0.5 rounded"
        aria-label={`Rename ${section.title} section`}
      >
        <Pencil className="h-3 w-3" />
      </button>
    </span>
  );
}

function NoKeyAlert({ onClose }: { onClose: () => void }) {
  return (
    <Alert className="border-blue-200 bg-blue-50 text-blue-900 mt-3">
      <AlertDescription className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span>Add your API key in Settings to use AI.</span>
        <div className="flex items-center gap-2">
          <Link href="/settings">
            <Button size="sm" variant="outline" className="bg-white">
              Open Settings
            </Button>
          </Link>
          <Button size="sm" variant="ghost" onClick={onClose}>
            Dismiss
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
}

function PersonalSection({
  section,
  onUpdate,
}: {
  section: PersonalSectionType;
  onUpdate: (sectionId: string, updates: Partial<Section>) => void;
}) {
  return (
    <Card className="border-neutral-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            Personal Information
            <Badge variant="outline" className="text-xs">Required</Badge>
          </CardTitle>
          <Tooltip>
            <TooltipTrigger
              render={
                <span className="inline-flex items-center gap-1 text-xs text-neutral-500 cursor-help">
                  <Info className="h-3.5 w-3.5" />
                  Why no photo / DOB?
                </span>
              }
            />
            <TooltipContent className="max-w-xs">
              ATS parsers and modern hiring guidelines recommend omitting photos, date of birth, marital status, and father&apos;s name to prevent parsing errors and bias.
            </TooltipContent>
          </Tooltip>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor={`personal-fullName-${section.id}`}>Full Name *</Label>
            <Input
              id={`personal-fullName-${section.id}`}
              value={section.fullName || ""}
              onChange={(e) => onUpdate(section.id, { fullName: e.target.value })}
              placeholder="Priya Sharma"
              autoComplete="name"
            />
          </div>
          <div>
            <Label htmlFor={`personal-headline-${section.id}`}>Target Role / Headline</Label>
            <Input
              id={`personal-headline-${section.id}`}
              value={section.headline || ""}
              onChange={(e) => onUpdate(section.id, { headline: e.target.value })}
              placeholder="Software Developer | B.Tech CSE"
            />
          </div>
          <div>
            <Label htmlFor={`personal-email-${section.id}`}>Email *</Label>
            <Input
              id={`personal-email-${section.id}`}
              type="email"
              value={section.email || ""}
              onChange={(e) => onUpdate(section.id, { email: e.target.value })}
              placeholder="priya.sharma@email.com"
              autoComplete="email"
            />
          </div>
          <div>
            <Label htmlFor={`personal-phone-${section.id}`}>Phone</Label>
            <Input
              id={`personal-phone-${section.id}`}
              type="tel"
              value={section.phone || ""}
              onChange={(e) => onUpdate(section.id, { phone: e.target.value })}
              placeholder="+91 98765 43210"
              autoComplete="tel"
            />
          </div>
          <div>
            <Label htmlFor={`personal-location-${section.id}`}>City, State</Label>
            <Input
              id={`personal-location-${section.id}`}
              value={section.location || ""}
              onChange={(e) => onUpdate(section.id, { location: e.target.value })}
              placeholder="Bangalore, Karnataka"
            />
          </div>
          <div>
            <Label htmlFor={`personal-linkedin-${section.id}`}>LinkedIn</Label>
            <Input
              id={`personal-linkedin-${section.id}`}
              value={section.linkedin || ""}
              onChange={(e) => onUpdate(section.id, { linkedin: e.target.value })}
              placeholder="linkedin.com/in/priyasharma"
            />
          </div>
          <div>
            <Label htmlFor={`personal-github-${section.id}`}>GitHub</Label>
            <Input
              id={`personal-github-${section.id}`}
              value={section.github || ""}
              onChange={(e) => onUpdate(section.id, { github: e.target.value })}
              placeholder="github.com/priyasharma"
            />
          </div>
          <div>
            <Label htmlFor={`personal-portfolio-${section.id}`}>Portfolio / Website</Label>
            <Input
              id={`personal-portfolio-${section.id}`}
              value={section.portfolio || ""}
              onChange={(e) => onUpdate(section.id, { portfolio: e.target.value })}
              placeholder="priyasharma.dev"
            />
          </div>
        </div>

        <div>
          <Label className="block text-sm font-medium mb-2">Other Links</Label>
          <div className="space-y-2">
            {(section.otherLinks || []).map((link, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  placeholder="Label (e.g., LeetCode, Behance)"
                  value={link.label || ""}
                  onChange={(e) => {
                    const newLinks = [...(section.otherLinks || [])];
                    newLinks[i] = { ...newLinks[i], label: e.target.value };
                    onUpdate(section.id, { otherLinks: newLinks });
                  }}
                  className="flex-1"
                />
                <Input
                  placeholder="URL"
                  value={link.url || ""}
                  onChange={(e) => {
                    const newLinks = [...(section.otherLinks || [])];
                    newLinks[i] = { ...newLinks[i], url: e.target.value };
                    onUpdate(section.id, { otherLinks: newLinks });
                  }}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remove link"
                  onClick={() => {
                    const newLinks = (section.otherLinks || []).filter((_, idx) => idx !== i);
                    onUpdate(section.id, { otherLinks: newLinks });
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onUpdate(section.id, {
                  otherLinks: [...(section.otherLinks || []), { label: "", url: "" }],
                });
              }}
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Add Link
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function SummarySection({
  section,
  resume,
  onUpdate,
  hasAIKey,
}: {
  section: SummarySectionType;
  resume: Resume;
  onUpdate: (sectionId: string, updates: Partial<Section>) => void;
  hasAIKey: boolean;
}) {
  const activeProvider = useAIStore(selectActiveProvider);
  const [showPanel, setShowPanel] = useState(false);
  const [noKeyWarning, setNoKeyWarning] = useState(false);
  const [targetRole, setTargetRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const runGenerate = async () => {
    if (!hasAIKey || !activeProvider) {
      setNoKeyWarning(true);
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    try {
      const text = await generateSummaryWithAI(activeProvider, resume, targetRole, {
        signal: controller.signal,
      });
      setSuggestion(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate summary.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-neutral-200">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg">
            <EditableSectionTitle section={section} onUpdate={onUpdate} />
          </CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => {
              if (!hasAIKey) {
                setNoKeyWarning(true);
              } else {
                setShowPanel((prev) => !prev);
              }
            }}
          >
            <Sparkles className="h-4 w-4 text-blue-600" />
            AI Summary
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Label htmlFor={`summary-text-${section.id}`} className="sr-only">
          Professional Summary
        </Label>
        <Textarea
          id={`summary-text-${section.id}`}
          value={section.content || ""}
          onChange={(e) => onUpdate(section.id, { content: e.target.value })}
          placeholder="Write 2–3 concise sentences highlighting your core skills, projects/internships, and target role..."
          className="min-h-[100px]"
          rows={4}
        />
        <p className="text-xs text-neutral-500 mt-2">
          Aim for 2–3 sentences (~120–400 characters) grounded in your real projects and skills.
        </p>

        {noKeyWarning && !hasAIKey && <NoKeyAlert onClose={() => setNoKeyWarning(false)} />}

        {showPanel && hasAIKey && (
          <div className="mt-3 p-3.5 bg-blue-50 border border-blue-200 rounded-lg space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="Optional target role (e.g., Frontend Intern, SDE-1)"
                className="bg-white flex-1"
              />
              <div className="flex gap-2">
                <Button type="button" size="sm" onClick={runGenerate} disabled={loading}>
                  {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                  {suggestion ? "Regenerate" : "Generate"}
                </Button>
                {loading && (
                  <Button type="button" size="sm" variant="ghost" onClick={() => abortRef.current?.abort()}>
                    Cancel
                  </Button>
                )}
              </div>
            </div>

            {error && <p className="text-xs text-red-700">{error}</p>}

            {suggestion && (
              <div className="bg-white p-3 rounded border border-blue-200 space-y-2">
                <p className="text-xs font-medium text-blue-900">AI Suggestion (review before accepting):</p>
                <p className="text-sm text-neutral-800">{suggestion}</p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      onUpdate(section.id, { content: suggestion });
                      setSuggestion(null);
                      setShowPanel(false);
                    }}
                    className="gap-1"
                  >
                    <Check className="h-3.5 w-3.5" /> Accept
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={runGenerate} disabled={loading} className="gap-1">
                    <RotateCcw className="h-3.5 w-3.5" /> Regenerate
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setSuggestion(null)} className="gap-1">
                    <X className="h-3.5 w-3.5" /> Reject
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SkillsSection({
  section,
  onUpdate,
}: {
  section: SkillsSectionType;
  onUpdate: (sectionId: string, updates: Partial<Section>) => void;
}) {
  const [expandedGroupId, setExpandedGroupId] = useState<string | null>(
    section.groups?.[0]?.id || null
  );
  const [skillInputs, setSkillInputs] = useState<Record<string, string>>({});

  const addSkill = (groupId: string) => {
    const raw = (skillInputs[groupId] || "").trim();
    if (!raw) return;
    const additions = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const groups = (section.groups || []).map((g) => {
      if (g.id !== groupId) return g;
      const existing = new Set(g.skills.map((s) => s.toLowerCase()));
      const merged = [...g.skills];
      for (const item of additions) {
        if (!existing.has(item.toLowerCase())) {
          merged.push(item);
          existing.add(item.toLowerCase());
        }
      }
      return { ...g, skills: merged };
    });

    onUpdate(section.id, { groups });
    setSkillInputs((prev) => ({ ...prev, [groupId]: "" }));
  };

  const removeSkill = (groupId: string, skillIndex: number) => {
    const groups = (section.groups || []).map((g) =>
      g.id === groupId
        ? { ...g, skills: g.skills.filter((_, i) => i !== skillIndex) }
        : g
    );
    onUpdate(section.id, { groups });
  };

  const addGroup = () => {
    const newGroup = { id: generateId(), name: "New Skill Category", skills: [] as string[] };
    onUpdate(section.id, { groups: [...(section.groups || []), newGroup] });
    setExpandedGroupId(newGroup.id);
  };

  return (
    <Card className="border-neutral-200">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">
          <EditableSectionTitle section={section} onUpdate={onUpdate} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {(section.groups || []).map((group) => {
          const isOpen = expandedGroupId === group.id;
          return (
            <div key={group.id} className="border rounded-lg p-3.5 bg-neutral-50 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Input
                  value={group.name}
                  onChange={(e) => {
                    const groups = (section.groups || []).map((g) =>
                      g.id === group.id ? { ...g, name: e.target.value } : g
                    );
                    onUpdate(section.id, { groups });
                  }}
                  placeholder="Category (e.g., Languages, Frameworks)"
                  className="bg-white flex-1"
                />
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setExpandedGroupId(isOpen ? null : group.id)}
                    aria-label={isOpen ? "Collapse skill group" : "Expand skill group"}
                  >
                    {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="text-red-600"
                    onClick={() => {
                      const groups = (section.groups || []).filter((g) => g.id !== group.id);
                      onUpdate(section.id, { groups });
                    }}
                    aria-label={`Remove ${group.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {group.skills?.map((skill, i) => (
                  <Badge key={`${skill}-${i}`} variant="secondary" className="gap-1 pr-1">
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => removeSkill(group.id, i)}
                      className="hover:text-red-600 px-1 rounded"
                      aria-label={`Remove ${skill}`}
                    >
                      ×
                    </button>
                  </Badge>
                ))}
              </div>

              {isOpen && (
                <div className="flex gap-2">
                  <Input
                    value={skillInputs[group.id] || ""}
                    onChange={(e) =>
                      setSkillInputs((prev) => ({ ...prev, [group.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSkill(group.id);
                      }
                    }}
                    placeholder="Add skill or comma-separated list (e.g., React, TypeScript)"
                    className="bg-white flex-1"
                  />
                  <Button type="button" size="sm" onClick={() => addSkill(group.id)}>
                    Add
                  </Button>
                </div>
              )}
            </div>
          );
        })}
        <Button type="button" variant="outline" size="sm" onClick={addGroup}>
          <Plus className="h-4 w-4 mr-1.5" />
          Add Skill Group
        </Button>
      </CardContent>
    </Card>
  );
}

function BulletRow({
  bullet,
  bulletIndex,
  sectionTitle,
  entryTitle,
  jobDescription,
  hasAIKey,
  onChange,
  onRemove,
}: {
  bullet: string;
  bulletIndex: number;
  sectionTitle: string;
  entryTitle: string;
  jobDescription: string;
  hasAIKey: boolean;
  onChange: (val: string) => void;
  onRemove: () => void;
}) {
  const activeProvider = useAIStore(selectActiveProvider);
  const [aiOpen, setAiOpen] = useState(false);
  const [noKeyWarning, setNoKeyWarning] = useState(false);
  const [instruction, setInstruction] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [tip, setTip] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const runRewrite = async () => {
    if (!hasAIKey || !activeProvider) {
      setNoKeyWarning(true);
      return;
    }
    if (!bullet.trim()) {
      setError("Write a draft bullet first before asking AI to rewrite it.");
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    try {
      const res = await rewriteBulletWithAI(
        activeProvider,
        bullet,
        instruction,
        { sectionTitle, entryTitle, jobDescription },
        { signal: controller.signal }
      );
      setSuggestion(res.improved);
      setTip(res.tip);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to rewrite bullet.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2 items-start">
        <Textarea
          value={bullet}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Start with an action verb (Built, Optimized, Led...) and add numbers if you can"
          className="flex-1 min-h-[54px] bg-white"
          rows={2}
          aria-label={`Bullet point ${bulletIndex + 1}`}
        />
        <div className="flex flex-col gap-1 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 px-2 text-xs gap-1"
            onClick={() => {
              if (!hasAIKey) {
                setNoKeyWarning(true);
              } else {
                setAiOpen((prev) => !prev);
              }
            }}
          >
            <Sparkles className="h-3 w-3 text-blue-600" />
            AI
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="h-7 w-full text-red-600"
            onClick={onRemove}
            aria-label={`Remove bullet ${bulletIndex + 1}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {noKeyWarning && !hasAIKey && <NoKeyAlert onClose={() => setNoKeyWarning(false)} />}

      {aiOpen && hasAIKey && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder='Optional instruction (e.g., "make it shorter", "more impact")'
              className="bg-white flex-1 h-8 text-xs"
            />
            <div className="flex gap-1.5">
              <Button type="button" size="sm" className="h-8 text-xs" onClick={runRewrite} disabled={loading}>
                {loading && <Loader2 className="h-3 w-3 animate-spin mr-1" />}
                {suggestion ? "Regenerate" : "Rewrite"}
              </Button>
              {loading && (
                <Button type="button" size="sm" variant="ghost" className="h-8 text-xs" onClick={() => abortRef.current?.abort()}>
                  Cancel
                </Button>
              )}
              <Button type="button" size="sm" variant="ghost" className="h-8 text-xs" onClick={() => setAiOpen(false)}>
                Close
              </Button>
            </div>
          </div>
          {error && <p className="text-xs text-red-700">{error}</p>}
          {suggestion && (
            <div className="bg-white p-2.5 rounded border border-blue-200 space-y-2">
              <p className="text-sm text-neutral-900">{suggestion}</p>
              {tip && <p className="text-xs text-neutral-500">{tip}</p>}
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  className="h-7 text-xs gap-1"
                  onClick={() => {
                    onChange(suggestion);
                    setSuggestion(null);
                    setAiOpen(false);
                  }}
                >
                  <Check className="h-3 w-3" /> Accept
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs gap-1"
                  onClick={runRewrite}
                  disabled={loading}
                >
                  <RotateCcw className="h-3 w-3" /> Regenerate
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs gap-1"
                  onClick={() => setSuggestion(null)}
                >
                  <X className="h-3 w-3" /> Reject
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EntryBasedSectionEditor({
  section,
  onUpdate,
  hasAIKey,
  jobDescription,
}: {
  section: EntryBasedSection;
  onUpdate: (sectionId: string, updates: Partial<Section>) => void;
  hasAIKey: boolean;
  jobDescription: string;
}) {
  const entries = section.entries || [];
  const [expandedEntries, setExpandedEntries] = useState<Record<string, boolean>>({});

  const updateEntries = (nextEntries: ResumeEntry[]) => {
    onUpdate(section.id, { entries: nextEntries } as Partial<Section>);
  };

  const patchEntry = (index: number, patch: Partial<ResumeEntry>) => {
    const next = entries.map((item, i) => (i === index ? ({ ...item, ...patch } as ResumeEntry) : item));
    updateEntries(next);
  };

  const moveEntry = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= entries.length) return;
    const copy = [...entries];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    updateEntries(copy);
  };

  return (
    <Card className="border-neutral-200">
      <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <EditableSectionTitle section={section} onUpdate={onUpdate} />
          <Badge variant="outline" className="text-xs">{entries.length}</Badge>
        </CardTitle>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            const newEntry = createBlankEntry(section.type);
            updateEntries([...entries, newEntry]);
            setExpandedEntries((prev) => ({ ...prev, [newEntry.id]: true }));
          }}
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Add Entry
        </Button>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <div className="text-center py-6 text-sm text-neutral-500 border border-dashed rounded-lg">
            No entries yet. Click &quot;Add Entry&quot; to get started.
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry, index) => {
              const isExpanded = expandedEntries[entry.id] ?? index === 0;
              const titleLabel = getEntryTitleLabel(section.type, entry, index);
              const subLabel = getEntrySubtitleLabel(section.type, entry);

              return (
                <div key={entry.id} className="border rounded-lg overflow-hidden bg-white">
                  <div className="flex items-center justify-between gap-2 p-3 hover:bg-neutral-50">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedEntries((prev) => ({ ...prev, [entry.id]: !isExpanded }))
                      }
                      className="flex-1 min-w-0 flex items-center gap-2 text-left focus:outline-none"
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-neutral-500 shrink-0" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-neutral-500 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-neutral-900 truncate">{titleLabel}</p>
                        {subLabel && <p className="text-xs text-neutral-500 truncate">{subLabel}</p>}
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={index === 0}
                        onClick={() => moveEntry(index, -1)}
                        aria-label="Move entry up"
                      >
                        <ChevronUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={index === entries.length - 1}
                        onClick={() => moveEntry(index, 1)}
                        aria-label="Move entry down"
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => updateEntries([...entries, { ...entry, id: generateId() }])}
                        aria-label="Duplicate entry"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="text-red-600"
                        onClick={() => {
                          if (confirm("Delete this entry?")) {
                            updateEntries(entries.filter((_, i) => i !== index));
                          }
                        }}
                        aria-label="Delete entry"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="p-4 border-t bg-neutral-50 space-y-4">
                      <EntryFields section={section} entry={entry} index={index} patchEntry={patchEntry} />

                      {(section.type === "experience" || section.type === "projects") && (
                        <div>
                          <Label className="block mb-2">Bullet Points</Label>
                          <div className="space-y-2">
                            {(("bullets" in entry ? entry.bullets : []) || []).map((bullet, bi) => (
                              <BulletRow
                                key={bi}
                                bullet={bullet}
                                bulletIndex={bi}
                                sectionTitle={section.title}
                                entryTitle={titleLabel}
                                jobDescription={jobDescription}
                                hasAIKey={hasAIKey}
                                onChange={(val) => {
                                  const existing = "bullets" in entry ? entry.bullets : [];
                                  const nextBullets = [...existing];
                                  nextBullets[bi] = val;
                                  patchEntry(index, { bullets: nextBullets });
                                }}
                                onRemove={() => {
                                  const existing = "bullets" in entry ? entry.bullets : [];
                                  patchEntry(index, {
                                    bullets: existing.filter((_, i) => i !== bi),
                                  });
                                }}
                              />
                            ))}
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const existing = "bullets" in entry ? entry.bullets : [];
                                patchEntry(index, { bullets: [...existing, ""] });
                              }}
                            >
                              <Plus className="h-4 w-4 mr-1.5" />
                              Add Bullet
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function EntryFields({
  section,
  entry,
  index,
  patchEntry,
}: {
  section: EntryBasedSection;
  entry: ResumeEntry;
  index: number;
  patchEntry: (index: number, patch: Partial<ResumeEntry>) => void;
}) {
  if (section.type === "education") {
    const e = entry as EducationEntry;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <Label>Institution *</Label>
          <Input
            className="bg-white"
            value={e.institution || ""}
            onChange={(ev) => patchEntry(index, { institution: ev.target.value })}
            placeholder="Indian Institute of Technology, Delhi"
          />
        </div>
        <div>
          <Label>Degree *</Label>
          <Input
            className="bg-white"
            value={e.degree || ""}
            onChange={(ev) => patchEntry(index, { degree: ev.target.value })}
            placeholder="B.Tech"
          />
        </div>
        <div>
          <Label>Field of Study</Label>
          <Input
            className="bg-white"
            value={e.field || ""}
            onChange={(ev) => patchEntry(index, { field: ev.target.value })}
            placeholder="Computer Science and Engineering"
          />
        </div>
        <div>
          <Label>Location</Label>
          <Input
            className="bg-white"
            value={e.location || ""}
            onChange={(ev) => patchEntry(index, { location: ev.target.value })}
            placeholder="New Delhi, India"
          />
        </div>
        <div>
          <Label>Start Date</Label>
          <Input
            className="bg-white"
            type="month"
            value={e.startDate || ""}
            onChange={(ev) => patchEntry(index, { startDate: ev.target.value })}
          />
        </div>
        <div>
          <Label>End Date</Label>
          <Input
            className="bg-white"
            type="month"
            disabled={!!e.isPresent}
            value={e.endDate || ""}
            onChange={(ev) => patchEntry(index, { endDate: ev.target.value })}
          />
        </div>
        <div className="sm:col-span-2 flex items-center gap-2">
          <input
            type="checkbox"
            id={`edu-present-${e.id}`}
            className="h-4 w-4 rounded border-neutral-300"
            checked={!!e.isPresent}
            onChange={(ev) => patchEntry(index, { isPresent: ev.target.checked })}
          />
          <Label htmlFor={`edu-present-${e.id}`} className="cursor-pointer font-normal">
            Currently studying here
          </Label>
        </div>
        <div className="sm:col-span-2 space-y-2">
          <div className="flex items-center justify-between">
            <Label>Score Format</Label>
            <div className="inline-flex rounded border border-neutral-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => patchEntry(index, { useCgpa: true })}
                className={`px-2.5 py-0.5 text-xs rounded ${
                  e.useCgpa !== false ? "bg-blue-600 text-white" : "text-neutral-600"
                }`}
              >
                CGPA
              </button>
              <button
                type="button"
                onClick={() => patchEntry(index, { useCgpa: false })}
                className={`px-2.5 py-0.5 text-xs rounded ${
                  e.useCgpa === false ? "bg-blue-600 text-white" : "text-neutral-600"
                }`}
              >
                Percentage
              </button>
            </div>
          </div>
          {e.useCgpa !== false ? (
            <Input
              className="bg-white"
              placeholder="CGPA (e.g., 8.7 / 10)"
              value={e.cgpa || ""}
              onChange={(ev) => patchEntry(index, { cgpa: ev.target.value, useCgpa: true })}
            />
          ) : (
            <Input
              className="bg-white"
              placeholder="Percentage (e.g., 94.2%)"
              value={e.percentage || ""}
              onChange={(ev) => patchEntry(index, { percentage: ev.target.value, useCgpa: false })}
            />
          )}
        </div>
        <div className="sm:col-span-2">
          <Label>Relevant Coursework</Label>
          <Textarea
            className="bg-white"
            value={e.coursework || ""}
            onChange={(ev) => patchEntry(index, { coursework: ev.target.value })}
            placeholder="Data Structures, Algorithms, Operating Systems, DBMS..."
            rows={2}
          />
        </div>
        <div className="sm:col-span-2">
          <Label>Honors &amp; Awards</Label>
          <Textarea
            className="bg-white"
            value={e.honors || ""}
            onChange={(ev) => patchEntry(index, { honors: ev.target.value })}
            placeholder="Dean's List, Merit Scholarship..."
            rows={2}
          />
        </div>
      </div>
    );
  }

  if (section.type === "experience") {
    const e = entry as ExperienceEntry;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <Label>Role *</Label>
          <Input
            className="bg-white"
            value={e.role || ""}
            onChange={(ev) => patchEntry(index, { role: ev.target.value })}
            placeholder="Software Development Intern"
          />
        </div>
        <div>
          <Label>Company *</Label>
          <Input
            className="bg-white"
            value={e.company || ""}
            onChange={(ev) => patchEntry(index, { company: ev.target.value })}
            placeholder="Microsoft India"
          />
        </div>
        <div>
          <Label>Location</Label>
          <Input
            className="bg-white"
            value={e.location || ""}
            onChange={(ev) => patchEntry(index, { location: ev.target.value })}
            placeholder="Hyderabad (Remote)"
          />
        </div>
        <div>
          <Label>Start Date</Label>
          <Input
            className="bg-white"
            type="month"
            value={e.startDate || ""}
            onChange={(ev) => patchEntry(index, { startDate: ev.target.value })}
          />
        </div>
        <div>
          <Label>End Date</Label>
          <Input
            className="bg-white"
            type="month"
            disabled={!!e.isPresent}
            value={e.endDate || ""}
            onChange={(ev) => patchEntry(index, { endDate: ev.target.value })}
          />
        </div>
        <div className="flex items-center gap-2 pt-6">
          <input
            type="checkbox"
            id={`exp-present-${e.id}`}
            className="h-4 w-4 rounded border-neutral-300"
            checked={!!e.isPresent}
            onChange={(ev) => patchEntry(index, { isPresent: ev.target.checked })}
          />
          <Label htmlFor={`exp-present-${e.id}`} className="cursor-pointer font-normal">
            Currently working here (Present)
          </Label>
        </div>
      </div>
    );
  }

  if (section.type === "projects") {
    const e = entry as ProjectEntry;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <Label>Project Name *</Label>
          <Input
            className="bg-white"
            value={e.name || ""}
            onChange={(ev) => patchEntry(index, { name: ev.target.value })}
            placeholder="TaskFlow — Project Management App"
          />
        </div>
        <div>
          <Label>Link</Label>
          <Input
            className="bg-white"
            value={e.link || ""}
            onChange={(ev) => patchEntry(index, { link: ev.target.value })}
            placeholder="github.com/user/project"
          />
        </div>
        <div>
          <Label>Start Date</Label>
          <Input
            className="bg-white"
            type="month"
            value={e.startDate || ""}
            onChange={(ev) => patchEntry(index, { startDate: ev.target.value })}
          />
        </div>
        <div>
          <Label>End Date</Label>
          <Input
            className="bg-white"
            type="month"
            value={e.endDate || ""}
            onChange={(ev) => patchEntry(index, { endDate: ev.target.value })}
          />
        </div>
        <div className="sm:col-span-2">
          <Label>Tech Stack (comma-separated)</Label>
          <Input
            className="bg-white"
            value={(e.techStack || []).join(", ")}
            onChange={(ev) =>
              patchEntry(index, {
                techStack: ev.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            placeholder="React, Node.js, PostgreSQL, TypeScript"
          />
        </div>
      </div>
    );
  }

  if (section.type === "certifications") {
    const e = entry as CertificationEntry;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <Label>Certification Name *</Label>
          <Input
            className="bg-white"
            value={e.name || ""}
            onChange={(ev) => patchEntry(index, { name: ev.target.value })}
            placeholder="AWS Certified Cloud Practitioner"
          />
        </div>
        <div>
          <Label>Issuer *</Label>
          <Input
            className="bg-white"
            value={e.issuer || ""}
            onChange={(ev) => patchEntry(index, { issuer: ev.target.value })}
            placeholder="Amazon Web Services"
          />
        </div>
        <div>
          <Label>Date</Label>
          <Input
            className="bg-white"
            type="month"
            value={e.date || ""}
            onChange={(ev) => patchEntry(index, { date: ev.target.value })}
          />
        </div>
        <div>
          <Label>Verification Link</Label>
          <Input
            className="bg-white"
            value={e.link || ""}
            onChange={(ev) => patchEntry(index, { link: ev.target.value })}
            placeholder="credly.com/badges/..."
          />
        </div>
      </div>
    );
  }

  if (section.type === "achievements") {
    const e = entry as AchievementEntry;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <Label>Title *</Label>
          <Input
            className="bg-white"
            value={e.title || ""}
            onChange={(ev) => patchEntry(index, { title: ev.target.value })}
            placeholder="Winner — Smart India Hackathon 2025"
          />
        </div>
        <div>
          <Label>Date</Label>
          <Input
            className="bg-white"
            type="month"
            value={e.date || ""}
            onChange={(ev) => patchEntry(index, { date: ev.target.value })}
          />
        </div>
        <div className="sm:col-span-2">
          <Label>Description</Label>
          <Textarea
            className="bg-white"
            value={e.description || ""}
            onChange={(ev) => patchEntry(index, { description: ev.target.value })}
            placeholder="Brief impact and context..."
            rows={2}
          />
        </div>
      </div>
    );
  }

  if (section.type === "languages") {
    const e = entry as LanguageEntry;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <Label>Language *</Label>
          <Input
            className="bg-white"
            value={e.language || ""}
            onChange={(ev) => patchEntry(index, { language: ev.target.value })}
            placeholder="English"
          />
        </div>
        <div>
          <Label>Proficiency *</Label>
          <Input
            className="bg-white"
            value={e.proficiency || ""}
            onChange={(ev) => patchEntry(index, { proficiency: ev.target.value })}
            placeholder="Native / Professional Working Proficiency"
          />
        </div>
      </div>
    );
  }

  if (section.type === "extracurriculars") {
    const e = entry as ExtracurricularEntry;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <Label>Role *</Label>
          <Input
            className="bg-white"
            value={e.role || ""}
            onChange={(ev) => patchEntry(index, { role: ev.target.value })}
            placeholder="Technical Lead"
          />
        </div>
        <div>
          <Label>Organization *</Label>
          <Input
            className="bg-white"
            value={e.organization || ""}
            onChange={(ev) => patchEntry(index, { organization: ev.target.value })}
            placeholder="College Coding Club"
          />
        </div>
        <div>
          <Label>Start Date</Label>
          <Input
            className="bg-white"
            type="month"
            value={e.startDate || ""}
            onChange={(ev) => patchEntry(index, { startDate: ev.target.value })}
          />
        </div>
        <div>
          <Label>End Date</Label>
          <Input
            className="bg-white"
            type="month"
            value={e.endDate || ""}
            onChange={(ev) => patchEntry(index, { endDate: ev.target.value })}
          />
        </div>
        <div className="sm:col-span-2">
          <Label>Description</Label>
          <Textarea
            className="bg-white"
            value={e.description || ""}
            onChange={(ev) => patchEntry(index, { description: ev.target.value })}
            placeholder="Key responsibilities and outcomes..."
            rows={2}
          />
        </div>
      </div>
    );
  }

  const e = entry as CustomEntry;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="sm:col-span-2">
        <Label>Title *</Label>
        <Input
          className="bg-white"
          value={e.title || ""}
          onChange={(ev) => patchEntry(index, { title: ev.target.value })}
          placeholder="Entry title (e.g., Publication, Volunteer Role)"
        />
      </div>
      <div>
        <Label>Start Date</Label>
        <Input
          className="bg-white"
          type="month"
          value={e.startDate || ""}
          onChange={(ev) => patchEntry(index, { startDate: ev.target.value })}
        />
      </div>
      <div>
        <Label>End Date</Label>
        <Input
          className="bg-white"
          type="month"
          value={e.endDate || ""}
          onChange={(ev) => patchEntry(index, { endDate: ev.target.value })}
        />
      </div>
      <div className="sm:col-span-2">
        <Label>Details</Label>
        <Textarea
          className="bg-white"
          value={e.description || e.content || ""}
          onChange={(ev) => patchEntry(index, { description: ev.target.value })}
          placeholder="Describe details or bullet points..."
          rows={3}
        />
      </div>
    </div>
  );
}

export function SectionEditor({
  section,
  resume,
  onUpdate,
  hasAIKey,
  jobDescription,
}: SectionEditorProps) {
  if (isPersonalSection(section)) {
    return <PersonalSection section={section} onUpdate={onUpdate} />;
  }
  if (isSummarySection(section)) {
    return (
      <SummarySection
        section={section}
        resume={resume}
        onUpdate={onUpdate}
        hasAIKey={hasAIKey}
      />
    );
  }
  if (isSkillsSection(section)) {
    return <SkillsSection section={section} onUpdate={onUpdate} />;
  }
  if (hasEntries(section)) {
    return (
      <EntryBasedSectionEditor
        section={section}
        onUpdate={onUpdate}
        hasAIKey={hasAIKey}
        jobDescription={jobDescription}
      />
    );
  }
  return null;
}
