"use client";

import { cn } from "@/lib/utils/cn";
import type { Resume, AppearanceSettings, TemplateLayoutConfig, Section } from "@/lib/store/types";
import { format } from "date-fns";
import { AccentColor } from "@/components/templates/AccentColor";

interface BoldHeaderTemplateProps {
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
}

const accentColors = [
  { name: "Blue", value: "#1e40af", light: "#dbeafe" },
  { name: "Emerald", value: "#065f46", light: "#d1fae5" },
  { name: "Violet", value: "#5b21b6", light: "#ede9fe" },
  { name: "Rose", value: "#9f1239", light: "#fce7f3" },
  { name: "Amber", value: "#92400e", light: "#fef3c7" },
  { name: "Slate", value: "#334155", light: "#e2e8f0" },
];

function getAccentColor(value: string) {
  return accentColors.find((c) => c.value === value) || accentColors[0];
}

// Type guards for section types
function isPersonalSection(section: Section): section is Section & { type: "personal"; fullName?: string; headline?: string; email?: string; phone?: string; location?: string; linkedin?: string; github?: string; portfolio?: string } {
  return section.type === "personal";
}
function isSummarySection(section: Section): section is Section & { type: "summary"; content: string } {
  return section.type === "summary";
}
function isSkillsSection(section: Section): section is Section & { type: "skills"; groups: any[] } {
  return section.type === "skills";
}
function hasEntries(section: Section): section is Section & { entries: any[] } {
  return "entries" in section && Array.isArray(section.entries);
}

