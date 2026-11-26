"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ZoomIn, ZoomOut, Minimize, Download, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils/cn";
import type { Resume, AppearanceSettings, TemplateLayoutConfig, TemplateId } from "@/lib/store/types";
import { isATSFriendly, getTemplateConfig } from "@/lib/templates/definitions";
import { ClassicTemplate } from "@/components/templates/ClassicTemplate";
import { MinimalTemplate } from "@/components/templates/MinimalTemplate";
import { ModernTemplate } from "@/components/templates/ModernTemplate";
import { SidebarTemplate } from "@/components/templates/SidebarTemplate";
import { BoldHeaderTemplate } from "@/components/templates/BoldHeaderTemplate";
import { CreativeCleanTemplate } from "@/components/templates/CreativeCleanTemplate";

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1122;

const templateComponents: Record<
  TemplateId,
  React.ComponentType<{
    resume: Resume;
    appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
  }>
> = {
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
  const [zoom, setZoom] = useState(compact ? 0.45 : 0.85);
  const [showPageBreaks, setShowPageBreaks] = useState(true);
  const [sheetHeight, setSheetHeight] = useState(A4_HEIGHT_PX);
  const [exporting, setExporting] = useState<"pdf" | "docx" | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);

  const TemplateComponent = useMemo(
    () => templateComponents[resume.templateId] || ClassicTemplate,
    [resume.templateId]
  );

  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;

    const updateHeight = () => {
      const measured = Math.max(A4_HEIGHT_PX, el.scrollHeight);
      setSheetHeight(measured);
    };

    updateHeight();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateHeight);
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, [resume, appearance]);

  const pageCount = Math.max(1, Math.ceil((sheetHeight - 8) / A4_HEIGHT_PX));
  const atsFriendly = isATSFriendly(resume.templateId);
  const templateName = getTemplateConfig(resume.templateId).name;

  const handleZoomIn = () => setZoom((z) => Math.min(1.6, Number((z + 0.1).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.3, Number((z - 0.1).toFixed(2))));
  const handleResetZoom = () => setZoom(compact ? 0.45 : 0.85);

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
      toast.add({
        type: "success",
        title: `${type.toUpperCase()} exported`,
      });
    } catch (error) {
      toast.add({
        type: "error",
        title: "Export failed",
        description: error instanceof Error ? error.message : "Could not export file.",
      });
    } finally {
      setExporting(null);
    }
  };

  return (
    <TooltipProvider>
      <Card className="p-0 overflow-hidden">
        <CardHeader className="p-4 pb-3 border-b border-neutral-100">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base font-semibold">Live A4 Preview</CardTitle>
            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={handleZoomOut}
                      disabled={zoom <= 0.3}
                      aria-label="Zoom out"
                    />
                  }
                >
                  <ZoomOut className="h-4 w-4" />
                </TooltipTrigger>
                <TooltipContent>Zoom out</TooltipContent>
              </Tooltip>

              <span className="text-xs font-mono text-neutral-600 w-11 text-center">
                {Math.round(zoom * 100)}%
              </span>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={handleZoomIn}
                      disabled={zoom >= 1.6}
                      aria-label="Zoom in"
                    />
                  }
                >
                  <ZoomIn className="h-4 w-4" />
                </TooltipTrigger>
                <TooltipContent>Zoom in</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={handleResetZoom}
                      aria-label="Reset zoom"
                    />
                  }
                >
                  <Minimize className="h-4 w-4" />
                </TooltipTrigger>
                <TooltipContent>Fit zoom</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setShowPageBreaks((v) => !v)}
                      aria-label={showPageBreaks ? "Hide page breaks" : "Show page breaks"}
                    />
                  }
                >
                  {showPageBreaks ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </TooltipTrigger>
                <TooltipContent>{showPageBreaks ? "Hide page breaks" : "Show page breaks"}</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div
            className={cn(
              "bg-neutral-100 overflow-auto p-4",
              compact ? "max-h-[540px]" : "max-h-[75vh]"
            )}
          >
            <div
              className="mx-auto relative"
              style={{
                width: `${A4_WIDTH_PX * zoom}px`,
                height: `${sheetHeight * zoom}px`,
              }}
            >
              <div
                ref={sheetRef}
                className="bg-white shadow-lg origin-top-left relative"
                style={{
                  width: `${A4_WIDTH_PX}px`,
                  minHeight: `${A4_HEIGHT_PX}px`,
                  transform: `scale(${zoom})`,
                }}
              >
                <TemplateComponent resume={resume} appearance={appearance} />

                {showPageBreaks && pageCount > 1 && (
                  <div className="absolute inset-0 pointer-events-none">
                    {Array.from({ length: pageCount - 1 }).map((_, i) => (
                      <div
                        key={i}
                        className="absolute left-0 right-0 border-t-2 border-dashed border-amber-500"
                        style={{ top: `${(i + 1) * A4_HEIGHT_PX}px` }}
                      >
                        <span className="absolute right-3 -top-6 bg-amber-500 text-white text-[11px] font-medium px-2 py-0.5 rounded">
                          Page {i + 2} starts here
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className={cn("p-3 border-t border-neutral-200", pageCount > 1 ? "bg-amber-50" : "bg-green-50")}>
            <div className="flex items-center justify-between gap-2">
              <span className={cn("text-xs font-medium", pageCount > 1 ? "text-amber-800" : "text-green-800")}>
                {pageCount > 1
                  ? `Estimated ${pageCount} A4 pages`
                  : "Fits cleanly on 1 A4 page"}
              </span>
              <span className="text-xs text-neutral-600">{templateName}</span>
            </div>
            {pageCount > 1 && (
              <p className="text-xs text-amber-700 mt-1">
                Slightly over one page: try tightening spacing/margins in Design or trimming older bullets.
              </p>
            )}
          </div>

          {!compact && (
            <div className="p-3 border-t border-neutral-200 bg-neutral-50 flex gap-2">
              <Button
                variant="outline"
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
              <Tooltip>
                <TooltipTrigger
                  render={
                    <span className="flex-1 flex">
                      <Button
                        variant="outline"
                        className="w-full gap-1.5"
                        disabled={!atsFriendly || exporting !== null}
                        onClick={() => handleExport("docx")}
                      >
                        {exporting === "docx" ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
                        Export DOCX
                      </Button>
                    </span>
                  }
                />
                <TooltipContent>
                  {atsFriendly
                    ? "Export editable Word (.docx)"
                    : "DOCX is available for ATS-Friendly templates only"}
                </TooltipContent>
              </Tooltip>
            </div>
          )}
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
