import type { TemplateConfig, TemplateId, AppearanceSettings, TemplateLayoutConfig } from "@/lib/store/types";

// Helper to create SVG data URLs for template thumbnails
const createThumbnail = (svg: string) => `data:image/svg+xml;base64,${btoa(svg)}`;

// Classic: Single column with ruled headings
const classicThumbnail = createThumbnail(`
<svg width="210" height="297" viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg">
  <rect width="210" height="297" fill="white"/>
  <rect x="20" y="20" width="170" height="60" fill="#1e40af" rx="4"/>
  <rect x="20" y="90" width="170" height="4" fill="#1e40af"/>
  <rect x="20" y="110" width="170" height="12" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="130" width="120" height="12" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="150" width="170" height="4" fill="#1e40af"/>
  <rect x="20" y="170" width="170" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="190" width="170" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="210" width="170" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="230" width="170" height="4" fill="#1e40af"/>
  <rect x="20" y="250" width="170" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="270" width="170" height="10" fill="#e5e7eb" rx="2"/>
</svg>
`);

// Minimal: Clean whitespace-heavy layout
const minimalThumbnail = createThumbnail(`
<svg width="210" height="297" viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg">
  <rect width="210" height="297" fill="white"/>
  <rect x="20" y="30" width="170" height="40" fill="#374151" rx="2"/>
  <rect x="20" y="90" width="170" height="8" fill="#9ca3af" rx="2"/>
  <rect x="20" y="120" width="170" height="8" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="140" width="170" height="8" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="180" width="170" height="8" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="200" width="170" height="8" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="240" width="170" height="8" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="260" width="170" height="8" fill="#e5e7eb" rx="2"/>
</svg>
`);

// Modern: Single column with accent color on headings (left border)
const modernThumbnail = createThumbnail(`
<svg width="210" height="297" viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg">
  <rect width="210" height="297" fill="white"/>
  <rect x="20" y="20" width="170" height="50" fill="#111827" rx="4"/>
  <rect x="20" y="90" width="4" height="20" fill="#1e40af"/>
  <rect x="30" y="90" width="160" height="20" fill="#1e40af" rx="2"/>
  <rect x="20" y="130" width="4" height="14" fill="#1e40af"/>
  <rect x="30" y="130" width="140" height="14" fill="#e5e7eb" rx="2"/>
  <rect x="30" y="150" width="160" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="180" width="4" height="20" fill="#1e40af"/>
  <rect x="30" y="180" width="140" height="20" fill="#1e40af" rx="2"/>
  <rect x="20" y="220" width="4" height="14" fill="#1e40af"/>
  <rect x="30" y="220" width="140" height="14" fill="#e5e7eb" rx="2"/>
  <rect x="30" y="240" width="160" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="30" y="260" width="160" height="10" fill="#e5e7eb" rx="2"/>
</svg>
`);

// Sidebar: Two-column layout with colored sidebar
const sidebarThumbnail = createThumbnail(`
<svg width="210" height="297" viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg">
  <rect width="210" height="297" fill="white"/>
  <rect x="0" y="0" width="75" height="297" fill="#1e40af"/>
  <rect x="10" y="20" width="55" height="55" fill="#dbeafe" rx="4"/>
  <rect x="10" y="90" width="55" height="8" fill="#dbeafe" rx="2"/>
  <rect x="10" y="110" width="55" height="8" fill="#dbeafe" rx="2"/>
  <rect x="10" y="130" width="55" height="8" fill="#dbeafe" rx="2"/>
  <rect x="10" y="160" width="55" height="8" fill="#dbeafe" rx="2"/>
  <rect x="10" y="180" width="55" height="8" fill="#dbeafe" rx="2"/>
  <rect x="85" y="20" width="115" height="40" fill="#111827" rx="2"/>
  <rect x="85" y="80" width="115" height="4" fill="#1e40af"/>
  <rect x="85" y="100" width="115" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="85" y="120" width="115" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="85" y="150" width="115" height="4" fill="#1e40af"/>
  <rect x="85" y="170" width="115" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="85" y="190" width="115" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="85" y="220" width="115" height="4" fill="#1e40af"/>
  <rect x="85" y="240" width="115" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="85" y="260" width="115" height="10" fill="#e5e7eb" rx="2"/>
</svg>
`);

