"use client";

import type { Resume, AppearanceSettings, TemplateLayoutConfig } from "@/lib/store/types";
import {
  ensureExternalHref,
  getAccentPalette,
  getContactItems,
  getEducationGradeText,
  getEntryDateText,
  getEntryPrimaryTitle,
  getEntrySubtitle,
  hasEntries,
  isPersonalSection,
  isSkillsSection,
  isSummarySection,
} from "@/lib/templates/renderHelpers";

interface BoldHeaderTemplateProps {
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
}

export function BoldHeaderTemplate({ resume, appearance }: BoldHeaderTemplateProps) {
  const {
    accentColor,
    fontFamily,
    fontSize,
    lineHeight,
    sectionSpacing,
    entrySpacing,
    margins,
    dateFormat,
  } = appearance;
  const accent = getAccentPalette(accentColor);
  const layout = appearance.layout;

  const visibleSections = [...(resume.sections || [])]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const personalSection = visibleSections.find(isPersonalSection);
  const bodySections = visibleSections.filter((s) => s.type !== "personal");

  const sectionStyle = {
    fontFamily,
    fontSize: `${fontSize}pt`,
    lineHeight,
    color: "#111827",
  };

  const headingStyle: React.CSSProperties = {
    fontFamily,
    fontSize: `${fontSize + 2.5}pt`,
    fontWeight: 700,
    color: accent.value,
    textTransform: layout.headingStyle === "uppercase" ? "uppercase" : "capitalize",
    marginBottom: "0.5rem",
    paddingBottom: "2px",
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

  return (
    <div
      style={{
        maxWidth: "794px",
        margin: "0 auto",
        background: "white",
        minHeight: "1122px",
        ...sectionStyle,
      }}
    >
      {personalSection && (
        <header
          style={{
            backgroundColor: accent.value,
            padding: `${Math.max(20, margins.top)}px ${margins.right}px 20px ${margins.left}px`,
            color: "white",
            marginBottom: `${sectionSpacing}px`,
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div>
              <h1
                style={{
                  ...sectionStyle,
                  fontSize: `${fontSize + 10}pt`,
                  fontWeight: 800,
                  color: "white",
                  marginBottom: "0.2rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.02em",
                }}
              >
                {personalSection.fullName || "Your Name"}
              </h1>
              {personalSection.headline && (
                <p
                  style={{
                    ...sectionStyle,
                    fontSize: `${fontSize + 2}pt`,
                    color: "rgba(255,255,255,0.92)",
                    fontWeight: 400,
                  }}
                >
                  {personalSection.headline}
                </p>
              )}
            </div>
            <div className="sm:text-right text-left space-y-0.5" style={{ fontFamily, fontSize: `${fontSize - 1}pt`, color: "rgba(255,255,255,0.9)" }}>
              {getContactItems(personalSection).map((item, idx) => (
                <div key={idx}>{item}</div>
              ))}
            </div>
          </div>
        </header>
      )}

      <div style={{ padding: `0 ${margins.right}px ${margins.bottom}px ${margins.left}px` }}>
        {bodySections.map((section) => (
          <section key={section.id} style={{ marginBottom: `${sectionSpacing}px` }}>
            <h2 style={headingStyle}>{section.title}</h2>

            {isSummarySection(section) && section.content && (
              <p style={{ ...sectionStyle, whiteSpace: "pre-wrap" }}>{section.content}</p>
            )}

            {isSkillsSection(section) && section.groups && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {section.groups
                  .filter((g) => g.skills?.length > 0)
                  .map((group) => (
                    <div
                      key={group.id}
                      className="p-3 rounded"
                      style={{ backgroundColor: accent.lighter, border: `1px solid ${accent.light}` }}
                    >
                      <h3
                        style={{
                          ...sectionStyle,
                          fontSize: `${fontSize - 0.5}pt`,
                          fontWeight: 700,
                          color: accent.value,
                          marginBottom: "0.35rem",
                          textTransform: "uppercase",
                        }}
                      >
                        {group.name}
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {group.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded text-xs font-medium"
                            style={{ backgroundColor: accent.value, color: "white" }}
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
              <div style={{ display: "flex", flexDirection: "column", gap: `${entrySpacing}px` }}>
                {section.entries.map((entry) => {
                  const title = getEntryPrimaryTitle(entry);
                  const subtitle = getEntrySubtitle(entry);
                  const dateText = getEntryDateText(entry, dateFormat);
                  const gradeText = getEducationGradeText(entry);

                  return (
                    <div
                      key={entry.id}
                      className="p-3 rounded-r"
                      style={{
                        borderLeft: `4px solid ${accent.value}`,
                        backgroundColor: accent.lighter,
                      }}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 mb-1">
                        <div>
                          {title && <h3 style={entryTitleStyle}>{title}</h3>}
                          {subtitle && <h4 style={entrySubtitleStyle}>{subtitle}</h4>}
                        </div>
                        <div className="sm:text-right text-left shrink-0" style={entryMetaStyle}>
                          {"location" in entry && entry.location && <div>{entry.location}</div>}
                          {dateText && <div>{dateText}</div>}
                          {gradeText && <div>{gradeText}</div>}
                          {"link" in entry && entry.link && (
                            <div>
                              <a
                                href={ensureExternalHref(entry.link)}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: accent.value }}
                              >
                                {entry.link}
                              </a>
                            </div>
                          )}
                        </div>
                      </div>

                      {"techStack" in entry && entry.techStack?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-1.5">
                          {entry.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 rounded text-xs font-medium"
                              style={{ backgroundColor: accent.value, color: "white" }}
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      {"bullets" in entry && entry.bullets?.length > 0 && (
                        <ul className="space-y-0.5 ml-4 list-disc" style={sectionStyle}>
                          {entry.bullets.filter(Boolean).map((bullet, i) => (
                            <li key={i}>{bullet}</li>
                          ))}
                        </ul>
                      )}

                      {"description" in entry && entry.description && (
                        <p style={{ ...sectionStyle, marginTop: "0.25rem" }}>{entry.description}</p>
                      )}
                      {"content" in entry && entry.content && !("description" in entry && entry.description) && (
                        <p style={{ ...sectionStyle, marginTop: "0.25rem" }}>{entry.content}</p>
                      )}
                      {"proficiency" in entry && entry.proficiency && (
                        <p style={{ ...entryMetaStyle, marginTop: "0.15rem" }}>
                          Proficiency: {entry.proficiency}
                        </p>
                      )}
                      {"coursework" in entry && entry.coursework && (
                        <p style={{ ...sectionStyle, marginTop: "0.25rem" }}>
                          <strong>Coursework:</strong> {entry.coursework}
                        </p>
                      )}
                      {"honors" in entry && entry.honors && (
                        <p style={{ ...sectionStyle, marginTop: "0.25rem" }}>
                          <strong>Honors:</strong> {entry.honors}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
