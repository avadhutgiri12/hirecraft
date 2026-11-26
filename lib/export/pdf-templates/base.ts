import { StyleSheet } from "@react-pdf/renderer";
import type { AppearanceSettings, TemplateLayoutConfig } from "@/lib/store/types";
import { getAccentPalette } from "@/lib/templates/renderHelpers";

export {
  isPersonalSection,
  isSummarySection,
  isSkillsSection,
  isLanguagesSection,
  isCertificationsSection,
  hasEntries,
  getAccentPalette,
  getContactItems,
  getEntryPrimaryTitle,
  getEntrySubtitle,
  getEntryDateText,
  getEducationGradeText,
} from "@/lib/templates/renderHelpers";

const SERIF_FONTS = new Set(["Georgia", "Times New Roman", "Cambria", "Garamond"]);

/**
 * Maps curated ATS-safe fonts to @react-pdf/renderer built-in standard PDF fonts
 * so PDF generation never fails offline or on CORS-restricted networks.
 */
export function resolvePdfFontFamily(fontFamily: string): "Times-Roman" | "Helvetica" {
  return SERIF_FONTS.has(fontFamily) ? "Times-Roman" : "Helvetica";
}

export function createBaseStyles(
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig }
) {
  const { accentColor, fontFamily, fontSize, lineHeight, sectionSpacing, margins } =
    appearance;
  const accent = getAccentPalette(accentColor);
  const layout = appearance.layout;
  const pdfFont = resolvePdfFontFamily(fontFamily);

  const headingTextTransform =
    layout.headingStyle === "uppercase"
      ? ("uppercase" as const)
      : layout.headingStyle === "capitalize"
        ? ("capitalize" as const)
        : ("none" as const);

  return StyleSheet.create({
    page: {
      paddingTop: margins.top,
      paddingRight: margins.right,
      paddingBottom: margins.bottom,
      paddingLeft: margins.left,
      fontFamily: pdfFont,
      fontSize: `${fontSize}pt`,
      lineHeight,
      color: "#111827",
      backgroundColor: "white",
    },
    container: {
      flexDirection: "column",
    },
    section: {
      marginBottom: sectionSpacing,
    },
    sectionHeading: {
      fontFamily: pdfFont,
      fontSize: `${fontSize + 3}pt`,
      fontWeight: "bold",
      color: accent.value,
      textTransform: headingTextTransform,
      borderBottomWidth: layout.headingDecoration === "underline" ? 1.5 : 0,
      borderBottomColor:
        layout.headingDecoration === "underline" ? accent.value : "transparent",
      borderLeftWidth: layout.headingDecoration === "left-border" ? 4 : 0,
      borderLeftColor:
        layout.headingDecoration === "left-border" ? accent.value : "transparent",
      paddingLeft: layout.headingDecoration === "left-border" ? 8 : 0,
      paddingBottom: layout.headingDecoration === "underline" ? 2 : 0,
      marginBottom: 8,
    },
    entryTitle: {
      fontFamily: pdfFont,
      fontSize: `${fontSize + 1}pt`,
      fontWeight: "bold",
      color: accent.value,
    },
    entrySubtitle: {
      fontFamily: pdfFont,
      fontSize: `${fontSize}pt`,
      fontWeight: "normal",
      color: "#374151",
    },
    entryMeta: {
      fontFamily: pdfFont,
      fontSize: `${Math.max(8, fontSize - 1)}pt`,
      color: "#6b7280",
    },
    bullet: {
      fontFamily: pdfFont,
      fontSize: `${fontSize}pt`,
      lineHeight,
      color: "#1f2937",
    },
    personalName: {
      fontFamily: pdfFont,
      fontSize: `${fontSize + 8}pt`,
      fontWeight: "bold",
      color: "#111827",
      marginBottom: 3,
    },
    personalHeadline: {
      fontFamily: pdfFont,
      fontSize: `${fontSize + 1.5}pt`,
      color: accent.value,
      fontWeight: "normal",
      marginBottom: 6,
    },
    skillGroupName: {
      fontFamily: pdfFont,
      fontSize: `${fontSize}pt`,
      fontWeight: "bold",
      color: "#111827",
      marginBottom: 2,
    },
    skillTag: {
      fontFamily: pdfFont,
      fontSize: `${Math.max(8, fontSize - 1)}pt`,
      fontWeight: "normal",
      color: accent.value,
      backgroundColor: accent.light,
      borderWidth: 1,
      borderColor: accent.value,
      borderRadius: 3,
      paddingHorizontal: 6,
      paddingVertical: 2,
      marginRight: 4,
      marginBottom: 4,
    },
    skillGroup: {
      flexDirection: "row",
      flexWrap: "wrap",
      marginBottom: 8,
    },
    entryContainer: {
      borderLeftWidth: 2,
      borderLeftColor: accent.value,
      paddingLeft: 10,
      marginBottom: appearance.entrySpacing || 8,
    },
    entryHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 4,
      gap: 8,
    },
    entryLeft: {
      flex: 1,
    },
    entryRight: {
      textAlign: "right",
      maxWidth: "40%",
    },
    bulletList: {
      marginLeft: 8,
      marginTop: 4,
    },
    bulletItem: {
      flexDirection: "row",
      marginBottom: 2,
    },
    bulletPoint: {
      width: 10,
      color: accent.value,
    },
    bulletText: {
      flex: 1,
      fontFamily: pdfFont,
      fontSize: `${fontSize}pt`,
      lineHeight,
      color: "#1f2937",
    },
    summaryText: {
      fontFamily: pdfFont,
      fontSize: `${fontSize}pt`,
      lineHeight,
      color: "#111827",
    },
    divider: {
      borderBottomWidth: 1.5,
      borderBottomColor: accent.value,
      marginBottom: 12,
    },
  });
}
