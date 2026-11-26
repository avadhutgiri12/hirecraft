import { Document, PDFViewer, PDFDownloadLink, pdf } from "@react-pdf/renderer";
import React, { createElement } from "react";
import type { Resume, AppearanceSettings, TemplateLayoutConfig } from "@/lib/store/types";
import { getEffectiveAppearance } from "@/lib/templates/definitions";
import { isPersonalSection } from "@/lib/templates/renderHelpers";
import { ClassicPdfTemplate } from "./pdf-templates/ClassicPdfTemplate";
import { MinimalPdfTemplate } from "./pdf-templates/MinimalPdfTemplate";
import { ModernPdfTemplate } from "./pdf-templates/ModernPdfTemplate";
import { SidebarPdfTemplate } from "./pdf-templates/SidebarPdfTemplate";
import { BoldHeaderPdfTemplate } from "./pdf-templates/BoldHeaderPdfTemplate";
import { CreativeCleanPdfTemplate } from "./pdf-templates/CreativeCleanPdfTemplate";

const templateComponents: Record<
  string,
  React.ComponentType<{
    resume: Resume;
    appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
  }>
> = {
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

export function getResumeExportFileName(resume: Resume, ext: "pdf" | "docx"): string {
  const personal = resume.sections.find(isPersonalSection);
  const rawName = personal?.fullName?.trim() || resume.name?.trim() || "Resume";
  const safeBase = rawName
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
  return `${safeBase || "HireCraft"}-Resume.${ext}`;
}

function createPdfDocument(resume: Resume) {
  const effectiveAppearance = getEffectiveAppearance(resume.appearance, resume.templateId);
  const TemplateComponent = getPdfTemplateComponent(resume.templateId);
  return createElement(
    Document,
    {},
    createElement(TemplateComponent, { resume, appearance: effectiveAppearance })
  );
}

export function generatePdfBlob(resume: Resume): Promise<Blob> {
  const doc = createPdfDocument(resume);
  return pdf(doc).toBlob();
}

export async function downloadPdf(resume: Resume, fileName?: string): Promise<void> {
  const blob = await generatePdfBlob(resume);
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName || getResumeExportFileName(resume, "pdf");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export function PdfPreview({ resume }: { resume: Resume }) {
  return React.createElement(PDFViewer, {}, createPdfDocument(resume));
}

export function PdfDownloadLink({
  resume,
  children,
}: {
  resume: Resume;
  children: React.ReactNode;
}) {
  const fileName = getResumeExportFileName(resume, "pdf");
  return React.createElement(
    PDFDownloadLink,
    { document: createPdfDocument(resume), fileName },
    children
  );
}