// Bold Header: Large colored header band
const boldHeaderThumbnail = createThumbnail(`
<svg width="210" height="297" viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg">
  <rect width="210" height="297" fill="white"/>
  <rect x="0" y="0" width="210" height="80" fill="#1e40af" rx="0"/>
  <rect x="20" y="15" width="170" height="50" fill="#dbeafe" rx="4"/>
  <rect x="20" y="100" width="170" height="4" fill="#1e40af"/>
  <rect x="20" y="120" width="170" height="14" fill="#1e40af" rx="2"/>
  <rect x="20" y="150" width="170" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="170" width="170" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="200" width="170" height="4" fill="#1e40af"/>
  <rect x="20" y="220" width="170" height="14" fill="#1e40af" rx="2"/>
  <rect x="20" y="250" width="170" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="270" width="170" height="10" fill="#e5e7eb" rx="2"/>
</svg>
`);

// Creative Clean: Clean layout with accent shapes
const creativeCleanThumbnail = createThumbnail(`
<svg width="210" height="297" viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg">
  <rect width="210" height="297" fill="white"/>
  <rect x="20" y="20" width="4" height="40" fill="#1e40af"/>
  <rect x="28" y="20" width="162" height="40" fill="#111827" rx="2"/>
  <rect x="20" y="80" width="170" height="4" fill="#1e40af"/>
  <rect x="20" y="100" width="4" height="18" fill="#1e40af"/>
  <rect x="28" y="100" width="162" height="18" fill="#dbeafe" rx="2"/>
  <rect x="20" y="135" width="4" height="14" fill="#1e40af"/>
  <rect x="28" y="135" width="140" height="14" fill="#e5e7eb" rx="2"/>
  <rect x="28" y="155" width="162" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="20" y="185" width="4" height="18" fill="#1e40af"/>
  <rect x="28" y="185" width="140" height="18" fill="#dbeafe" rx="2"/>
  <rect x="20" y="220" width="4" height="14" fill="#1e40af"/>
  <rect x="28" y="220" width="140" height="14" fill="#e5e7eb" rx="2"/>
  <rect x="28" y="240" width="162" height="10" fill="#e5e7eb" rx="2"/>
  <rect x="28" y="260" width="162" height="10" fill="#e5e7eb" rx="2"/>
</svg>
`);

export const TEMPLATE_DEFINITIONS: Record<TemplateId, TemplateConfig> = {
  classic: {
    id: "classic",
    name: "Classic",
    category: "ats-friendly",
    description: "Traditional serif-leaning layout with ruled section headings. Timeless and professional.",
    thumbnail: classicThumbnail,
  },
  minimal: {
    id: "minimal",
    name: "Minimal",
    category: "ats-friendly",
    description: "Clean, whitespace-heavy layout with plain typography. Maximum readability.",
    thumbnail: minimalThumbnail,
  },
  modern: {
    id: "modern",
    name: "Modern",
    category: "ats-friendly",
    description: "Single column with tasteful accent color on headings. Contemporary and clean.",
    thumbnail: modernThumbnail,
  },
  sidebar: {
    id: "sidebar",
    name: "Sidebar",
    category: "designer",
    description: "Two-column layout with colored sidebar for contact and skills. Great for humans, but some ATS may parse multi-column layouts poorly.",
    thumbnail: sidebarThumbnail,
  },
  "bold-header": {
    id: "bold-header",
    name: "Bold Header",
    category: "designer",
    description: "Large colored header band with name and role. Eye-catching for human reviewers.",
    thumbnail: boldHeaderThumbnail,
  },
  "creative-clean": {
    id: "creative-clean",
    name: "Creative Clean",
    category: "designer",
    description: "Clean layout with accent shapes and distinctive heading style. Modern visual appeal.",
    thumbnail: creativeCleanThumbnail,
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