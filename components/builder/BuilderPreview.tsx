"use client";

import { useState, useMemo } from "react";
import { ZoomIn, ZoomOut, Minimize, Download, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/cn";
import type { Resume, AppearanceSettings, TemplateLayoutConfig } from "@/lib/store/types";
import { ClassicTemplate } from "@/components/templates/ClassicTemplate";
import { MinimalTemplate } from "@/components/templates/MinimalTemplate";
import { ModernTemplate } from "@/components/templates/ModernTemplate";
import { SidebarTemplate } from "@/components/templates/SidebarTemplate";
import { BoldHeaderTemplate } from "@/components/templates/BoldHeaderTemplate";
import { CreativeCleanTemplate } from "@/components/templates/CreativeCleanTemplate";

const templateComponents: Record<string, React.ComponentType<{ resume: Resume; appearance: AppearanceSettings & { layout: TemplateLayoutConfig } }>> = {
  classic: ClassicTemplate,
  minimal: MinimalTemplate,
  modern: ModernTemplate,
  sidebar: SidebarTemplate,
  "bold-header": BoldHeaderTemplate,
  "creative-clean": CreativeCleanTemplate,
};

interface BuilderPreviewProps {
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
  compact?: boolean;
}

export function BuilderPreview({ resume, appearance, compact = false }: BuilderPreviewProps) {
  const [zoom, setZoom] = useState(1);
  const [showPageBreaks, setShowPageBreaks] = useState(true);

  const TemplateComponent = useMemo(
    () => templateComponents[resume.templateId] || ClassicTemplate,
    [resume.templateId]
  );

  // Estimate page count based on content (rough approximation)
  const pageCount = useMemo(() => {
    let contentHeight = 0;
    resume.sections?.forEach((section) => {
      if (!section.visible) return;
      if (section.type === "personal") contentHeight += 120;
      else if (section.type === "summary") contentHeight += 80 + (section.content?.length || 0) * 0.3;
      else if (section.type === "skills") contentHeight += 60 + (section.groups?.length || 0) * 40;
      else contentHeight += 60 + (section.entries?.length || 0) * 50;
    });
    const pageHeight = 1122; // A4 height in px at 96 DPI minus margins
    return Math.max(1, Math.ceil(contentHeight / (pageHeight * 0.85)));
  }, [resume.sections]);

  const handleZoomIn = () => setZoom((z) => Math.min(2, z + 0.1));
  const handleZoomOut = () => setZoom((z) => Math.max(0.3, z - 0.1));
  const handleResetZoom = () => setZoom(1);

  if (compact) {
    return (
      <Card className="h-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Live Preview</CardTitle>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" onClick={handleZoomOut} disabled={zoom <= 0.3}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-sm font-mono text-neutral-600 w-14 text-center">{Math.round(zoom * 100)}%</span>
              <Button variant="ghost" size="icon" onClick={handleZoomIn} disabled={zoom >= 2}>
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleResetZoom}>
                <Minimize className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="bg-neutral-100 h-[400px] overflow-auto p-4" style={{ transform: `scale(${zoom})`, transformOrigin: "top center" }}>
            <div className="bg-white shadow-lg mx-auto" style={{ width: "794px", minHeight: "1122px" }}>
              <TemplateComponent resume={resume} appearance={appearance} />
            </div>
          </div>
          {pageCount > 1 && (
            <div className="p-3 bg-amber-50 border-t border-amber-200 text-center text-sm text-amber-800">
              ⚠ Estimated {pageCount} pages — consider condensing for 1-page resume
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <TooltipProvider>
      <Card className="h-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Live Preview</CardTitle>
            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger>
                  <Button variant="ghost" size="icon" onClick={handleZoomOut} disabled={zoom <= 0.3}>
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Zoom out</TooltipContent>
              </Tooltip>
              <span className="text-sm font-mono text-neutral-600 w-14 text-center">{Math.round(zoom * 100)}%</span>
              <Tooltip>
                <TooltipTrigger>
                  <Button variant="ghost" size="icon" onClick={handleZoomIn} disabled={zoom >= 2}>
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Zoom in</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger>
                  <Button variant="ghost" size="icon" onClick={handleResetZoom}>
                    <Minimize className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Reset zoom</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger>
                  <Button variant="ghost" size="icon" onClick={() => setShowPageBreaks(!showPageBreaks)}>
                    {showPageBreaks ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{showPageBreaks ? "Hide page breaks" : "Show page breaks"}</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="bg-neutral-100 min-h-[600px] overflow-auto p-4" style={{ transform: `scale(${zoom})`, transformOrigin: "top center" }}>
            <div className="bg-white shadow-lg mx-auto relative" style={{ width: "794px", minHeight: "1122px" }}>
              <TemplateComponent resume={resume} appearance={appearance} />
              {showPageBreaks && pageCount > 1 && (
                <div className="absolute left-0 right-0 top-0 bottom-0 pointer-events-none">
                  {Array.from({ length: pageCount - 1 }).map((_, i) => (
                    <div
                      key={i}
                      className="absolute left-0 right-0 border-t-2 border-dashed border-red-400"
                      style={{ top: `${(i + 1) * (1122 / pageCount)}px` }}
                    >
                      <span className="absolute left-4 -top-7 bg-red-400 text-white text-xs px-2 py-0.5 rounded">
                        Page break ~{i + 1}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Page count indicator */}
          <div className={cn("p-3 border-t border-neutral-200", pageCount > 1 ? "bg-amber-50" : "bg-green-50")}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {pageCount > 1 ? (
                  <>
                    <span className="text-amber-600">⚠</span>
                    <span className="text-sm font-medium text-amber-800">
                      Estimated {pageCount} pages
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-green-600">✓</span>
                    <span className="text-sm font-medium text-green-800">
                      Fits on 1 page
                    </span>
                  </>
                )}
              </div>
              <div className="text-xs text-neutral-500">
                Template: {resume.templateId.replace("-", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
              </div>
            </div>
            {pageCount > 1 && (
              <p className="text-xs text-amber-700 mt-1">
                Consider condensing content for a 1-page resume (preferred by most ATS and recruiters)
              </p>
            )}
          </div>

          {/* Export actions */}
          <div className="p-3 border-t border-neutral-200 bg-neutral-50 flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => { /* TODO: PDF export */ }}>
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              disabled={!isATSFriendly(resume.templateId)}
              onClick={() => { /* TODO: DOCX export */ }}
            >
              <Download className="h-4 w-4 mr-2" />
              Export DOCX
            </Button>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}

// Helper function (import from definitions in real usage)
function isATSFriendly(templateId: string): boolean {
  return ["classic", "minimal", "modern"].includes(templateId);
}