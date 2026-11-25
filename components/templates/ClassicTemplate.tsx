"use client";

import { cn } from "@/lib/utils/cn";
import type { Resume, AppearanceSettings, TemplateLayoutConfig, Section } from "@/lib/store/types";
import { format } from "date-fns";
import { AccentColor } from "@/components/templates/AccentColor";

interface ClassicTemplateProps {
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
function hasEntries(section: Section): section is Section & { entries: any[] } {
  return "entries" in section && Array.isArray(section.entries);
}

export function ClassicTemplate({ resume, appearance }: ClassicTemplateProps) {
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

  const sectionStyle = {
    fontFamily,
    fontSize: `${fontSize}pt`,
    lineHeight,
    color: "#111827",
  };

  const headingStyle = {
    fontFamily,
    fontSize: `${fontSize + 4}pt`,
    fontWeight: 700,
    color: accent.value,
    textTransform: layout.headingStyle === "uppercase" ? "uppercase" : "capitalize",
    borderBottom: layout.headingDecoration === "underline" ? `2px solid ${accent.value}` : "none",
    borderLeft: layout.headingDecoration === "left-border" ? `4px solid ${accent.value}` : "none",
    paddingLeft: layout.headingDecoration === "left-border" ? "8px" : "0",
    marginBottom: "0.5rem",
  };

  const entryTitleStyle = {
    fontFamily,
    fontSize: `${fontSize + 1}pt`,
    fontWeight: 600,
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

  return (
    <div style={containerStyle}>
      <AccentColor color={accent.value} lightColor={accent.light} />

      {/* Personal Section */}
      {resume.sections?.map((section) => {
        if (!section.visible) return null;
        if (!isPersonalSection(section)) return null;

        return (
          <div key={section.id} className="mb-6 pb-4 border-b-2" style={{ borderColor: accent.value }}>
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <h1 style={{ ...sectionStyle, fontSize: `${fontSize + 8}pt`, fontWeight: 700, color: "#111827", marginBottom: "0.25rem" }}>
                  {section.fullName || "Your Name"}
                </h1>
                {section.headline && (
                  <p style={{ ...sectionStyle, fontSize: `${fontSize + 2}pt`, color: accent.value, fontWeight: 500, marginBottom: "0.5rem" }}>
                    {section.headline}
                  </p>
                )}
              </div>
              <div className="text-right sm:text-left" style={sectionStyle}>
                {section.email && <div>{section.email}</div>}
                {section.phone && <div>{section.phone}</div>}
                {section.location && <div>{section.location}</div>}
                {section.linkedin && <div>{section.linkedin}</div>}
                {section.github && <div>{section.github}</div>}
                {section.portfolio && <div>{section.portfolio}</div>}
              </div>
            </div>
          </div>
        );
      })}

      {/* Other Sections */}
      {resume.sections?.map((section) => {
        if (!section.visible) return null;
        if (section.type === "personal") return null;

        return (
          <div key={section.id} className="mb-6" style={{ marginBottom: `${sectionSpacing}px` }}>
            {/* Section Heading */}
            <h2 style={headingStyle}>{section.title}</h2>

            {isSummarySection(section) && section.content && (
              <p style={{ ...sectionStyle, whiteSpace: "pre-wrap", textAlign: "justify" }}>
                {section.content}
              </p>
            )}

            {isSkillsSection(section) && section.groups && (
              <div className="space-y-3">
                {section.groups.map((group) => (
                  <div key={group.id}>
                    <h3 style={{ ...sectionStyle, fontSize: `${fontSize}pt`, fontWeight: 600, color: "#374151", marginBottom: "0.25rem" }}>
                      {group.name}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {group.skills?.map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-1 rounded text-xs font-medium"
                          style={{
                            backgroundColor: accent.light,
                            color: accent.value,
                            border: `1px solid ${accent.value}`,
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {hasEntries(section) && (
              <div className="space-y-4" style={{ gap: "1rem" }}>
                {section.entries.map((entry) => (
                  <div key={entry.id} className="border-l-2 pl-4" style={{ borderColor: accent.value }}>
                    {/* Entry Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-1">
                      <div>
                        {entry.role && (
                          <h3 style={entryTitleStyle}>{entry.role}</h3>
                        )}
                        {entry.company && (
                          <h4 style={entrySubtitleStyle}>{entry.company}</h4>
                        )}
                        {entry.institution && (
                          <h3 style={entryTitleStyle}>{entry.institution}</h3>
                        )}
                        {entry.degree && entry.field && (
                          <h4 style={entrySubtitleStyle}>{entry.degree} in {entry.field}</h4>
                        )}
                        {entry.name && (
                          <h3 style={entryTitleStyle}>{entry.name}</h3>
                        )}
                        {entry.title && (
                          <h3 style={entryTitleStyle}>{entry.title}</h3>
                        )}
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
                              <span key={tech} className="px-1.5 py-0.5 rounded text-xs" style={{ backgroundColor: accent.light, color: accent.value }}>
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bullets */}
                    {entry.bullets && entry.bullets.length > 0 && (
                      <ul className="space-y-1 ml-4 list-disc" style={bulletStyle}>
                        {entry.bullets.map((bullet: string, i: number) => (
                          <li key={i}>{bullet}</li>
                        ))}
                      </ul>
                    )}

                    {/* Description for certifications, achievements, languages, extracurriculars */}
                    {entry.description && (
                      <p style={{ ...sectionStyle, marginTop: "0.5rem" }}>{entry.description}</p>
                    )}

                    {entry.proficiency && (
                      <p style={{ ...sectionStyle, marginTop: "0.5rem" }}>Proficiency: {entry.proficiency}</p>
                    )}

                    {entry.coursework && (
                      <p style={{ ...sectionStyle, marginTop: "0.5rem" }}><strong>Coursework:</strong> {entry.coursework}</p>
                    )}

                    {entry.honors && (
                      <p style={{ ...sectionStyle, marginTop: "0.5rem" }}><strong>Honors:</strong> {entry.honors}</p>
                    )}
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