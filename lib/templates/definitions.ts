import type { TemplateConfig, TemplateId, AppearanceSettings } from "@/lib/store/types";

export const TEMPLATE_DEFINITIONS: Record<TemplateId, TemplateConfig> = {
  classic: {
    id: "classic",
    name: "Classic",
    category: "ats-friendly",
    description: "Traditional serif-leaning layout with ruled section headings. Timeless and professional.",
    thumbnail: "",
  },
  minimal: {
    id: "minimal",
    name: "Minimal",
    category: "ats-friendly",
    description: "Clean, whitespace-heavy layout with plain typography. Maximum readability.",
    thumbnail: "",
  },
  modern: {
    id: "modern",
    name: "Modern",
    category: "ats-friendly",
    description: "Single column with tasteful accent color on headings. Contemporary and clean.",
    thumbnail: "",
  },
  sidebar: {
    id: "sidebar",
    name: "Sidebar",
    category: "designer",
    description: "Two-column layout with colored sidebar for contact and skills. Great for humans, but some ATS may parse multi-column layouts poorly.",
    thumbnail: "",
  },
  "bold-header": {
    id: "bold-header",
    name: "Bold Header",
    category: "designer",
    description: "Large colored header band with name and role. Eye-catching for human reviewers.",
    thumbnail: "",
  },
  "creative-clean": {
    id: "creative-clean",
    name: "Creative Clean",
    category: "designer",
    description: "Clean layout with accent shapes and distinctive heading style. Modern visual appeal.",
    thumbnail: "",
  },
};

export const ATS_FRIENDLY_TEMPLATES: TemplateId[] = ["classic", "minimal", "modern"];
export const DESIGNER_TEMPLATES: TemplateId[] = ["sidebar", "bold-header", "creative-clean"];

export function isATSFriendly(templateId: TemplateId): boolean {
  return ATS_FRIENDLY_TEMPLATES.includes(templateId);
}

export function getTemplateConfig(templateId: TemplateId): TemplateConfig {
  return TEMPLATE_DEFINITIONS[templateId];
}

export function getAllTemplates(): TemplateConfig[] {
  return Object.values(TEMPLATE_DEFINITIONS);
}

// Template-specific layout configurations
// These are used by both HTML preview and PDF generation for consistency
export interface TemplateLayoutConfig {
  // Layout
  columns: "single" | "two-column";
  sidebarWidth?: string; // e.g., "40%" for two-column
  headerStyle: "default" | "ruled" | "band" | "accent-shapes";

  // Typography
  headingStyle: "uppercase" | "capitalize" | "normal";
  headingDecoration: "none" | "underline" | "left-border" | "accent-line";

  // Spacing
  sectionGap: string;
  entryGap: string;

  // Visual
  useAccentColor: boolean;
  accentElements: ("headings" | "borders" | "bullets" | "sidebar" | "header-band" | "shapes")[];

  // Page breaks
  avoidBreakBefore: string[]; // Section types to avoid page break before
  avoidBreakAfter: string[];  // Section types to avoid page break after
  avoidBreakInside: string[]; // Section types to avoid breaking inside
}

export const TEMPLATE_LAYOUTS: Record<TemplateId, TemplateLayoutConfig> = {
  classic: {
    columns: "single",
    headerStyle: "ruled",
    headingStyle: "uppercase",
    headingDecoration: "underline",
    sectionGap: "1.5rem",
    entryGap: "0.75rem",
    useAccentColor: true,
    accentElements: ["headings", "borders"],
    avoidBreakBefore: ["education", "experience", "projects"],
    avoidBreakAfter: ["personal", "summary"],
    avoidBreakInside: ["education", "experience", "projects"],
  },
  minimal: {
    columns: "single",
    headerStyle: "default",
    headingStyle: "capitalize",
    headingDecoration: "none",
    sectionGap: "2rem",
    entryGap: "1rem",
    useAccentColor: true,
    accentElements: ["headings"],
    avoidBreakBefore: ["education", "experience", "projects"],
    avoidBreakAfter: ["personal", "summary"],
    avoidBreakInside: ["education", "experience", "projects"],
  },
  modern: {
    columns: "single",
    headerStyle: "default",
    headingStyle: "uppercase",
    headingDecoration: "left-border",
    sectionGap: "1.5rem",
    entryGap: "0.75rem",
    useAccentColor: true,
    accentElements: ["headings", "borders", "bullets"],
    avoidBreakBefore: ["education", "experience", "projects"],
    avoidBreakAfter: ["personal", "summary"],
    avoidBreakInside: ["education", "experience", "projects"],
  },
  sidebar: {
    columns: "two-column",
    sidebarWidth: "35%",
    headerStyle: "default",
    headingStyle: "uppercase",
    headingDecoration: "none",
    sectionGap: "1.5rem",
    entryGap: "0.5rem",
    useAccentColor: true,
    accentElements: ["headings", "sidebar", "bullets"],
    avoidBreakBefore: ["education", "experience", "projects"],
    avoidBreakAfter: ["personal", "summary"],
    avoidBreakInside: ["education", "experience", "projects"],
  },
  "bold-header": {
    columns: "single",
    headerStyle: "band",
    headingStyle: "uppercase",
    headingDecoration: "none",
    sectionGap: "1.5rem",
    entryGap: "0.75rem",
    useAccentColor: true,
    accentElements: ["headings", "header-band", "bullets"],
    avoidBreakBefore: ["education", "experience", "projects"],
    avoidBreakAfter: ["personal", "summary"],
    avoidBreakInside: ["education", "experience", "projects"],
  },
  "creative-clean": {
    columns: "single",
    headerStyle: "accent-shapes",
    headingStyle: "capitalize",
    headingDecoration: "accent-line",
    sectionGap: "1.5rem",
    entryGap: "0.75rem",
    useAccentColor: true,
    accentElements: ["headings", "borders", "shapes", "bullets"],
    avoidBreakBefore: ["education", "experience", "projects"],
    avoidBreakAfter: ["personal", "summary"],
    avoidBreakInside: ["education", "experience", "projects"],
  },
};

// Function to merge appearance settings with template defaults
export function getEffectiveAppearance(
  appearance: AppearanceSettings,
  templateId: TemplateId
): AppearanceSettings & { layout: TemplateLayoutConfig } {
  const layout = TEMPLATE_LAYOUTS[templateId];
  return {
    ...appearance,
    templateId,
    layout,
  };
}