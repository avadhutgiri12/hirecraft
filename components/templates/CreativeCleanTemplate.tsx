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

interface CreativeCleanTemplateProps {
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
}

export function CreativeCleanTemplate({ resume, appearance }: CreativeCleanTemplateProps) {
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
    fontWeight: 600,
    color: "#111827",
    textTransform: layout.headingStyle === "uppercase" ? "uppercase" : "capitalize",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "0.5rem",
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
    color: accent.value,
  };

  const entryMetaStyle = {
    fontFamily,
    fontSize: `${fontSize - 1}pt`,
    color: "#6b7280",
  };

  return (
    <div
      style={{
        padding: `${margins.top}px ${margins.right}px ${margins.bottom}px ${margins.left}px`,
        maxWidth: "794px",
        margin: "0 auto",
        background: "white",
        minHeight: "1122px",
        ...sectionStyle,
      }}
    >
      {personalSection && (
        <header className="mb-6 relative pl-4 pb-3 border-b-2" style={{ borderLeft: `4px solid ${accent.value}`, borderBottomColor: accent.value }}>
          <span
            aria-hidden="true"
            className="absolute -left-[9px] top-2 w-4 h-4 rounded-full"
            style={{ backgroundColor: accent.value, border: "3px solid white" }}
          />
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
            <p
              style={{
                ...sectionStyle,
                fontSize: `${fontSize + 1.5}pt`,
                color: accent.value,
                fontWeight: 500,
                marginBottom: "0.5rem",
              }}
            >
              {personalSection.headline}
            </p>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1" style={entryMetaStyle}>
            {getContactItems(personalSection).map((item, idx) => (
              <span key={idx}>{item}</span>
            ))}
          </div>
        </header>
      )}

      {bodySections.map((section) => (
        <section key={section.id} style={{ marginBottom: `${sectionSpacing}px` }}>
          <h2 style={headingStyle}>
            <span
              aria-hidden="true"
              style={{
                display: "inline-block",
                width: "4px",
                height: "1.1em",
                backgroundColor: accent.value,
                borderRadius: "2px",
                flexShrink: 0,
              }}
            />
            <span>{section.title}</span>
          </h2>

          {isSummarySection(section) && section.content && (
            <div
              className="pl-3 py-2 rounded-r"
              style={{ borderLeft: `2px solid ${accent.light}`, backgroundColor: accent.lighter }}
            >
              <p style={{ ...sectionStyle, whiteSpace: "pre-wrap" }}>{section.content}</p>
            </div>
          )}

          {isSkillsSection(section) && section.groups && (
            <div className="space-y-2">
              {section.groups
                .filter((g) => g.skills?.length > 0)
                .map((group) => (
                  <div
                    key={group.id}
                    className="pl-3 py-2 rounded-r"
                    style={{ borderLeft: `3px solid ${accent.value}`, backgroundColor: accent.lighter }}
                  >
                    <h3
                      style={{
                        ...sectionStyle,
                        fontSize: `${fontSize - 0.5}pt`,
                        fontWeight: 700,
                        color: accent.value,
                        marginBottom: "0.3rem",
                        textTransform: "uppercase",
                      }}
                    >
                      {group.name}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {group.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-0.5 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: "white",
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
            <div style={{ display: "flex", flexDirection: "column", gap: `${entrySpacing}px` }}>
              {section.entries.map((entry) => {
                const title = getEntryPrimaryTitle(entry);
                const subtitle = getEntrySubtitle(entry);
                const dateText = getEntryDateText(entry, dateFormat);
                const gradeText = getEducationGradeText(entry);

                return (
                  <div
                    key={entry.id}
                    className="pl-3 py-2 rounded-r"
                    style={{ borderLeft: `3px solid ${accent.value}`, backgroundColor: accent.lighter }}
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
                            className="px-2 py-0.5 rounded-full text-xs font-medium"
                            style={{
                              backgroundColor: "white",
                              color: accent.value,
                              border: `1px solid ${accent.value}`,
                            }}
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
  );
}
