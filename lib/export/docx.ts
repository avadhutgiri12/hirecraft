import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
} from "docx";
import { saveAs } from "file-saver";
import type { Resume, AppearanceSettings, TemplateLayoutConfig, TemplateId } from "@/lib/store/types";
import { getEffectiveAppearance, ATS_FRIENDLY_TEMPLATES } from "@/lib/templates/definitions";
import {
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
import { getResumeExportFileName } from "./pdf";

function createDocxStyles(
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig }
) {
  const { accentColor, fontFamily, fontSize, margins } = appearance;
  const accent = getAccentPalette(accentColor);
  const accentHex = accent.value.replace("#", "");
  const layout = appearance.layout;

  // Convert margins from mm to twips (1 mm = 56.7 twips)
  const marginTwips = {
    top: Math.round(margins.top * 56.7),
    right: Math.round(margins.right * 56.7),
    bottom: Math.round(margins.bottom * 56.7),
    left: Math.round(margins.left * 56.7),
  };

  const baseFont = {
    font: fontFamily,
    size: fontSize * 2,
  };

  return {
    accentHex,
    baseFont,
    marginTwips,
    layout,
    headingStyle: {
      font: fontFamily,
      size: (fontSize + 3) * 2,
      bold: true,
      color: accentHex,
      allCaps: layout.headingStyle === "uppercase",
    },
    entryTitleStyle: {
      font: fontFamily,
      size: (fontSize + 1) * 2,
      bold: true,
      color: accentHex,
    },
    entrySubtitleStyle: {
      font: fontFamily,
      size: fontSize * 2,
      bold: false,
      color: "374151",
    },
    entryMetaStyle: {
      font: fontFamily,
      size: Math.max(8, fontSize - 1) * 2,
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
      size: (fontSize + 1.5) * 2,
      color: accentHex,
      bold: false,
    },
  };
}

