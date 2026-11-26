"use client";

import {
  ChevronDown,
  ChevronUp,
  GripVertical,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  Settings,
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
  type DragEndEvent,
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
  total: number;
  isActive: boolean;
  onClick: () => void;
  onToggleVisibility: (visible: boolean) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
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

function SectionNavItem({
  section,
  index,
  total,
  isActive,
  onClick,
  onToggleVisibility,
  onMoveUp,
  onMoveDown,
  onRemove,
  hasContent,
}: SectionNavItemProps) {
  const Icon = sectionIcons[section.type] || Settings;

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
      className={cn(
        "border rounded-lg transition-colors bg-white",
        isActive ? "border-blue-500 bg-blue-50/70" : "border-neutral-200",
        isDragging && "shadow-lg z-10"
      )}
    >
      <div className="flex items-center gap-1.5 p-2">
        <button
          type="button"
          className="p-1 text-neutral-400 hover:text-neutral-700 cursor-grab active:cursor-grabbing rounded"
          aria-label={`Drag to reorder ${section.title}`}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onClick}
          className="flex-1 min-w-0 flex items-center gap-2 text-left py-1 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <div className="w-7 h-7 bg-blue-50 rounded-md flex items-center justify-center flex-shrink-0">
            <Icon className="h-3.5 w-3.5 text-blue-600" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <span className="font-medium text-xs text-neutral-900 truncate">
                {section.title}
              </span>
              {hasContent ? (
                <CheckCircle className="h-3 w-3 text-green-600 flex-shrink-0" />
              ) : section.visible ? (
                <AlertCircle className="h-3 w-3 text-amber-500 flex-shrink-0" />
              ) : null}
            </div>
            <span className="text-[11px] text-neutral-500">
              {section.visible ? "Visible" : "Hidden"}
            </span>
          </div>
        </button>

        <div className="flex items-center shrink-0">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="h-6 w-6"
                  disabled={index === 0}
                  onClick={onMoveUp}
                  aria-label={`Move ${section.title} up`}
                />
              }
            >
              <ChevronUp className="h-3.5 w-3.5" />
            </TooltipTrigger>
            <TooltipContent>Move up</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="h-6 w-6"
                  disabled={index === total - 1}
                  onClick={onMoveDown}
                  aria-label={`Move ${section.title} down`}
                />
              }
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </TooltipTrigger>
            <TooltipContent>Move down</TooltipContent>
          </Tooltip>

          {section.type !== "personal" && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="h-6 w-6"
                    onClick={() => onToggleVisibility(!section.visible)}
                    aria-label={section.visible ? `Hide ${section.title}` : `Show ${section.title}`}
                  />
                }
              >
                {section.visible ? (
                  <Eye className="h-3.5 w-3.5 text-neutral-600" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-neutral-400" />
                )}
              </TooltipTrigger>
              <TooltipContent>{section.visible ? "Hide section" : "Show section"}</TooltipContent>
            </Tooltip>
          )}

          {section.type === "custom" && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="h-6 w-6 text-red-600 hover:text-red-700"
                    onClick={onRemove}
                    aria-label={`Delete ${section.title}`}
                  />
                }
              >
                <Trash2 className="h-3.5 w-3.5" />
              </TooltipTrigger>
              <TooltipContent>Delete custom section</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    </div>
  );
}

export interface BuilderSidebarProps {
  resume: Resume;
  activeSectionId: string | null;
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
  activeSectionId,
  onSectionClick,
  onReorder,
  onToggleVisibility,
  onRemove,
  onAddSection,
  completionPercentage,
  atsScore,
}: BuilderSidebarProps) {
  const allSections = [...resume.sections].sort((a, b) => a.order - b.order);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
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

    onReorder(arrayMove(sectionIds, activeIndex, overIndex));
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= allSections.length) return;
    const sectionIds = allSections.map((s) => s.id);
    onReorder(arrayMove(sectionIds, index, target));
  };

  return (
    <TooltipProvider>
      <Card className="p-0">
        <CardContent className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-2.5 bg-neutral-50 rounded-lg text-center border border-neutral-100">
              <div className="text-xl font-bold text-neutral-900">{completionPercentage}%</div>
              <div className="text-xs text-neutral-500">Complete</div>
            </div>
            <div className="p-2.5 bg-neutral-50 rounded-lg text-center border border-neutral-100">
              <div className="text-xl font-bold text-blue-600">{atsScore > 0 ? `${atsScore}%` : "—"}</div>
              <div className="text-xs text-neutral-500">ATS Score</div>
            </div>
          </div>

          <Separator />

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={allSections.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2 max-h-[52vh] overflow-y-auto pr-1">
                {allSections.map((section, index) => {
                  const hasContent = (() => {
                    if (section.type === "personal") {
                      return !!(section.fullName || section.headline || section.email);
                    }
                    if (section.type === "summary") return !!section.content?.trim();
                    if (section.type === "skills") {
                      return !!section.groups?.some((g) => g.skills?.length > 0);
                    }
                    return (section.entries?.length || 0) > 0;
                  })();

                  return (
                    <SectionNavItem
                      key={section.id}
                      section={section}
                      index={index}
                      total={allSections.length}
                      isActive={activeSectionId === section.id}
                      onClick={() => onSectionClick(section.id)}
                      onToggleVisibility={(visible) => onToggleVisibility(section.id, visible)}
                      onMoveUp={() => moveSection(index, -1)}
                      onMoveDown={() => moveSection(index, 1)}
                      onRemove={() => onRemove(section.id)}
                      hasContent={hasContent}
                    />
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>

          <Separator />

          <Button
            type="button"
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={onAddSection}
          >
            <Plus className="h-4 w-4" />
            Add Custom Section
          </Button>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
