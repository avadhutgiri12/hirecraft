import { View, Text, StyleSheet } from "@react-pdf/renderer";
import type { Resume, AppearanceSettings, TemplateLayoutConfig, Section } from "@/lib/store/types";

// Type guards for section types
export function isPersonalSection(section: Section): section is Section & { type: "personal" } {
  return section.type === "personal";
}
export function isSummarySection(section: Section): section is Section & { type: "summary"; content: string } {
  return section.type === "summary";
}
export function isSkillsSection(section: Section): section is Section & { type: "skills"; groups: any[] } {
  return section.type === "skills";
}
export function hasEntries(section: Section): section is Section & { entries: any[] } {
  return "entries" in section && Array.isArray(section.entries);
}

// Accent color presets
export const accentColors = [
  { name: "Blue", value: "#1e40af", light: "#dbeafe" },
  { name: "Emerald", value: "#065f46", light: "#d1fae5" },
  { name: "Violet", value: "#5b21b6", light: "#ede9fe" },
  { name: "Rose", value: "#9f1239", light: "#fce7f3" },
  { name: "Amber", value: "#92400e", light: "#fef3c7" },
  { name: "Slate", value: "#334155", light: "#e2e8f0" },
];

export function getAccentColor(value: string) {
  return accentColors.find((c) => c.value === value) || accentColors[0];
}

// Format date helper
export function formatDate(dateStr: string, dateFormat: string) {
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

// Create styles from appearance settings
export function createBaseStyles(appearance: AppearanceSettings & { layout: TemplateLayoutConfig }) {
  const { accentColor, fontFamily, fontSize, lineHeight, sectionSpacing, margins, dateFormat } = appearance;
  const accent = getAccentColor(accentColor);
  const layout = appearance.layout;

  const headingTextTransform = layout.headingStyle === "uppercase" ? "uppercase" : layout.headingStyle === "capitalize" ? "capitalize" : "none";

  return StyleSheet.create({
    page: {
      paddingTop: margins.top,
      paddingRight: margins.right,
      paddingBottom: margins.bottom,
      paddingLeft: margins.left,
      fontFamily,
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
      fontFamily,
      fontSize: `${fontSize + 4}pt`,
      fontWeight: "bold",
      color: accent.value,
      textTransform: headingTextTransform,
      borderBottomWidth: layout.headingDecoration === "underline" ? 2 : 0,
      borderBottomColor: layout.headingDecoration === "underline" ? accent.value : "transparent",
      borderLeftWidth: layout.headingDecoration === "left-border" ? 4 : 0,
      borderLeftColor: layout.headingDecoration === "left-border" ? accent.value : "transparent",
      paddingLeft: layout.headingDecoration === "left-border" ? 8 : 0,
      marginBottom: 8,
    },
    entryTitle: {
      fontFamily,
      fontSize: `${fontSize + 1}pt`,
      fontWeight: 600,
      color: accent.value,
    },
    entrySubtitle: {
      fontFamily,
      fontSize: `${fontSize}pt`,
      fontWeight: 500,
      color: "#374151",
    },
    entryMeta: {
      fontFamily,
      fontSize: `${fontSize - 1}pt`,
      color: "#6b7280",
    },
    bullet: {
      fontFamily,
      fontSize: `${fontSize}pt`,
      lineHeight: 1.6,
      color: "#1f2937",
    },
    personalName: {
      fontFamily,
      fontSize: `${fontSize + 8}pt`,
      fontWeight: "bold",
      color: "#111827",
      marginBottom: 4,
    },
    personalHeadline: {
      fontFamily,
      fontSize: `${fontSize + 2}pt`,
      color: accent.value,
      fontWeight: 500,
      marginBottom: 8,
    },
    skillGroupName: {
      fontFamily,
      fontSize: `${fontSize}pt`,
      fontWeight: 600,
      color: "#374151",
      marginBottom: 4,
    },
    skillTag: {
      fontFamily,
      fontSize: `${fontSize - 1}pt`,
      fontWeight: 500,
      color: accent.value,
      backgroundColor: accent.light,
      borderWidth: 1,
      borderColor: accent.value,
      borderRadius: 4,
      paddingHorizontal: 8,
      paddingVertical: 2,
      marginRight: 4,
      marginBottom: 4,
    },
    skillGroup: {
      flexDirection: "row",
      flexWrap: "wrap",
      marginBottom: 12,
    },
    entryContainer: {
      borderLeftWidth: 2,
      borderLeftColor: accent.value,
      paddingLeft: 12,
      marginBottom: 16,
    },
    entryHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 4,
    },
    entryLeft: {
      flex: 1,
    },
    entryRight: {
      textAlign: "right",
      flex: 1,
    },
    bulletList: {
      marginLeft: 16,
      marginTop: 8,
    },
    bulletItem: {
      flexDirection: "row",
      marginBottom: 4,
    },
    bulletPoint: {
      width: 8,
      textAlign: "center",
      color: accent.value,
    },
    bulletText: {
      flex: 1,
      fontFamily,
      fontSize: `${fontSize}pt`,
      lineHeight: 1.6,
      color: "#1f2937",
    },
    summaryText: {
      fontFamily,
      fontSize: `${fontSize}pt`,
      lineHeight,
      color: "#111827",
      textAlign: "justify",
      whiteSpace: "pre-wrap",
    },
    divider: {
      borderBottomWidth: 2,
      borderBottomColor: accent.value,
      marginBottom: 16,
    },
  });
}