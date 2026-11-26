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
  isCertificationsSection,
  isLanguagesSection,
  isPersonalSection,
  isSkillsSection,
  isSummarySection,
} from "@/lib/templates/renderHelpers";

interface SidebarTemplateProps {
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
}

const SIDEBAR_TYPES = new Set(["personal", "skills", "languages", "certifications"]);

export function SidebarTemplate({ resume, appearance }: SidebarTemplateProps) {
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
  const sidebarWidth = layout.sidebarWidth || "34%";

  const visibleSections = [...(resume.sections || [])]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const personalSection = visibleSections.find(isPersonalSection);
  const sidebarSections = visibleSections.filter((s) => SIDEBAR_TYPES.has(s.type));
  const mainSections = visibleSections.filter((s) => !SIDEBAR_TYPES.has(s.type));

  const sectionStyle = {
    fontFamily,
    fontSize: `${fontSize}pt`,
    lineHeight,
    color: "#111827",
  };

  const sidebarHeadingStyle: React.CSSProperties = {
    fontFamily,
    fontSize: `${fontSize + 0.5}pt`,
    fontWeight: 700,
    color: "white",
    textTransform: layout.headingStyle === "uppercase" ? "uppercase" : "capitalize",
    borderBottom: "1px solid rgba(255,255,255,0.3)",
    paddingBottom: "3px",
    marginBottom: "0.5rem",
  };

  const mainHeadingStyle: React.CSSProperties = {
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

  return (
    <div
      style={{
        maxWidth: "794px",
        margin: "0 auto",
        background: "white",
        minHeight: "1122px",
        display: "flex",
        ...sectionStyle,
      }}
    >
      {/* Sidebar */}
      <aside
        style={{
          width: sidebarWidth,
          backgroundColor: accent.value,
          color: "white",
          padding: `${margins.top}px ${Math.max(14, margins.left * 0.8)}px ${margins.bottom}px`,
          flexShrink: 0,
        }}
      >
        {sidebarSections.map((section) => (
          <div key={section.id} style={{ marginBottom: `${sectionSpacing}px` }}>
            {isPersonalSection(section) ? (
              <div>
                <h2 style={sidebarHeadingStyle}>Contact</h2>
                <div className="space-y-1.5" style={{ fontSize: `${fontSize - 1}pt`, color: "rgba(255,255,255,0.92)", wordBreak: "break-word" }}>
                  {getContactItems(section).map((item, idx) => (
                    <div key={idx}>{item}</div>
                  ))}
                </div>
              </div>
            ) : isSkillsSection(section) && section.groups ? (
              <div>
                <h2 style={sidebarHeadingStyle}>{section.title}</h2>
                <div className="space-y-3">
                  {section.groups
                    .filter((g) => g.skills?.length > 0)
                    .map((group) => (
                      <div key={group.id}>
                        <div style={{ fontSize: `${fontSize - 0.5}pt`, fontWeight: 600, opacity: 0.9, marginBottom: "0.25rem" }}>
                          {group.name}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {group.skills.map((skill) => (
                            <span
                              key={skill}
                              className="px-2 py-0.5 rounded text-xs font-medium"
                              style={{ backgroundColor: "white", color: accent.value }}
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ) : isLanguagesSection(section) && section.entries.length > 0 ? (
              <div>
                <h2 style={sidebarHeadingStyle}>{section.title}</h2>
                <div className="space-y-1.5" style={{ fontSize: `${fontSize - 0.5}pt` }}>
                  {section.entries.map((entry) => (
                    <div key={entry.id}>
                      <div style={{ fontWeight: 600 }}>{entry.language}</div>
                      {entry.proficiency && (
                        <div style={{ opacity: 0.8, fontSize: `${fontSize - 1.5}pt` }}>{entry.proficiency}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : isCertificationsSection(section) && section.entries.length > 0 ? (
              <div>
                <h2 style={sidebarHeadingStyle}>{section.title}</h2>
                <div className="space-y-2" style={{ fontSize: `${fontSize - 0.5}pt` }}>
                  {section.entries.map((entry) => (
                    <div key={entry.id}>
                      <div style={{ fontWeight: 600 }}>{entry.name}</div>
                      <div style={{ opacity: 0.85, fontSize: `${fontSize - 1.5}pt` }}>{entry.issuer}</div>
                      {entry.date && (
                        <div style={{ opacity: 0.75, fontSize: `${fontSize - 1.5}pt` }}>
                          {getEntryDateText(entry, dateFormat)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ))}
      </aside>

      {/* Main Content */}
      <main
        style={{
          flex: 1,
          padding: `${margins.top}px ${margins.right}px ${margins.bottom}px ${Math.max(18, margins.left)}px`,
        }}
      >
        {personalSection && (
          <header className="mb-5 pb-3 border-b-2" style={{ borderColor: accent.value }}>
            <h1
              style={{
                ...sectionStyle,
                fontSize: `${fontSize + 8}pt`,
                fontWeight: 700,
                color: "#111827",
                marginBottom: "0.2rem",
              }}
            >
              {personalSection.fullName || "Your Name"}
            </h1>
            {personalSection.headline && (
              <p style={{ ...sectionStyle, fontSize: `${fontSize + 1.5}pt`, color: accent.value, fontWeight: 500 }}>
                {personalSection.headline}
              </p>
            )}
          </header>
        )}

        {mainSections.map((section) => (
          <section key={section.id} style={{ marginBottom: `${sectionSpacing}px` }}>
            <h2 style={mainHeadingStyle}>{section.title}</h2>

            {isSummarySection(section) && section.content && (
              <p style={{ ...sectionStyle, whiteSpace: "pre-wrap" }}>{section.content}</p>
            )}

            {hasEntries(section) && (
              <div style={{ display: "flex", flexDirection: "column", gap: `${entrySpacing}px` }}>
                {section.entries.map((entry) => {
                  const title = getEntryPrimaryTitle(entry);
                  const subtitle = getEntrySubtitle(entry);
                  const dateText = getEntryDateText(entry, dateFormat);
                  const gradeText = getEducationGradeText(entry);

                  return (
                    <div key={entry.id} className="pl-3" style={{ borderLeft: `2px solid ${accent.value}` }}>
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
                        <div className="mb-1" style={{ ...entryMetaStyle, color: accent.value }}>
                          {entry.techStack.join(" · ")}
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
      </main>
    </div>
  );
}
