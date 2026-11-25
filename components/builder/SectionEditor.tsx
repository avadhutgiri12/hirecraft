"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, GripVertical, Trash2, Plus, Copy, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/cn";
import { format } from "date-fns";
import type { Section, PersonalSection as PersonalSectionType, SummarySection as SummarySectionType, SkillsSection as SkillsSectionType, EducationSection, ExperienceSection, ProjectsSection, CertificationsSection, AchievementsSection, LanguagesSection, ExtracurricularsSection, CustomSection } from "@/lib/store/types";

interface SectionEditorProps {
  section: Section;
  resume: any;
  onUpdate: (sectionId: string, updates: Partial<Section>) => void;
  onAddEntry: (sectionId: string, entry: any) => void;
  onRemoveEntry: (sectionId: string, entryId: string) => void;
  onReorderEntries: (sectionId: string, entryIds: string[]) => void;
  hasAIKey: boolean;
  jobDescription: string;
}

const generateId = () => crypto.randomUUID?.() || Math.random().toString(36).slice(2);

const formatDate = (dateStr: string) => {
  if (!dateStr) return "";
  try {
    return format(new Date(dateStr), "MMM yyyy");
  } catch {
    return dateStr;
  }
};

// Type guards for discriminated union
function isPersonalSection(section: Section): section is PersonalSectionType {
  return section.type === "personal";
}

function isSummarySection(section: Section): section is SummarySectionType {
  return section.type === "summary";
}

function isSkillsSection(section: Section): section is SkillsSectionType {
  return section.type === "skills";
}

function hasEntries(section: Section): section is EducationSection | ExperienceSection | ProjectsSection | CertificationsSection | AchievementsSection | LanguagesSection | ExtracurricularsSection | CustomSection {
  return "entries" in section && Array.isArray(section.entries);
}