export function generateDocx(resume: Resume): Promise<Blob> {
  const effectiveAppearance = getEffectiveAppearance(resume.appearance, resume.templateId);
  const styles = createDocxStyles(effectiveAppearance);
  const { accentHex, baseFont, marginTwips } = styles;

  const visibleSections = [...resume.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const children: Paragraph[] = [];

  // Personal Section
  const personalSection = visibleSections.find(isPersonalSection);
  if (personalSection) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: personalSection.fullName || "Your Name", ...styles.nameStyle })],
        spacing: { before: 0, after: 40 },
        alignment: AlignmentType.LEFT,
      })
    );

    if (personalSection.headline) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: personalSection.headline, ...styles.headlineStyle })],
          spacing: { before: 0, after: 80 },
          alignment: AlignmentType.LEFT,
        })
      );
    }

    const contactItems = getContactItems(personalSection);
    if (contactItems.length > 0) {
      const contactRuns: TextRun[] = [];
      contactItems.forEach((item, index) => {
        contactRuns.push(new TextRun({ text: item, ...baseFont, color: "374151" }));
        if (index < contactItems.length - 1) {
          contactRuns.push(new TextRun({ text: "  |  ", ...baseFont, color: "9ca3af" }));
        }
      });

      children.push(
        new Paragraph({
          children: contactRuns,
          spacing: { before: 0, after: 100 },
          alignment: AlignmentType.LEFT,
        })
      );
    }

    children.push(
      new Paragraph({
        text: "",
        spacing: { before: 40, after: 120 },
        border: {
          bottom: {
            color: accentHex,
            space: 1,
            style: BorderStyle.SINGLE,
            size: 10,
          },
        },
      })
    );
  }

  // Body Sections
  visibleSections.forEach((section) => {
    if (section.type === "personal") return;

    children.push(
      new Paragraph({
        children: [new TextRun({ text: section.title, ...styles.headingStyle })],
        heading: HeadingLevel.HEADING_2,
        keepNext: true,
        spacing: { before: 200, after: 80 },
        border:
          styles.layout.headingDecoration === "underline"
            ? {
                bottom: {
                  color: accentHex,
                  space: 2,
                  style: BorderStyle.SINGLE,
                  size: 6,
                },
              }
            : undefined,
      })
    );

    if (isSummarySection(section) && section.content) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: section.content, ...baseFont, color: "111827" })],
          spacing: { before: 40, after: 100 },
        })
      );
    } else if (isSkillsSection(section) && section.groups) {
      section.groups
        .filter((g) => g.skills?.length > 0)
        .forEach((group) => {
          children.push(
            new Paragraph({
              children: [
                new TextRun({ text: `${group.name}: `, ...baseFont, bold: true, color: "111827" }),
                new TextRun({ text: group.skills.join(", "), ...baseFont, color: "374151" }),
              ],
              spacing: { before: 30, after: 50 },
            })
          );
        });
    } else if (hasEntries(section)) {
      section.entries.forEach((entry, entryIndex) => {
        const title = getEntryPrimaryTitle(entry);
        const subtitle = getEntrySubtitle(entry);
        const dateText = getEntryDateText(entry, effectiveAppearance.dateFormat);
        const gradeText = getEducationGradeText(entry);

        const headerRuns: TextRun[] = [];
        if (title) headerRuns.push(new TextRun({ text: title, ...styles.entryTitleStyle }));
        if (title && subtitle) headerRuns.push(new TextRun({ text: " — ", ...styles.entrySubtitleStyle }));
        if (subtitle) headerRuns.push(new TextRun({ text: subtitle, ...styles.entrySubtitleStyle }));

        if (headerRuns.length > 0) {
          children.push(
            new Paragraph({
              children: headerRuns,
              keepNext: true,
              spacing: { before: entryIndex === 0 ? 40 : 120, after: 30 },
            })
          );
        }

        const metaParts: string[] = [];
        if ("location" in entry && entry.location) metaParts.push(entry.location);
        if (dateText) metaParts.push(dateText);
        if (gradeText) metaParts.push(gradeText);
        if ("link" in entry && entry.link) metaParts.push(entry.link);

        if (metaParts.length > 0) {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: metaParts.join("  |  "), ...styles.entryMetaStyle })],
              keepNext: true,
              spacing: { before: 0, after: 40 },
            })
          );
        }

        if ("techStack" in entry && entry.techStack?.length > 0) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({ text: "Tech: ", ...styles.entryMetaStyle, bold: true, color: "374151" }),
                new TextRun({ text: entry.techStack.join(", "), ...styles.entryMetaStyle, color: "374151" }),
              ],
              spacing: { before: 0, after: 40 },
            })
          );
        }

        if ("bullets" in entry && entry.bullets?.length > 0) {
          entry.bullets.filter(Boolean).forEach((bullet) => {
            children.push(
              new Paragraph({
                children: [new TextRun({ text: bullet, ...styles.bulletStyle })],
                bullet: { level: 0 },
                spacing: { before: 0, after: 40 },
              })
            );
          });
        }

        if ("description" in entry && entry.description) {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: entry.description, ...baseFont, color: "111827" })],
              spacing: { before: 30, after: 40 },
            })
          );
        } else if ("content" in entry && entry.content) {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: entry.content, ...baseFont, color: "111827" })],
              spacing: { before: 30, after: 40 },
            })
          );
        }

        if ("proficiency" in entry && entry.proficiency) {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: `Proficiency: ${entry.proficiency}`, ...styles.entryMetaStyle })],
              spacing: { before: 20, after: 40 },
            })
          );
        }

        if ("coursework" in entry && entry.coursework) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({ text: "Coursework: ", ...baseFont, bold: true, color: "111827" }),
                new TextRun({ text: entry.coursework, ...baseFont, color: "111827" }),
              ],
              spacing: { before: 30, after: 40 },
            })
          );
        }

        if ("honors" in entry && entry.honors) {
          children.push(
            new Paragraph({
              children: [
                new TextRun({ text: "Honors: ", ...baseFont, bold: true, color: "111827" }),
                new TextRun({ text: entry.honors, ...baseFont, color: "111827" }),
              ],
              spacing: { before: 30, after: 40 },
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
            size: {
              width: 11906, // A4 width in twips (210mm)
              height: 16838, // A4 height in twips (297mm)
            },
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
          },
        },
      },
    },
  });

  return Packer.toBlob(doc);
}

export async function downloadDocx(resume: Resume, fileName?: string): Promise<void> {
  const blob = await generateDocx(resume);
  saveAs(blob, fileName || getResumeExportFileName(resume, "docx"));
}

export function isDocxSupported(templateId: string): boolean {
  return ATS_FRIENDLY_TEMPLATES.includes(templateId as TemplateId);
}
