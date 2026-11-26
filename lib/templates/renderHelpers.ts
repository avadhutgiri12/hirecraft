import type {
  CertificationsSection,
  EntryBasedSection,
  LanguagesSection,
  PersonalSection,
  ResumeEntry,
  Section,
  SkillsSection,
  SummarySection,
} from "@/lib/store/types";
import { getAccentColorVariations } from "@/lib/templates/tokens";
import { formatDate, type DateFormat } from "@/lib/utils/dates";

export function getAccentPalette(accentColor: string) {
  const vars = getAccentColorVariations(accentColor);
  return {
    value: vars.base,
    light: vars.light,
    lighter: vars.lighter,
    dark: vars.dark,
  };
}

export function isPersonalSection(section: Section): section is PersonalSection {
  return section.type === "personal";
}

export function isSummarySection(section: Section): section is SummarySection {
  return section.type === "summary";
}

export function isSkillsSection(section: Section): section is SkillsSection {
  return section.type === "skills";
}

export function isLanguagesSection(section: Section): section is LanguagesSection {
  return section.type === "languages";
}

export function isCertificationsSection(
  section: Section
): section is CertificationsSection {
  return section.type === "certifications";
}

export function hasEntries(section: Section): section is EntryBasedSection {
  return "entries" in section && Array.isArray(section.entries);
}

export function getEntryPrimaryTitle(entry: ResumeEntry): string | undefined {
  if ("role" in entry && entry.role) return entry.role;
  if ("institution" in entry && entry.institution) return entry.institution;
  if ("name" in entry && entry.name) return entry.name;
  if ("title" in entry && entry.title) return entry.title;
  if ("language" in entry && entry.language) return entry.language;
  return undefined;
}

export function getEntrySubtitle(entry: ResumeEntry): string | undefined {
  if ("company" in entry && entry.company) return entry.company;
  if ("degree" in entry) {
    if (entry.degree && entry.field) return `${entry.degree} in ${entry.field}`;
    if (entry.degree) return entry.degree;
    if (entry.field) return entry.field;
  }
  if ("issuer" in entry && entry.issuer) return entry.issuer;
  if ("organization" in entry && entry.organization) return entry.organization;
  return undefined;
}

export function getEntryDateText(
  entry: ResumeEntry,
  dateFormat: DateFormat
): string {
  if ("date" in entry && entry.date) {
    return formatDate(entry.date, dateFormat);
  }
  const start = "startDate" in entry && entry.startDate
    ? formatDate(entry.startDate, dateFormat)
    : "";
  const isPresent = "isPresent" in entry && Boolean(entry.isPresent);
  const end = isPresent
    ? "Present"
    : "endDate" in entry && entry.endDate
      ? formatDate(entry.endDate, dateFormat)
      : "";

  if (start && end) return `${start} – ${end}`;
  return start || end;
}

export function getEducationGradeText(entry: ResumeEntry): string | undefined {
  if (!("useCgpa" in entry)) return undefined;
  if (entry.useCgpa && entry.cgpa) return `CGPA: ${entry.cgpa}`;
  if (!entry.useCgpa && entry.percentage) return entry.percentage;
  if (entry.cgpa) return `CGPA: ${entry.cgpa}`;
  if (entry.percentage) return entry.percentage;
  return undefined;
}

export function ensureExternalHref(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getContactItems(personal: PersonalSection): string[] {
  const items = [
    personal.email,
    personal.phone,
    personal.location,
    personal.linkedin,
    personal.github,
    personal.portfolio,
    ...(personal.otherLinks || [])
      .filter((l) => l.url?.trim())
      .map((l) => (l.label?.trim() ? `${l.label}: ${l.url}` : l.url)),
  ];
  return items.filter((item): item is string => Boolean(item && item.trim()));
}
