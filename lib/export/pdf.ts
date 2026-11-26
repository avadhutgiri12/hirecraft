import { Document, PDFViewer, PDFDownloadLink, pdf } from "@react-pdf/renderer";
import React, { createElement } from "react";
import type { Resume, AppearanceSettings, TemplateLayoutConfig } from "@/lib/store/types";
import { getEffectiveAppearance } from "@/lib/templates/definitions";
import { ClassicPdfTemplate } from "./pdf-templates/ClassicPdfTemplate";
import { MinimalPdfTemplate } from "./pdf-templates/MinimalPdfTemplate";
import { ModernPdfTemplate } from "./pdf-templates/ModernPdfTemplate";
import { SidebarPdfTemplate } from "./pdf-templates/SidebarPdfTemplate";
import { BoldHeaderPdfTemplate } from "./pdf-templates/BoldHeaderPdfTemplate";
import { CreativeCleanPdfTemplate } from "./pdf-templates/CreativeCleanPdfTemplate";

const templateComponents: Record<string, React.ComponentType<{ resume: Resume; appearance: AppearanceSettings & { layout: TemplateLayoutConfig } }>> = {
  classic: ClassicPdfTemplate,
  minimal: MinimalPdfTemplate,
  modern: ModernPdfTemplate,
  sidebar: SidebarPdfTemplate,
  "bold-header": BoldHeaderPdfTemplate,
  "creative-clean": CreativeCleanPdfTemplate,
};

export function getPdfTemplateComponent(templateId: string) {
  return templateComponents[templateId] || ClassicPdfTemplate;
}

export function generatePdfBlob(resume: Resume): Promise<Blob> {
  const effectiveAppearance = getEffectiveAppearance(resume.appearance, resume.templateId);
  const TemplateComponent = getPdfTemplateComponent(resume.templateId);

  const doc = createElement(Document, {}, createElement(TemplateComponent, { resume, appearance: effectiveAppearance }));

  const pdfInstance = pdf(doc);
  return pdfInstance.toBlob();
}

export function downloadPdf(resume: Resume, fileName?: string) {
  generatePdfBlob(resume).then((blob) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName || `${resume.name.replace(/\s+/g, "_")}_resume.pdf`;
    link.click();
    URL.revokeObjectURL(url);
  });
}

function createPdfDocument(resume: Resume) {
  const effectiveAppearance = getEffectiveAppearance(resume.appearance, resume.templateId);
  const TemplateComponent = getPdfTemplateComponent(resume.templateId);
  return createElement(Document, {}, createElement(TemplateComponent, { resume, appearance: effectiveAppearance }));
}

export function PdfPreview({ resume }: { resume: Resume }) {
  return React.createElement(PDFViewer, {}, createPdfDocument(resume));
}

export function PdfDownloadLink({ resume, children }: { resume: Resume; children: React.ReactNode }) {
  const fileName = `${resume.name.replace(/\s+/g, "_")}_resume.pdf`;
  return React.createElement(
    PDFDownloadLink,
    { document: createPdfDocument(resume), fileName },
    children
  );
}