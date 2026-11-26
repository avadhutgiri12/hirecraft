import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle, TabStopType } from "docx";
import { saveAs } from "file-saver";
import type { Resume, AppearanceSettings, TemplateLayoutConfig, Section } from "@/lib/store/types";
import { getEffectiveAppearance, ATS_FRIENDLY_TEMPLATES } from "@/lib/templates/definitions";
import { format } from "date-fns";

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

function formatDate(dateStr: string, dateFormat: string) {
  if (!dateStr) return "";
  try {
    const date = new Date(dateStr);
    const month = date.toLocaleString("en-US", { month: "short" });
    const monthLong = date.toLocaleString("en-US", { month: "long" });
    const year = date.getFullYear();
    const monthNum = String(date.getMonth() + 1).padStart(2, "0");

    switch (dateFormat) {
      case "MMM YYYY":
        return `${month} ${year}`;
      case "MMMM YYYY":
        return `${monthLong} ${year}`;
      case "MM/YYYY":
        return `${monthNum}/${year}`;
      case "YYYY-MM":
        return `${year}-${monthNum}`;
      default:
        return `${month} ${year}`;
    }
  } catch {
    return dateStr;
  }
}

function hexToRgb(hex: string) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? `${parseInt(result[1], 16)},${parseInt(result[2], 16)},${parseInt(result[3], 16)}` : "30,64,175";
}

function createDocxStyles(appearance: AppearanceSettings & { layout: TemplateLayoutConfig }) {
  const { accentColor, fontFamily, fontSize, lineHeight, sectionSpacing, margins, dateFormat } = appearance;
  const accent = getAccentColor(accentColor);
  const layout = appearance.layout;
  const accentRgb = hexToRgb(accent.value);

  // Convert margins from mm to twips (1 mm = 56.7 twips)
  const marginTwips = {
    top: Math.round(margins.top * 56.7),
    right: Math.round(margins.right * 56.7),
    bottom: Math.round(margins.bottom * 56.7),
    left: Math.round(margins.left * 56.7),
  };

  // Base styles
  const baseFont = {
    font: fontFamily,
    size: fontSize * 2, // docx uses half-points
    // lineHeight removed - not valid in docx run properties
  };

  return {
    accent,
    accentRgb,
    baseFont,
    marginTwips,
    layout,
    headingStyle: {
      font: fontFamily,
      size: (fontSize + 4) * 2,
      bold: true,
      color: accent.value.replace("#", ""),
      allCaps: layout.headingStyle === "uppercase",
    },
    entryTitleStyle: {
      font: fontFamily,
      size: (fontSize + 1) * 2,
      bold: true,
      color: accent.value.replace("#", ""),
    },
    entrySubtitleStyle: {
      font: fontFamily,
      size: fontSize * 2,
      bold: false,
      color: "374151",
    },
    entryMetaStyle: {
      font: fontFamily,
      size: (fontSize - 1) * 2,
      color: "6b7280",
    },
    bulletStyle: {
      font: fontFamily,
      size: fontSize * 2,
      color: "1f2937",
    },
    nameStyle: {
      font: fontFamily,
      size: (fontSize + 8) * 2,
      bold: true,
      color: "111827",
    },
    headlineStyle: {
      font: fontFamily,
      size: (fontSize + 2) * 2,
      color: accent.value.replace("#", ""),
      bold: false,
    },
  };
}

function createTextRun(text: string, style: any) {
  return new TextRun({ text, ...style });
}

