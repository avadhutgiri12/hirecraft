export type TemplateId =
  | "classic"
  | "minimal"
  | "modern"
  | "sidebar"
  | "bold-header"
  | "creative-clean";

export type TemplateCategory = "ats-friendly" | "designer";

export interface TemplateConfig {
  id: TemplateId;
  name: string;
  category: TemplateCategory;
  description: string;
  thumbnail: string; // Base64 or data URL for preview
}

export type SectionType =
  | "personal"
  | "summary"
  | "education"
  | "experience"
  | "projects"
  | "skills"
  | "certifications"
  | "achievements"
  | "languages"
  | "extracurriculars"
  | "custom";

export interface BaseSection {
  id: string;
  type: SectionType;
  title: string;
  visible: boolean;
  order: number;
}

export interface PersonalSection extends BaseSection {
  type: "personal";
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
  otherLinks: Array<{ label: string; url: string }>;
}

export interface SummarySection extends BaseSection {
  type: "summary";
  content: string;
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  cgpa?: string;
  percentage?: string;
  useCgpa: boolean;
  location: string;
  coursework: string;
  honors: string;
}

export interface EducationSection extends BaseSection {
  type: "education";
  entries: EducationEntry[];
}

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  isPresent: boolean;
  bullets: string[];
}

export interface ExperienceSection extends BaseSection {
  type: "experience";
  entries: ExperienceEntry[];
}

export interface ProjectEntry {
  id: string;
  name: string;
  techStack: string[];
  link: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

export interface ProjectsSection extends BaseSection {
  type: "projects";
  entries: ProjectEntry[];
}

export interface SkillGroup {
  id: string;
  name: string;
  skills: string[];
}

export interface SkillsSection extends BaseSection {
  type: "skills";
  groups: SkillGroup[];
}

export interface CertificationEntry {
  id: string;
  name: string;
  issuer: string;
  date: string;
  link: string;
}

export interface CertificationsSection extends BaseSection {
  type: "certifications";
  entries: CertificationEntry[];
}

export interface AchievementEntry {
  id: string;
  title: string;
  description: string;
  date: string;
}

export interface AchievementsSection extends BaseSection {
  type: "achievements";
  entries: AchievementEntry[];
}

export interface LanguageEntry {
  id: string;
  language: string;
  proficiency: string;
}

export interface LanguagesSection extends BaseSection {
  type: "languages";
  entries: LanguageEntry[];
}

export interface ExtracurricularEntry {
  id: string;
  role: string;
  organization: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface ExtracurricularsSection extends BaseSection {
  type: "extracurriculars";
  entries: ExtracurricularEntry[];
}

export interface CustomSection extends BaseSection {
  type: "custom";
  entries: Array<{ id: string; content: string }>;
}

export type Section =
  | PersonalSection
  | SummarySection
  | EducationSection
  | ExperienceSection
  | ProjectsSection
  | SkillsSection
  | CertificationsSection
  | AchievementsSection
  | LanguagesSection
  | ExtracurricularsSection
  | CustomSection;

export interface AppearanceSettings {
  templateId: TemplateId;
  accentColor: string;
  fontFamily: string;
  fontSize: number; // base font size in px
  lineHeight: number;
  sectionSpacing: number; // spacing between sections in px
  entrySpacing: number; // spacing between entries in px
  margins: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  dateFormat: "MMM YYYY" | "MM/YYYY" | "YYYY-MM" | "MMMM YYYY";
  accentElements: ("headings" | "borders" | "bullets" | "sidebar" | "header-band" | "shapes")[];
}

export interface Resume {
  id: string;
  name: string;
  templateId: TemplateId;
  appearance: AppearanceSettings;
  sections: Section[];
  jobDescription?: string;
  atsScore?: number;
  atsBreakdown?: Record<string, number>;
  createdAt: string;
  updatedAt: string;
}

export interface AIProviderSettings {
  id: string;
  name: string;
  apiKey: string;
  model: string;
  baseUrl?: string; // For custom OpenAI-compatible endpoints
  isActive: boolean;
}

export interface AISettings {
  providers: AIProviderSettings[];
  activeProviderId: string | null;
}

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  templateId: "classic",
  accentColor: "#2563eb",
  fontFamily: "Inter",
  fontSize: 11,
  lineHeight: 1.5,
  sectionSpacing: 16,
  entrySpacing: 8,
  margins: { top: 20, bottom: 20, left: 20, right: 20 },
  dateFormat: "MMM YYYY",
  accentElements: ["headings", "borders"],
};

export const ATS_SAFE_FONTS = [
  "Inter",
  "Roboto",
  "Lato",
  "Open Sans",
  "Source Sans Pro",
  "Times New Roman",
  "Georgia",
  "Arial",
  "Helvetica",
] as const;

export type ATSSafeFont = (typeof ATS_SAFE_FONTS)[number];

export const ACCENT_COLOR_PRESETS = [
  "#2563eb", // Blue
  "#16a34a", // Green
  "#ea580c", // Orange
  "#9333ea", // Purple
  "#dc2626", // Red
  "#0891b2", // Cyan
  "#7c3aed", // Violet
  "#db2777", // Pink
] as const;

// Template layout configuration - single source of truth for both HTML preview and PDF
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