"use client";

import { cn } from "@/lib/utils/cn";
import type { Resume, AppearanceSettings, TemplateLayoutConfig, Section } from "@/lib/store/types";
import { format } from "date-fns";
import { AccentColor } from "@/components/templates/AccentColor";

interface SidebarTemplateProps {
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
function isPersonalSection(section: Section): section is Section & { type: "personal" } {
  return section.type === "personal";
}
function isSummarySection(section: Section): section is Section & { type: "summary"; content: string } {
  return section.type === "summary";
}
function isSkillsSection(section: Section): section is Section & { type: "skills"; groups: any[] } {
  return section.type === "skills";
}
function isLanguagesSection(section: Section): section is Section & { type: "languages"; entries: any[] } {
  return section.type === "languages";
}
function isCertificationsSection(section: Section): section is Section & { type: "certifications"; entries: any[] } {
  return section.type === "certifications";
}
function hasEntries(section: Section): section is Section & { entries: any[] } {
  return "entries" in section && Array.isArray(section.entries);
}

export function SidebarTemplate({ resume, appearance }: SidebarTemplateProps) {
  const { accentColor, fontFamily, fontSize, lineHeight, sectionSpacing, margins, dateFormat } = appearance;
  const accent = getAccentColor(accentColor);
  const layout = appearance.layout;
  const sidebarWidth = layout.sidebarWidth || "35%";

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
  const negativeMargin = `-${margins.top}px 0 -${margins.bottom}px -${margins.left}px`;

  const sectionStyle = {
    fontFamily,
    fontSize: `${fontSize}pt`,
    lineHeight,
    color: "#111827",
  };

  const sidebarHeadingStyle = {
    fontFamily,
    fontSize: `${fontSize + 1}pt`,
    fontWeight: 700,
    color: "white",
    textTransform: layout.headingStyle === "uppercase" ? "uppercase" : "capitalize",
    marginBottom: "0.75rem",
  };

  const mainHeadingStyle = {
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
    fontWeight: 600,
    color: "#111827",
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
    display: "flex",
    ...sectionStyle,
  };

  // Split sections: personal, summary, skills, languages go to sidebar
  const sidebarSectionTypes = ["personal", "summary", "skills", "languages", "certifications"];
  const sidebarSections = resume.sections?.filter((s) => s.visible && sidebarSectionTypes.includes(s.type)).sort((a, b) => a.order - b.order) || [];
  const mainSections = resume.sections?.filter((s) => s.visible && !sidebarSectionTypes.includes(s.type)).sort((a, b) => a.order - b.order) || [];

  return (
    <div style={containerStyle}>
      <AccentColor color={accent.value} lightColor={accent.light} />

      {/* Sidebar */}
      <aside style={{ width: sidebarWidth, backgroundColor: accent.value, color: "white", padding: "2rem 1.5rem", borderRadius: "8px 0 0 8px", margin: negativeMargin, paddingLeft: `${margins.left}px`, paddingRight: `${margins.right}px` }}>
        {sidebarSections.map((section) => (
          <div key={section.id} className="mb-6">
            <h2 style={sidebarHeadingStyle}>{section.title}</h2>

            {isPersonalSection(section) && (
              <div className="space-y-3">
                {section.fullName && <h1 style={{ ...sectionStyle, fontSize: `${fontSize + 6}pt`, fontWeight: 700, color: "white", marginBottom: "0.25rem" }}>{section.fullName}</h1>}
                {section.headline && <p style={{ ...sectionStyle, fontSize: `${fontSize + 1}pt`, opacity: 0.9 }}>{section.headline}</p>}
                <div className="space-y-2 pt-2 border-t" style={{ borderColor: "rgba(255,255,255,0.2)" }}>
                  {section.email && <div style={{ fontSize: `${fontSize - 1}pt` }}>✉ {section.email}</div>}
                  {section.phone && <div style={{ fontSize: `${fontSize - 1}pt` }}>📞 {section.phone}</div>}
                  {section.location && <div style={{ fontSize: `${fontSize - 1}pt` }}>📍 {section.location}</div>}
                  {section.linkedin && <div style={{ fontSize: `${fontSize - 1}pt` }}>🔗 {section.linkedin}</div>}
                  {section.github && <div style={{ fontSize: `${fontSize - 1}pt` }}>💻 {section.github}</div>}
                  {section.portfolio && <div style={{ fontSize: `${fontSize - 1}pt` }}>🌐 {section.portfolio}</div>}
                </div>
              </div>
            )}

            {isSummarySection(section) && section.content && (
              <p style={{ ...sectionStyle, whiteSpace: "pre-wrap", lineHeight: "1.7", opacity: 0.95 }}>{section.content}</p>
            )}

            {isSkillsSection(section) && section.groups && (
              <div className="space-y-4">
                {section.groups.map((group) => (
                  <div key={group.id}>
                    <h3 style={{ ...sectionStyle, fontSize: `${fontSize}pt`, fontWeight: 600, opacity: 0.9, marginBottom: "0.35rem" }}>{group.name}</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {group.skills?.map((skill) => (
                        <span key={skill} className="px-2 py-1 rounded text-xs font-medium" style={{ backgroundColor: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)" }}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {isLanguagesSection(section) && (
              <div className="space-y-2">
                {section.entries.map((entry) => (
                  <div key={entry.id} className="flex justify-between items-center">
                    <span>{entry.language}</span>
                    <span style={{ opacity: 0.8, fontSize: `${fontSize - 1}pt` }}>{entry.proficiency}</span>
                  </div>
                ))}
              </div>
            )}

            {isCertificationsSection(section) && (
              <div className="space-y-3">
                {section.entries.map((entry) => (
                  <div key={entry.id}>
                    <div style={{ fontWeight: 600 }}>{entry.name}</div>
                    <div style={{ opacity: 0.8, fontSize: `${fontSize - 1}pt` }}>{entry.issuer}</div>
                    <div style={{ opacity: 0.7, fontSize: `${fontSize - 2}pt` }}>{formatDate(entry.date)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: `0 ${margins.left}px ${margins.right}px` }}>
        {mainSections.map((section) => (
          <div key={section.id} className="mb-8" style={{ marginBottom: `${sectionSpacing}px` }}>
            <h2 style={mainHeadingStyle}>{section.title}</h2>

            {isSkillsSection(section) && section.groups && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {section.groups.map((group) => (
                  <div key={group.id} className="p-3 rounded-lg" style={{ backgroundColor: accent.light + "20", border: `1px solid ${accent.light}` }}>
                    <h3 style={{ ...sectionStyle, fontSize: `${fontSize}pt`, fontWeight: 700, color: accent.value, marginBottom: "0.5rem", textTransform: "uppercase", letterSpacing: "0.02em" }}>
                      {group.name}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {group.skills?.map((skill) => (
                        <span key={skill} className="px-2 py-1 rounded text-xs font-medium" style={{ backgroundColor: accent.value, color: "white" }}>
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
                  <div key={entry.id} className="relative pl-4" style={{ borderLeft: `3px solid ${accent.value}` }}>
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
                              <span key={tech} className="px-2 py-0.5 rounded text-xs font-medium" style={{ backgroundColor: accent.value, color: "white" }}>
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
        ))}
      </main>
    </div>
  );
}