function PersonalSection({ section, onUpdate }: { section: PersonalSectionType; onUpdate: (sectionId: string, updates: Partial<Section>) => void }) {
  return (
    <Card className="border-neutral-200">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <span className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </span>
          Personal Information
          <Badge variant="outline" className="text-xs ml-2">Required</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor={`personal-fullName-${section.id}`}>Full Name *</Label>
            <Input
              id={`personal-fullName-${section.id}`}
              value={section.fullName || ""}
              onChange={(e) => onUpdate(section.id, { fullName: e.target.value })}
              placeholder="John Doe"
              autoComplete="name"
            />
          </div>
          <div>
            <Label htmlFor={`personal-headline-${section.id}`}>Professional Headline</Label>
            <Input
              id={`personal-headline-${section.id}`}
              value={section.headline || ""}
              onChange={(e) => onUpdate(section.id, { headline: e.target.value })}
              placeholder="Software Engineer | React & Node.js Specialist"
              autoComplete="off"
            />
          </div>
          <div>
            <Label htmlFor={`personal-email-${section.id}`}>Email *</Label>
            <Input
              id={`personal-email-${section.id}`}
              type="email"
              value={section.email || ""}
              onChange={(e) => onUpdate(section.id, { email: e.target.value })}
              placeholder="john.doe@email.com"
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
            <Label htmlFor={`personal-location-${section.id}`}>Location</Label>
            <Input
              id={`personal-location-${section.id}`}
              value={section.location || ""}
              onChange={(e) => onUpdate(section.id, { location: e.target.value })}
              placeholder="Bangalore, Karnataka"
              autoComplete="address-level2"
            />
          </div>
          <div>
            <Label htmlFor={`personal-linkedin-${section.id}`}>LinkedIn</Label>
            <Input
              id={`personal-linkedin-${section.id}`}
              value={section.linkedin || ""}
              onChange={(e) => onUpdate(section.id, { linkedin: e.target.value })}
              placeholder="linkedin.com/in/johndoe"
              autoComplete="url"
            />
          </div>
          <div>
            <Label htmlFor={`personal-github-${section.id}`}>GitHub</Label>
            <Input
              id={`personal-github-${section.id}`}
              value={section.github || ""}
              onChange={(e) => onUpdate(section.id, { github: e.target.value })}
              placeholder="github.com/johndoe"
              autoComplete="url"
            />
          </div>
          <div>
            <Label htmlFor={`personal-portfolio-${section.id}`}>Portfolio/Website</Label>
            <Input
              id={`personal-portfolio-${section.id}`}
              value={section.portfolio || ""}
              onChange={(e) => onUpdate(section.id, { portfolio: e.target.value })}
              placeholder="johndoe.dev"
              autoComplete="url"
            />
          </div>
        </div>

        <div>
          <Label className="block text-sm font-medium mb-2">Other Links</Label>
          <div className="space-y-2">
            {(section.otherLinks || []).map((link, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  placeholder="Label (e.g., Medium, Behance)"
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
                <Button variant="ghost" size="icon" onClick={() => {
                  const newLinks = (section.otherLinks || []).filter((_, idx) => idx !== i);
                  onUpdate(section.id, { otherLinks: newLinks });
                }}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => {
              onUpdate(section.id, { otherLinks: [...(section.otherLinks || []), { label: "", url: "" }] });
            }}>
              <Plus className="h-4 w-4 mr-2" />
              Add Link
            </Button>
          </div>
        </div>

        <div className="text-xs text-neutral-500 bg-neutral-50 p-3 rounded">
          <strong>Tip:</strong> No photo, date of birth, marital status, or father's name needed — these can trigger bias in ATS and hiring.
        </div>
      </CardContent>
    </Card>
  );
}

function SummarySection({ section, onUpdate, hasAIKey, jobDescription }: { section: SummarySectionType; onUpdate: (sectionId: string, updates: Partial<Section>) => void; hasAIKey: boolean; jobDescription: string }) {
  const [showAIHelper, setShowAIHelper] = useState(false);

  return (
    <Card className="border-neutral-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </span>
            Professional Summary
          </CardTitle>
          {hasAIKey && jobDescription && (
            <Tooltip>
              <TooltipTrigger>
                <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setShowAIHelper(true)}>
                  <Sparkles className="h-4 w-4" />
                  Generate with AI
                </Button>
              </TooltipTrigger>
              <TooltipContent>Generate a tailored summary from your resume + job description</TooltipContent>
            </Tooltip>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <Textarea
          value={section.content || ""}
          onChange={(e) => onUpdate(section.id, { content: e.target.value })}
          placeholder="Write a compelling 2-3 sentence summary highlighting your key strengths, experience level, and career goals..."
          className="min-h-[100px]"
          rows={4}
        />
        <p className="text-xs text-neutral-500 mt-2">
          2-3 sentences. Focus on: years of experience, key skills, notable achievements, target role.
        </p>
        {showAIHelper && (
          <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800 mb-2">
              AI Summary Generation (Coming in Phase 7)
            </p>
            <Button variant="outline" size="sm" onClick={() => setShowAIHelper(false)}>
              Close
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SkillsSection({ section, onUpdate }: { section: SkillsSectionType; onUpdate: (sectionId: string, updates: Partial<Section>) => void }) {
  const [editingGroup, setEditingGroup] = useState<string | null>(null);
  const [newSkill, setNewSkill] = useState("");

  const addSkill = (groupId: string) => {
    if (!newSkill.trim()) return;
    const groups = section.groups?.map((g) =>
      g.id === groupId ? { ...g, skills: [...(g.skills || []), newSkill.trim()] } : g
    ) || [];
    onUpdate(section.id, { groups });
    setNewSkill("");
  };

  const removeSkill = (groupId: string, skillIndex: number) => {
    const groups = section.groups?.map((g) =>
      g.id === groupId ? { ...g, skills: g.skills?.filter((_, i) => i !== skillIndex) } : g
    ) || [];
    onUpdate(section.id, { groups });
  };

  const addGroup = () => {
    const newGroup = { id: generateId(), name: "New Group", skills: [] as string[] };
    onUpdate(section.id, { groups: [...(section.groups || []), newGroup] });
    setEditingGroup(newGroup.id);
  };

  return (
    <Card className="border-neutral-200">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <span className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
          </span>
          Skills
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {section.groups?.map((group) => (
          <div key={group.id} className="border rounded-lg p-4 bg-neutral-50">
            <div className="flex items-center justify-between mb-3">
              <Input
                value={group.name}
                onChange={(e) => {
                  const groups = section.groups?.map((g) => (g.id === group.id ? { ...g, name: e.target.value } : g)) || [];
                  onUpdate(section.id, { groups });
                }}
                placeholder="Group name (e.g., Languages, Frameworks)"
                className="w-auto flex-1"
              />
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => setEditingGroup(editingGroup === group.id ? null : group.id)}>
                  {editingGroup === group.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => {
                  const groups = (section.groups || []).filter((g) => g.id !== group.id);
                  onUpdate(section.id, { groups });
                }}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {editingGroup === group.id && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {group.skills?.map((skill, i) => (
                    <Badge key={i} variant="secondary" className="gap-1">
                      {skill}
                      <Button variant="ghost" size="icon" className="h-4 w-4 p-0" onClick={() => removeSkill(group.id, i)}>
                        <span className="text-xs">×</span>
                      </Button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addSkill(group.id)}
                    placeholder="Add skill..."
                    className="flex-1"
                  />
                  <Button size="sm" onClick={() => addSkill(group.id)}>Add</Button>
                </div>
              </div>
            )}
          </div>
        ))}
        <Button variant="outline" onClick={addGroup}>
          <Plus className="h-4 w-4 mr-2" />
          Add Skill Group
        </Button>
      </CardContent>
    </Card>
  );
}

function EntryBasedSection({ section, onUpdate, hasAIKey, jobDescription }: { section: Section & { entries: any[] }; onUpdate: (sectionId: string, updates: Partial<Section>) => void; hasAIKey: boolean; jobDescription: string }) {
  const entries = section.entries || [];
  const [expandedEntries, setExpandedEntries] = useState<Record<string, boolean>>({});
  const [showAIHelper, setShowAIHelper] = useState<string | null>(null);

  const handleEntryToggle = (entryId: string) => {
    setExpandedEntries((prev) => ({ ...prev, [entryId]: !prev[entryId] }));
  };

  const renderEntryForm = (entry: any, index: number) => {
    const isExpanded = expandedEntries[entry.id] || index === 0;

    return (
      <div key={entry.id} className="border rounded-lg overflow-hidden">
        <Button
          variant="ghost"
          className="w-full justify-between p-3 hover:bg-neutral-50"
          onClick={() => handleEntryToggle(entry.id)}
        >
          <div className="flex items-center gap-3">
            <GripVertical className="h-5 w-5 text-neutral-400" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-neutral-900 truncate">
                {entry.role || entry.company || entry.institution || entry.name || entry.title || entry.language || `Entry ${index + 1}`}
              </p>
              <p className="text-xs text-neutral-500">
                {section.type === "education" && entry.institution && entry.degree && `${entry.degree} at ${entry.institution}`}
                {section.type === "experience" && entry.role && entry.company && `${entry.role} at ${entry.company}`}
                {section.type === "projects" && entry.name && entry.name}
                {section.type === "certifications" && entry.name && entry.issuer && `${entry.name} - ${entry.issuer}`}
                {section.type === "achievements" && entry.title && entry.title}
                {section.type === "languages" && entry.language && `${entry.language} (${entry.proficiency})`}
                {section.type === "extracurriculars" && entry.role && entry.organization && `${entry.role} at ${entry.organization}`}
                {section.type === "custom" && entry.title && entry.title}
              </p>
            </div>
            <div className="flex items-center gap-1">
              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              <Tooltip>
                <TooltipTrigger>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => {
                    e.stopPropagation();
                    const newEntries = [...entries, { ...entry, id: generateId() }];
                    onUpdate(section.id, { entries: newEntries });
                  }}>
                    <Copy className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Duplicate</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={(e) => {
                    e.stopPropagation();
                    if (confirm("Delete this entry?")) {
                      const newEntries = entries.filter((_, i) => i !== index);
                      onUpdate(section.id, { entries: newEntries });
                    }
                  }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Delete</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </Button>

        {isExpanded && (
          <div className="p-4 border-t bg-neutral-50 animate-in fade-in-0 duration-150">
            <EntryFields
              section={section}
              entry={entry}
              index={index}
              entries={entries}
              onUpdate={onUpdate}
              formatDate={formatDate}
              generateId={generateId}
            />

            {["experience", "projects", "achievements"].includes(section.type) && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <Label className="mb-0">Bullet Points</Label>
                  {hasAIKey && jobDescription && (
                    <Tooltip>
                      <TooltipTrigger>
                        <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setShowAIHelper(entry.id)}>
                          <Sparkles className="h-4 w-4" />
                          AI Rewrite
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Rewrite bullets with AI using job description</TooltipContent>
                    </Tooltip>
                  )}
                </div>
                <div className="space-y-2">
                  {(entry.bullets || []).map((bullet: string, bi: number) => (
                    <div key={bi} className="flex gap-2">
                      <Textarea
                        value={bullet}
                        onChange={(e) => {
                          const newBullets = [...(entry.bullets || [])];
                          newBullets[bi] = e.target.value;
                          const newEntries = entries.map((e, i) => i === index ? { ...e, bullets: newBullets } : e);
                          onUpdate(section.id, { entries: newEntries });
                        }}
                        placeholder="Start with an action verb: Built, Led, Improved, Reduced... Add numbers!"
                        className="flex-1 min-h-[50px]"
                        rows={2}
                      />
                      <Button variant="ghost" size="icon" onClick={() => {
                        const newBullets = (entry.bullets || []).filter((_: string, i: number) => i !== bi);
                        const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, bullets: newBullets } : e);
                        onUpdate(section.id, { entries: newEntries });
                      }}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" onClick={() => {
                    const newBullets = [...(entry.bullets || []), ""];
                    const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, bullets: newBullets } : e);
                    onUpdate(section.id, { entries: newEntries });
                  }}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Bullet
                  </Button>
                </div>
              </div>
            )}

            {showAIHelper === entry.id && (
              <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800 mb-2">
                  AI Bullet Rewriting (Coming in Phase 7)
                </p>
                <Button variant="outline" size="sm" onClick={() => setShowAIHelper(null)}>
                  Close
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="border-neutral-200">
      <CardHeader className="pb-3 flex items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <span className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
            {section.type === "education" && <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>}
            {section.type === "experience" && <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 00-2-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
            {section.type === "projects" && <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>}
            {section.type === "certifications" && <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}
            {section.type === "achievements" && <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            {section.type === "languages" && <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h4m4 0h4M4 12h4m12 0h4" /></svg>}
            {section.type === "extracurriculars" && <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
            {section.type === "custom" && <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>}
          </span>
          {section.title}
          <Badge variant="outline" className="text-xs ml-2">{entries.length} entries</Badge>
        </CardTitle>
        <Button variant="outline" size="sm" onClick={() => {
          const newEntry = { id: generateId() };
          onUpdate(section.id, { entries: [...entries, newEntry] });
        }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Entry
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {entries.length === 0 ? (
            <div className="text-center py-8 text-neutral-500">
              No entries yet. Click "Add Entry" to get started.
            </div>
          ) : (
            entries.map((entry, index) => renderEntryForm(entry, index))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function EntryFields({ section, entry, index, entries, onUpdate, formatDate, generateId }: { section: Section & { entries: any[] }; entry: any; index: number; entries: any[]; onUpdate: (sectionId: string, updates: Partial<Section>) => void; formatDate: (dateStr: string) => string; generateId: () => string }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
      {section.type === "education" && (
        <>
          <div>
            <Label>Institution *</Label>
            <Input
              value={entry.institution || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, institution: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Indian Institute of Technology, Delhi"
            />
          </div>
          <div>
            <Label>Degree *</Label>
            <Input
              value={entry.degree || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, degree: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="B.Tech"
            />
          </div>
          <div>
            <Label>Field of Study</Label>
            <Input
              value={entry.field || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, field: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Computer Science and Engineering"
            />
          </div>
          <div>
            <Label>Location</Label>
            <Input
              value={entry.location || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, location: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="New Delhi, India"
            />
          </div>
          <div>
            <Label>Start Date *</Label>
            <Input
              type="month"
              value={entry.startDate || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, startDate: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
            />
          </div>
          <div>
            <Label>End Date</Label>
            <Input
              type="month"
              value={entry.endDate || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, endDate: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
            />
          </div>
          <div className="sm:col-span-2 flex items-center gap-2">
            <Input
              type="checkbox"
              id={`entry-present-${section.id}-${entry.id}`}
              checked={entry.isPresent || false}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, isPresent: e.target.checked } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
            />
            <Label htmlFor={`entry-present-${section.id}-${entry.id}`} className="cursor-pointer">Currently studying/working here</Label>
          </div>
          <div className="sm:col-span-2">
            <Label>CGPA / Percentage</Label>
            <div className="flex gap-2">
              <Input
                placeholder="CGPA (e.g., 8.7)"
                value={entry.cgpa || ""}
                onChange={(e) => {
                  const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, cgpa: e.target.value, useCgpa: true } : e);
                  onUpdate(section.id, { entries: newEntries });
                }}
              />
              <Input
                placeholder="Percentage (e.g., 94.2%)"
                value={entry.percentage || ""}
                onChange={(e) => {
                  const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, percentage: e.target.value, useCgpa: false } : e);
                  onUpdate(section.id, { entries: newEntries });
                }}
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <Label>Relevant Coursework</Label>
            <Textarea
              value={entry.coursework || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, coursework: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Data Structures, Algorithms, Operating Systems, Database Systems..."
              rows={2}
            />
          </div>
          <div className="sm:col-span-2">
            <Label>Honors & Awards</Label>
            <Textarea
              value={entry.honors || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, honors: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Dean's List, Merit Scholarship, Hackathon Winner..."
              rows={2}
            />
          </div>
        </>
      )}

      {section.type === "experience" && (
        <>
          <div>
            <Label>Role *</Label>
            <Input
              value={entry.role || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, role: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Software Development Intern"
            />
          </div>
          <div>
            <Label>Company *</Label>
            <Input
              value={entry.company || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, company: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Microsoft India"
            />
          </div>
          <div>
            <Label>Location</Label>
            <Input
              value={entry.location || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, location: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Hyderabad, Telangana (Remote)"
            />
          </div>
          <div>
            <Label>Start Date *</Label>
            <Input
              type="month"
              value={entry.startDate || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, startDate: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
            />
          </div>
          <div>
            <Label>End Date</Label>
            <Input
              type="month"
              value={entry.endDate || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, endDate: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
            />
          </div>
          <div className="sm:col-span-2 flex items-center gap-2">
            <Input
              type="checkbox"
              id={`entry-present-${section.id}-${entry.id}`}
              checked={entry.isPresent || false}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, isPresent: e.target.checked } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
            />
            <Label htmlFor={`entry-present-${section.id}-${entry.id}`} className="cursor-pointer">Currently working here</Label>
          </div>
        </>
      )}

      {section.type === "projects" && (
        <>
          <div>
            <Label>Project Name *</Label>
            <Input
              value={entry.name || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, name: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="TaskFlow - Project Management Tool"
            />
          </div>
          <div>
            <Label>Link</Label>
            <Input
              value={entry.link || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, link: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="github.com/user/project"
            />
          </div>
          <div>
            <Label>Start Date</Label>
            <Input
              type="month"
              value={entry.startDate || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, startDate: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
            />
          </div>
          <div>
            <Label>End Date</Label>
            <Input
              type="month"
              value={entry.endDate || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, endDate: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
            />
          </div>
          <div className="sm:col-span-2">
            <Label>Tech Stack (comma-separated)</Label>
            <Input
              value={entry.techStack?.join(", ") || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, techStack: e.target.value.split(",").map((s: string) => s.trim()).filter(Boolean) } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="React, Node.js, PostgreSQL, TypeScript, Tailwind CSS"
            />
          </div>
        </>
      )}

      {section.type === "certifications" && (
        <>
          <div>
            <Label>Certification Name *</Label>
            <Input
              value={entry.name || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, name: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="AWS Certified Cloud Practitioner"
            />
          </div>
          <div>
            <Label>Issuer *</Label>
            <Input
              value={entry.issuer || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, issuer: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Amazon Web Services"
            />
          </div>
          <div>
            <Label>Date *</Label>
            <Input
              type="month"
              value={entry.date || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, date: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
            />
          </div>
          <div>
            <Label>Verification Link</Label>
            <Input
              value={entry.link || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, link: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="credly.com/badges/..."
            />
          </div>
        </>
      )}

      {section.type === "achievements" && (
        <>
          <div className="sm:col-span-2">
            <Label>Title *</Label>
            <Input
              value={entry.title || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, title: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Winner - Smart India Hackathon 2023"
            />
          </div>
          <div>
            <Label>Date *</Label>
            <Input
              type="month"
              value={entry.date || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, date: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
            />
          </div>
          <div className="sm:col-span-2">
            <Label>Description</Label>
            <Textarea
              value={entry.description || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, description: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Built an AI-powered crop disease detection system for farmers using TensorFlow and React Native. Team of 4, competed among 10,000+ participants."
              rows={3}
            />
          </div>
        </>
      )}

      {section.type === "languages" && (
        <>
          <div>
            <Label>Language *</Label>
            <Input
              value={entry.language || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, language: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="English"
            />
          </div>
          <div>
            <Label>Proficiency *</Label>
            <Input
              value={entry.proficiency || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, proficiency: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Native / Professional Working Proficiency / Conversational"
            />
          </div>
        </>
      )}

      {section.type === "extracurriculars" && (
        <>
          <div>
            <Label>Role *</Label>
            <Input
              value={entry.role || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, role: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Technical Lead"
            />
          </div>
          <div>
            <Label>Organization *</Label>
            <Input
              value={entry.organization || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, organization: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="IIT Delhi Coding Club"
            />
          </div>
          <div>
            <Label>Start Date</Label>
            <Input
              type="month"
              value={entry.startDate || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, startDate: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
            />
          </div>
          <div>
            <Label>End Date</Label>
            <Input
              type="month"
              value={entry.endDate || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, endDate: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
            />
          </div>
          <div className="sm:col-span-2">
            <Label>Description</Label>
            <Textarea
              value={entry.description || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, description: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Led 50+ member team organizing coding competitions, workshops, and hackathons. Mentored 20+ juniors..."
              rows={3}
            />
          </div>
        </>
      )}

      {section.type === "custom" && (
        <>
          <div className="sm:col-span-2">
            <Label>Title *</Label>
            <Input
              value={entry.title || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, title: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Entry title"
            />
          </div>
          <div className="sm:col-span-2">
            <Label>Description</Label>
            <Textarea
              value={entry.description || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, description: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
              placeholder="Details..."
              rows={3}
            />
          </div>
          <div>
            <Label>Start Date</Label>
            <Input
              type="month"
              value={entry.startDate || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, startDate: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
            />
          </div>
          <div>
            <Label>End Date</Label>
            <Input
              type="month"
              value={entry.endDate || ""}
              onChange={(e) => {
                const newEntries = entries.map((e: any, i: number) => i === index ? { ...e, endDate: e.target.value } : e);
                onUpdate(section.id, { entries: newEntries });
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}

export function SectionEditor({
  section,
  resume,
  onUpdate,
  onAddEntry,
  onRemoveEntry,
  onReorderEntries,
  hasAIKey,
  jobDescription,
}: SectionEditorProps) {
  if (isPersonalSection(section)) {
    return <PersonalSection section={section} onUpdate={onUpdate} />;
  }

  if (isSummarySection(section)) {
    return <SummarySection section={section} onUpdate={onUpdate} hasAIKey={hasAIKey} jobDescription={jobDescription} />;
  }

  if (isSkillsSection(section)) {
    return <SkillsSection section={section} onUpdate={onUpdate} />;
  }

  if (hasEntries(section)) {
    return <EntryBasedSection section={section} onUpdate={onUpdate} hasAIKey={hasAIKey} jobDescription={jobDescription} />;
  }

  // Unknown section type (should never happen with current types)
  return (
    <Card className="border-neutral-200">
      <CardContent className="py-8 text-center text-neutral-500">
        Unknown section type
      </CardContent>
    </Card>
  );
}