export function generateDocx(resume: Resume): Promise<Blob> {
  const effectiveAppearance = getEffectiveAppearance(resume.appearance, resume.templateId);
  const styles = createDocxStyles(effectiveAppearance);
  const { accent, accentRgb, baseFont, marginTwips, layout } = styles;

  const visibleSections = resume.sections
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const children: any[] = [];

  // Personal Section
  const personalSection = resume.sections.find((s) => s.type === "personal" && s.visible);
  if (personalSection && isPersonalSection(personalSection)) {
    // Name
    children.push(
      new Paragraph({
        children: [createTextRun(personalSection.fullName || "Your Name", styles.nameStyle)],
        spacing: { before: 0, after: 60 },
        alignment: AlignmentType.LEFT,
      })
    );

    // Headline
    if (personalSection.headline) {
      children.push(
        new Paragraph({
          children: [createTextRun(personalSection.headline, styles.headlineStyle)],
          spacing: { before: 0, after: 120 },
          alignment: AlignmentType.LEFT,
        })
      );
    }

    // Contact info
    const contactRuns: TextRun[] = [];
    const contactItems = [
      personalSection.email,
      personalSection.phone,
      personalSection.location,
      personalSection.linkedin,
      personalSection.github,
      personalSection.portfolio,
    ].filter(Boolean);

    contactItems.forEach((item, index) => {
      contactRuns.push(createTextRun(item, { ...baseFont, color: "374151" }));
      if (index < contactItems.length - 1) {
        contactRuns.push(createTextRun("  |  ", { ...baseFont, color: "9ca3af" }));
      }
    });

    children.push(
      new Paragraph({
        children: contactRuns,
        spacing: { before: 0, after: 120 },
        alignment: AlignmentType.LEFT,
      })
    );

    // Divider
    children.push(
      new Paragraph({
        text: "",
        thematicBreak: true,
        spacing: { before: 60, after: 120 },
        border: {
          bottom: {
            color: accent.value.replace("#", ""),
            space: 1,
            style: BorderStyle.SINGLE,
            size: 12,
          },
        },
      })
    );
  }

  // Other Sections
  visibleSections.forEach((section) => {
    if (section.type === "personal") return;

    // Section heading
    children.push(
      new Paragraph({
        text: section.title,
        heading: HeadingLevel.HEADING_2,
        style: "heading",
        spacing: { before: 240, after: 120 },
      })
    );

    if (section.type === "summary") {
      if (isSummarySection(section) && section.content) {
        children.push(
          new Paragraph({
            text: section.content,
            style: "normal",
            spacing: { before: 60, after: 120 },
            alignment: AlignmentType.JUSTIFIED,
          })
        );
      }
    } else if (section.type === "skills") {
      if (isSkillsSection(section) && section.groups) {
        section.groups.forEach((group) => {
          // Group name
          children.push(
            new Paragraph({
              children: [createTextRun(group.name, { ...baseFont, bold: true, size: baseFont.size, color: "374151" })],
              spacing: { before: 120, after: 60 },
            })
          );

          // Skills
          if (group.skills && group.skills.length > 0) {
            const skillRuns: TextRun[] = [];
            group.skills.forEach((skill: string, index: number) => {
              skillRuns.push(
                createTextRun(skill, {
                  ...baseFont,
                  size: Math.round(baseFont.size * 0.9),
                  color: accent.value.replace("#", ""),
                  highlight: accent.light.replace("#", ""),
                })
              );
              if (index < group.skills.length - 1) {
                skillRuns.push(createTextRun("  ", baseFont));
              }
            });

            children.push(
              new Paragraph({
                children: skillRuns,
                spacing: { before: 0, after: 120 },
              })
            );
          }
        });
      }
    } else if (hasEntries(section)) {
      section.entries.forEach((entry, entryIndex) => {
        // Entry header
        const headerRuns: TextRun[] = [];

        // Use 'in' checks for entry properties
        if ("role" in entry && entry.role) headerRuns.push(createTextRun(entry.role, styles.entryTitleStyle));
        if ("company" in entry && entry.company) headerRuns.push(createTextRun(entry.company, styles.entrySubtitleStyle));
        if ("institution" in entry && entry.institution) headerRuns.push(createTextRun(entry.institution, styles.entryTitleStyle));
        if ("degree" in entry && "field" in entry && entry.degree && entry.field) {
          headerRuns.push(createTextRun(`${entry.degree} in ${entry.field}`, styles.entrySubtitleStyle));
        }
        if ("name" in entry && entry.name) headerRuns.push(createTextRun(entry.name, styles.entryTitleStyle));
        if ("title" in entry && entry.title) headerRuns.push(createTextRun(entry.title, styles.entryTitleStyle));

        // Meta info
        const metaParts: string[] = [];
        if ("location" in entry && entry.location) metaParts.push(entry.location);

        // Build date string with proper checks
        let dateStr = "";
        if ("startDate" in entry && entry.startDate) {
          dateStr = formatDate(entry.startDate, effectiveAppearance.dateFormat);
        }
        if ("endDate" in entry && entry.endDate) {
          dateStr += ` – ${formatDate(entry.endDate, effectiveAppearance.dateFormat)}`;
        } else if ("isPresent" in entry && entry.isPresent) {
          dateStr += " – Present";
        }
        if (dateStr) metaParts.push(dateStr);
        if ("cgpa" in entry && entry.cgpa) metaParts.push(`CGPA: ${entry.cgpa}`);
        if ("percentage" in entry && entry.percentage) metaParts.push(entry.percentage);

        children.push(
          new Paragraph({
            children: headerRuns,
            spacing: { before: entryIndex === 0 ? 60 : 120, after: 60 },
            tabStops: [
              { type: TabStopType.RIGHT, position: 9000 },
            ],
          })
        );

        if (metaParts.length > 0) {
          children.push(
            new Paragraph({
              children: [createTextRun(metaParts.join("  |  "), styles.entryMetaStyle)],
              spacing: { before: 0, after: 60 },
              tabStops: [
                { type: TabStopType.RIGHT, position: 9000 },
              ],
            })
          );
        }

        if ("link" in entry && entry.link) {
          children.push(
            new Paragraph({
              children: [createTextRun(entry.link, { ...styles.entryMetaStyle, color: accent.value.replace("#", ""), underline: {} })],
              spacing: { before: 0, after: 60 },
            })
          );
        }

        if ("techStack" in entry && entry.techStack && entry.techStack.length > 0) {
          const techRuns: TextRun[] = [];
          entry.techStack.forEach((tech: string, index: number) => {
            techRuns.push(
              createTextRun(tech, {
                ...baseFont,
                size: Math.round(baseFont.size * 0.9),
                color: accent.value.replace("#", ""),
                highlight: accent.light.replace("#", ""),
              })
            );
            if (index < entry.techStack.length - 1) {
              techRuns.push(createTextRun("  ", baseFont));
            }
          });
          children.push(
            new Paragraph({
              children: techRuns,
              spacing: { before: 0, after: 60 },
            })
          );
        }

        // Bullets
        if ("bullets" in entry && entry.bullets && entry.bullets.length > 0) {
          entry.bullets.forEach((bullet: string) => {
            children.push(
              new Paragraph({
                children: [
                  createTextRun("• ", { ...styles.bulletStyle, color: accent.value.replace("#", ""), bold: true }),
                  createTextRun(bullet, styles.bulletStyle),
                ],
                spacing: { before: 0, after: 60 },
                indent: { left: 720 },
              })
            );
          });
        }

        if ("description" in entry && entry.description) {
          children.push(
            new Paragraph({
              children: [createTextRun(entry.description, { ...baseFont, size: Math.round(baseFont.size * 0.9), color: "111827" })],
              spacing: { before: 60, after: 60 },
            })
          );
        }
        if ("proficiency" in entry && entry.proficiency) {
          children.push(
            new Paragraph({
              children: [createTextRun(`Proficiency: ${entry.proficiency}`, { ...baseFont, size: Math.round(baseFont.size * 0.9), color: "111827" })],
              spacing: { before: 60, after: 60 },
            })
          );
        }
        if ("coursework" in entry && entry.coursework) {
          children.push(
            new Paragraph({
              children: [
                createTextRun("Coursework: ", { ...baseFont, size: Math.round(baseFont.size * 0.9), bold: true, color: "111827" }),
                createTextRun(entry.coursework, { ...baseFont, size: Math.round(baseFont.size * 0.9), color: "111827" }),
              ],
              spacing: { before: 60, after: 60 },
            })
          );
        }
        if ("honors" in entry && entry.honors) {
          children.push(
            new Paragraph({
              children: [
                createTextRun("Honors: ", { ...baseFont, size: Math.round(baseFont.size * 0.9), bold: true, color: "111827" }),
                createTextRun(entry.honors, { ...baseFont, size: Math.round(baseFont.size * 0.9), color: "111827" }),
              ],
              spacing: { before: 60, after: 60 },
            })
          );
        }
      });
    }
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: marginTwips,
          },
        },
        children,
      },
    ],
    styles: {
      default: {
        document: {
          run: {
            font: baseFont.font,
            size: baseFont.size,
            // lineHeight removed - not valid in docx default run properties
          },
        },
      },
      paragraphStyles: [
        {
          id: "heading",
          name: "Heading 2",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: {
            font: styles.headingStyle.font,
            size: styles.headingStyle.size,
            bold: styles.headingStyle.bold,
            color: styles.headingStyle.color,
            allCaps: styles.headingStyle.allCaps,
          },
          paragraph: {
            spacing: { after: 120 },
          },
        },
      ],
    },
  });

  return Packer.toBlob(doc);
}

export function downloadDocx(resume: Resume, fileName?: string) {
  generateDocx(resume).then((blob) => {
    saveAs(blob, fileName || `${resume.name.replace(/\s+/g, "_")}_resume.docx`);
  });
}

export function isDocxSupported(templateId: string): boolean {
  return ATS_FRIENDLY_TEMPLATES.includes(templateId as any);
}