export function BoldHeaderTemplate({ resume, appearance }: BoldHeaderTemplateProps) {
  const { accentColor, fontFamily, fontSize, lineHeight, sectionSpacing, margins, dateFormat } = appearance;
  const accent = getAccentColor(accentColor);
  const layout = appearance.layout;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    try {
      return format(new Date(dateStr), dateFormat);
    } catch {
      return dateStr;
    }
  };

  // Convert margins object to CSS padding string
  const paddingStyle = `${margins.top}px ${margins.right}px ${margins.bottom}px ${margins.left}px`;
  const negativeMargin = `-${margins.top}px -${margins.right}px 2rem -${margins.left}px`;

  const sectionStyle = {
    fontFamily,
    fontSize: `${fontSize}pt`,
    lineHeight,
    color: "#111827",
  };

  const headingStyle = {
    fontFamily,
    fontSize: `${fontSize + 3}pt`,
    fontWeight: 700,
    color: accent.value,
    textTransform: layout.headingStyle === "uppercase" ? "uppercase" : "capitalize",
    marginBottom: "0.75rem",
    paddingBottom: "0.35rem",
    borderBottom: `2px solid ${accent.value}`,
  };

  const entryTitleStyle = {
    fontFamily,
    fontSize: `${fontSize + 1}pt`,
    fontWeight: 700,
    color: accent.value,
  };

  const entrySubtitleStyle = {
    fontFamily,
    fontSize: `${fontSize}pt`,
    fontWeight: 500,
    color: "#374151",
  };

  const entryMetaStyle = {
    fontFamily,
    fontSize: `${fontSize - 1}pt`,
    color: "#6b7280",
  };

  const bulletStyle = {
    fontFamily,
    fontSize: `${fontSize}pt`,
    lineHeight: "1.6",
    color: "#1f2937",
  };

  const containerStyle = {
    padding: paddingStyle,
    maxWidth: "794px",
    margin: "0 auto",
    background: "white",
    minHeight: "1122px",
    ...sectionStyle,
  };

  // Find personal section for header
  const personalSection = resume.sections?.find((s): s is Section & { type: "personal"; fullName?: string; headline?: string; email?: string; phone?: string; location?: string; linkedin?: string; github?: string; portfolio?: string } => isPersonalSection(s) && s.visible);

  return (
    <div style={containerStyle}>
      <AccentColor color={accent.value} lightColor={accent.light} />

      {/* Bold Header Band */}
      <header className="mb-8 relative" style={{ margin: negativeMargin, padding: `1.5rem ${margins.left}px ${margins.right}px`, backgroundColor: accent.value, borderRadius: "8px 8px 0 0" }}>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 style={{ ...sectionStyle, fontSize: `${fontSize + 10}pt`, fontWeight: 800, color: "white", marginBottom: "0.25rem", textTransform: "uppercase", letterSpacing: "0.02em" }}>
              {personalSection?.fullName || "Your Name"}
            </h1>
            {personalSection?.headline && (
              <p style={{ ...sectionStyle, fontSize: `${fontSize + 3}pt`, color: accent.light, fontWeight: 400, marginBottom: "0.5rem" }}>
                {personalSection.headline}
              </p>
            )}
          </div>
          <div className="text-right sm:text-left" style={{ fontFamily, fontSize: `${fontSize - 1}pt`, color: accent.light }}>
            {personalSection?.email && <div>✉ {personalSection.email}</div>}
            {personalSection?.phone && <div>📞 {personalSection.phone}</div>}
            {personalSection?.location && <div>📍 {personalSection.location}</div>}
            {personalSection?.linkedin && <div>🔗 {personalSection.linkedin}</div>}
            {personalSection?.github && <div>💻 {personalSection.github}</div>}
            {personalSection?.portfolio && <div>🌐 {personalSection.portfolio}</div>}
          </div>
        </div>
      </header>

      {/* Other Sections */}
      {resume.sections?.map((section) => {
        if (!section.visible) return null;
        if (section.type === "personal") return null;

        return (
          <div key={section.id} className="mb-8" style={{ marginBottom: `${sectionSpacing}px` }}>
            <h2 style={headingStyle}>{section.title}</h2>

            {isSummarySection(section) && section.content && (
              <p style={{ ...sectionStyle, whiteSpace: "pre-wrap", textAlign: "justify", lineHeight: "1.8" }}>
                {section.content}
              </p>
            )}

            {isSkillsSection(section) && section.groups && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {section.groups.map((group) => (
                  <div key={group.id} className="p-4 rounded-lg" style={{ backgroundColor: accent.light + "30", border: `2px solid ${accent.value}` }}>
                    <h3 style={{ ...sectionStyle, fontSize: `${fontSize}pt`, fontWeight: 700, color: accent.value, marginBottom: "0.5rem", textTransform: "uppercase", letterSpacing: "0.02em" }}>
                      {group.name}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {group.skills?.map((skill) => (
                        <span key={skill} className="px-3 py-1 rounded text-xs font-semibold" style={{ backgroundColor: accent.value, color: "white" }}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {hasEntries(section) && (
              <div className="space-y-5">
                {section.entries.map((entry) => (
                  <div key={entry.id} className="relative" style={{ borderLeft: `5px solid ${accent.value}`, paddingLeft: "1rem", backgroundColor: accent.light + "10", padding: "1rem 1rem 1rem 1.5rem", borderRadius: "0 8px 8px 0" }}>
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                      <div>
                        {entry.role && <h3 style={entryTitleStyle}>{entry.role}</h3>}
                        {entry.company && <h4 style={entrySubtitleStyle}>{entry.company}</h4>}
                        {entry.institution && <h3 style={entryTitleStyle}>{entry.institution}</h3>}
                        {entry.degree && entry.field && <h4 style={entrySubtitleStyle}>{entry.degree} in {entry.field}</h4>}
                        {entry.name && <h3 style={entryTitleStyle}>{entry.name}</h3>}
                        {entry.title && <h3 style={entryTitleStyle}>{entry.title}</h3>}
                      </div>
                      <div className="text-right sm:text-left" style={entryMetaStyle}>
                        {entry.location && <div>{entry.location}</div>}
                        <div>
                          {formatDate(entry.startDate)}
                          {entry.endDate && ` – ${formatDate(entry.endDate)}`}
                          {entry.isPresent && " – Present"}
                        </div>
                        {entry.cgpa && <div>CGPA: {entry.cgpa}</div>}
                        {entry.percentage && <div>{entry.percentage}</div>}
                        {entry.link && <div><a href={entry.link} style={{ color: accent.value }}>{entry.link}</a></div>}
                        {entry.techStack && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {entry.techStack.map((tech: string) => (
                              <span key={tech} className="px-2 py-0.5 rounded text-xs font-semibold" style={{ backgroundColor: accent.value, color: "white" }}>
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {entry.bullets && entry.bullets.length > 0 && (
                      <ul className="space-y-1.5 ml-4 list-disc" style={bulletStyle}>
                        {entry.bullets.map((bullet: string, i: number) => (
                          <li key={i}>{bullet}</li>
                        ))}
                      </ul>
                    )}

                    {entry.description && <p style={{ ...sectionStyle, marginTop: "0.5rem" }}>{entry.description}</p>}
                    {entry.proficiency && <p style={{ ...sectionStyle, marginTop: "0.5rem" }}>Proficiency: {entry.proficiency}</p>}
                    {entry.coursework && <p style={{ ...sectionStyle, marginTop: "0.5rem" }}><strong>Coursework:</strong> {entry.coursework}</p>}
                    {entry.honors && <p style={{ ...sectionStyle, marginTop: "0.5rem" }}><strong>Honors:</strong> {entry.honors}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}