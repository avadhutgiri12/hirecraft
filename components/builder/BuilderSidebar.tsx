"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  GripVertical,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  Settings,
  Type,
  FileText,
  GraduationCap,
  Briefcase,
  FolderOpen,
  Code,
  Award,
  Languages,
  Star,
  User,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/cn";
import type { Section, Resume } from "@/lib/store/types";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface SectionNavItemProps {
  section: Section;
  index: number;
  isActive: boolean;
  onClick: () => void;
  onToggleVisibility: (visible: boolean) => void;
  onRemove: () => void;
  hasContent: boolean;
}

const sectionIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  personal: User,
  summary: FileText,
  education: GraduationCap,
  experience: Briefcase,
  projects: FolderOpen,
  skills: Code,
  certifications: Award,
  achievements: Star,
  languages: Languages,
  extracurriculars: Star,
  custom: Settings,
};

const sectionLabels: Record<string, string> = {
  personal: "Personal Info",
  summary: "Summary",
  education: "Education",
  experience: "Experience",
  projects: "Projects",
  skills: "Skills",
  certifications: "Certifications",
  achievements: "Achievements",
  languages: "Languages",
  extracurriculars: "Extracurriculars",
};

function SectionNavItem({
  section,
  index,
  isActive,
  onClick,
  onToggleVisibility,
  onRemove,
  hasContent,
}: SectionNavItemProps) {
  const Icon = sectionIcons[section.type] || Settings;
  const [isExpanded, setIsExpanded] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn("border rounded-lg overflow-hidden transition-all", isActive && "border-blue-300 bg-blue-50", isDragging && "shadow-lg")}
    >
      <Button
        variant={isActive ? "default" : "ghost"}
        className={cn("w-full justify-between gap-2 p-3 text-left", !isActive && "hover:bg-neutral-50")}
        onClick={onClick}
        {...attributes}
        {...listeners}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-xs font-mono text-neutral-400 w-5 text-right">{index + 1}.</span>
          <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icon className="h-4 w-4 text-blue-600" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="font-medium text-sm truncate">{sectionLabels[section.type] || section.title}</span>
              {hasContent && <CheckCircle className="h-3.5 w-3.5 text-green-500 flex-shrink-0" />}
              {!hasContent && section.visible && <AlertCircle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              {section.visible ? (
                <Eye className="h-3 w-3 text-green-600" />
              ) : (
                <EyeOff className="h-3 w-3 text-neutral-400" />
              )}
              <span className="text-xs text-neutral-500">{section.visible ? "Visible" : "Hidden"}</span>
            </div>
          </div>
          <ChevronDown className={cn("h-4 w-4 text-neutral-400 transition-transform", isExpanded && "rotate-180")} />
        </div>
      </Button>

      {isExpanded && (
        <div className="px-3 pb-3 border-t border-neutral-100 bg-neutral-50/50 animate-in fade-in-0 duration-150">
          <div className="flex items-center gap-2 pt-2">
            <Tooltip>
              <TooltipTrigger>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onToggleVisibility(!section.visible)}>
                  {section.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>{section.visible ? "Hide section" : "Show section"}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger>
                <Button variant="ghost" size="icon" className="h-7 w-7 ml-auto text-red-600 hover:text-red-700" onClick={onRemove}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Remove section</TooltipContent>
            </Tooltip>
          </div>
        </div>
      )}
    </div>
  );
}

export interface BuilderSidebarProps {
  resume: Resume;
  visibleSections: Section[];
  activeTab: string;
  onSectionClick: (sectionId: string) => void;
  onReorder: (sectionIds: string[]) => void;
  onToggleVisibility: (sectionId: string, visible: boolean) => void;
  onRemove: (sectionId: string) => void;
  onAddSection: () => void;
  completionPercentage: number;
  atsScore: number;
}

export function BuilderSidebar({
  resume,
  visibleSections,
  activeTab,
  onSectionClick,
  onReorder,
  onToggleVisibility,
  onRemove,
  onAddSection,
  completionPercentage,
  atsScore,
}: BuilderSidebarProps) {
  const allSections = resume.sections.sort((a, b) => a.order - b.order);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const sectionIds = allSections.map((s) => s.id);
    const activeIndex = sectionIds.indexOf(active.id as string);
    const overIndex = sectionIds.indexOf(over.id as string);
    if (activeIndex === -1 || overIndex === -1 || activeIndex === overIndex) return;

    const newIds = arrayMove(sectionIds, activeIndex, overIndex);
    onReorder(newIds);
  };

  return (
    <TooltipProvider>
      <Card className="h-full">
        <CardContent className="p-4 space-y-4">
          {/* Completion & ATS */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-neutral-50 rounded-lg text-center">
              <div className="text-2xl font-bold text-neutral-900">{completionPercentage}%</div>
              <div className="text-xs text-neutral-500">Complete</div>
            </div>
            <div className="p-3 bg-neutral-50 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-600">{atsScore > 0 ? atsScore : "-"}</div>
              <div className="text-xs text-neutral-500">ATS Score</div>
            </div>
          </div>

          <Separator />

          {/* Sections List with Drag and Drop */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={allSections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {allSections.map((section, index) => (
                  <SectionNavItem
                    key={section.id}
                    section={section}
                    index={index}
                    isActive={activeTab === "edit"}
                    onClick={() => onSectionClick(section.id)}
                    onToggleVisibility={(visible) => onToggleVisibility(section.id, visible)}
                    onRemove={() => onRemove(section.id)}
                    hasContent={(() => {
                      if (section.type === "personal") return !!(section.fullName || section.headline || section.email);
                      if (section.type === "summary") return !!section.content?.trim();
                      if (section.type === "skills") return !!section.groups?.some((g) => g.skills?.length > 0);
                      return !!section.entries?.length;
                    })()}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          <Separator />

          {/* Add Custom Section */}
          <Button variant="outline" className="w-full justify-start gap-2" onClick={onAddSection}>
            <Plus className="h-4 w-4" />
            Add Custom Section
          </Button>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}