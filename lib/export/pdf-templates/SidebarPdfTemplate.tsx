import React from "react";
import { Page, View, Text } from "@react-pdf/renderer";
import type { Resume, AppearanceSettings, TemplateLayoutConfig, Section } from "@/lib/store/types";
import { createBaseStyles, formatDate, isPersonalSection, isSummarySection, isSkillsSection, hasEntries } from "./base";

interface SidebarPdfTemplateProps {
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
}

export function SidebarPdfTemplate({ resume, appearance }: SidebarPdfTemplateProps) {
  const baseStyles = createBaseStyles(appearance);
  const { accentColor, fontFamily, fontSize, margins } = appearance;
  const accent = { value: accentColor, light: accentColor };

  const styles = {
    ...baseStyles,
    page: {
      ...baseStyles.page,
      flexDirection: "row" as const,
    },
    sidebar: {
      width: "35%",
      backgroundColor: accent.value,
      padding: 24,
      paddingTop: margins.top,
      paddingBottom: margins.bottom,
      color: "white",
    },
    mainContent: {
      width: "65%",
      padding: 24,
      paddingTop: margins.top,
      paddingRight: margins.right,
      paddingBottom: margins.bottom,
      paddingLeft: margins.left,
    },
    sidebarSection: {
      marginBottom: 24,
    },
    sidebarHeading: {
      fontFamily,
      fontSize: `${fontSize + 2}pt`,
      fontWeight: "bold",
      color: "white",
      textTransform: "uppercase" as const,
      marginBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: "rgba(255,255,255,0.3)",
      paddingBottom: 4,
    },
    sidebarText: {
      fontFamily,
      fontSize: `${fontSize - 1}pt`,
      lineHeight: 1.6,
      color: "rgba(255,255,255,0.9)",
      marginBottom: 4,
    },
    sidebarLink: {
      fontFamily,
      fontSize: `${fontSize - 1}pt`,
      color: "rgba(255,255,255,0.8)",
      textDecoration: "underline" as const,
    },
    skillGroupName: {
      fontFamily,
      fontSize: `${fontSize}pt`,
      fontWeight: 600,
      color: "white",
      marginBottom: 4,
      marginTop: 12,
    },
    skillTag: {
      fontFamily,
      fontSize: `${fontSize - 1}pt`,
      fontWeight: 500,
      color: accent.value,
      backgroundColor: "white",
      borderWidth: 1,
      borderColor: "white",
      borderRadius: 4,
      paddingHorizontal: 8,
      paddingVertical: 2,
      marginRight: 4,
      marginBottom: 4,
    },
    sectionHeading: {
      ...baseStyles.sectionHeading,
      color: accent.value,
    },
    entryContainer: {
      ...baseStyles.entryContainer,
      borderLeftWidth: 2,
      borderLeftColor: accent.value,
    },
    bulletPoint: {
      ...baseStyles.bulletPoint,
      color: accent.value,
    },
    entryTitle: {
      ...baseStyles.entryTitle,
      color: accent.value,
    },
    entrySubtitle: {
      ...baseStyles.entrySubtitle,
      color: "#374151",
    },
  };

  const renderSidebar = () => {
    const personalSection = resume.sections.find((s) => s.type === "personal" && s.visible);
    const skillsSection = resume.sections.find((s) => s.type === "skills" && s.visible);
    const languagesSection = resume.sections.find((s) => s.type === "languages" && s.visible);

    return (
      <View style={styles.sidebar}>
        {/* Personal Info in Sidebar */}
        {personalSection && isPersonalSection(personalSection) && (
          <View style={styles.sidebarSection}>
            <Text style={styles.sidebarHeading}>CONTACT</Text>
            {personalSection.email && <Text style={styles.sidebarText}>{personalSection.email}</Text>}
            {personalSection.phone && <Text style={styles.sidebarText}>{personalSection.phone}</Text>}
            {personalSection.location && <Text style={styles.sidebarText}>{personalSection.location}</Text>}
            {personalSection.linkedin && <Text style={styles.sidebarLink}>{personalSection.linkedin}</Text>}
            {personalSection.github && <Text style={styles.sidebarLink}>{personalSection.github}</Text>}
            {personalSection.portfolio && <Text style={styles.sidebarLink}>{personalSection.portfolio}</Text>}
          </View>
        )}

        {/* Skills in Sidebar */}
        {skillsSection && isSkillsSection(skillsSection) && skillsSection.groups && (
          <View style={styles.sidebarSection}>
            <Text style={styles.sidebarHeading}>SKILLS</Text>
            {skillsSection.groups.map((group) => (
              <View key={group.id}>
                <Text style={styles.skillGroupName}>{group.name.toUpperCase()}</Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                  {group.skills?.map((skill: string) => (
                    <Text key={skill} style={styles.skillTag}>{skill}</Text>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Languages in Sidebar */}
        {languagesSection && hasEntries(languagesSection) && (
          <View style={styles.sidebarSection}>
            <Text style={styles.sidebarHeading}>LANGUAGES</Text>
            {languagesSection.entries.map((entry) => (
              <View key={entry.id} style={{ marginBottom: 8 }}>
                <Text style={styles.sidebarText}>{entry.language}</Text>
                <Text style={{ ...styles.sidebarText, fontSize: `${fontSize - 2}pt`, opacity: 0.7 }}>{entry.proficiency}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  const renderMainContent = () => {
    const personalSection = resume.sections.find((s) => s.type === "personal" && s.visible);
    const visibleSections = resume.sections
      .filter((s) => s.visible && s.type !== "personal" && s.type !== "skills" && s.type !== "languages")
      .sort((a, b) => a.order - b.order);

    return (
      <View style={styles.mainContent}>
        {/* Personal Header in Main Content */}
        {personalSection && isPersonalSection(personalSection) && (
          <View style={[styles.section, { marginBottom: 24, borderBottomWidth: 2, borderBottomColor: accent.value, paddingBottom: 16 }]} key={personalSection.id}>
            <Text style={{ ...baseStyles.personalName, color: "#111827" }}>{personalSection.fullName || "Your Name"}</Text>
            {personalSection.headline && <Text style={{ ...baseStyles.personalHeadline, color: accent.value }}>{personalSection.headline}</Text>}
          </View>
        )}

        {/* Other Sections */}
        {visibleSections.map((section) => {
          if (section.type === "summary") return renderSummarySection(section);
          if (section.type === "skills") return null; // Already in sidebar
          if (section.type === "languages") return null; // Already in sidebar
          return renderEntrySection(section);
        })}
      </View>
    );
  };

  const renderSummarySection = (section: Section) => {
    if (!isSummarySection(section) || !section.content) return null;
    return (
      <View style={styles.section} key={section.id}>
        <Text style={styles.sectionHeading}>{section.title}</Text>
        <Text style={baseStyles.summaryText}>{section.content}</Text>
      </View>
    );
  };

  const renderEntrySection = (section: Section) => {
    if (!hasEntries(section) || !section.entries.length) return null;
    return (
      <View style={styles.section} key={section.id}>
        <Text style={styles.sectionHeading}>{section.title}</Text>
        <View>
          {section.entries.map((entry) => (
            <View key={entry.id} style={styles.entryContainer}>
              <View style={baseStyles.entryHeader}>
                <View style={baseStyles.entryLeft}>
                  {entry.role && <Text style={styles.entryTitle}>{entry.role}</Text>}
                  {entry.company && <Text style={styles.entrySubtitle}>{entry.company}</Text>}
                  {entry.institution && <Text style={styles.entryTitle}>{entry.institution}</Text>}
                  {entry.degree && entry.field && <Text style={styles.entrySubtitle}>{entry.degree} in {entry.field}</Text>}
                  {entry.name && <Text style={styles.entryTitle}>{entry.name}</Text>}
                  {entry.title && <Text style={styles.entryTitle}>{entry.title}</Text>}
                </View>
                <View style={baseStyles.entryRight}>
                  {entry.location && <Text style={baseStyles.entryMeta}>{entry.location}</Text>}
                  <Text style={baseStyles.entryMeta}>
                    {formatDate(entry.startDate, appearance.dateFormat)}
                    {entry.endDate && ` – ${formatDate(entry.endDate, appearance.dateFormat)}`}
                    {entry.isPresent && " – Present"}
                  </Text>
                  {entry.cgpa && <Text style={baseStyles.entryMeta}>CGPA: {entry.cgpa}</Text>}
                  {entry.percentage && <Text style={baseStyles.entryMeta}>{entry.percentage}</Text>}
                  {entry.link && <Text style={[baseStyles.entryMeta, { color: accent.value }]}>{entry.link}</Text>}
                  {entry.techStack && entry.techStack.length > 0 && (
                    <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 4 }}>
                      {entry.techStack.map((tech: string) => (
                        <Text key={tech} style={[baseStyles.skillTag, { fontSize: `${fontSize - 2}pt`, backgroundColor: accent.light, color: accent.value, borderColor: accent.value }]}>{tech}</Text>
                      ))}
                    </View>
                  )}
                </View>
              </View>
              {entry.bullets && entry.bullets.length > 0 && (
                <View style={baseStyles.bulletList}>
                  {entry.bullets.map((bullet: string, i: number) => (
                    <View key={i} style={baseStyles.bulletItem}>
                      <Text style={styles.bulletPoint}>•</Text>
                      <Text style={baseStyles.bulletText}>{bullet}</Text>
                    </View>
                  ))}
                </View>
              )}
              {entry.description && <Text style={[baseStyles.entryMeta, { marginTop: 8, color: "#111827" }]}>{entry.description}</Text>}
              {entry.proficiency && <Text style={[baseStyles.entryMeta, { marginTop: 8, color: "#111827" }]}>Proficiency: {entry.proficiency}</Text>}
              {entry.coursework && <Text style={[baseStyles.entryMeta, { marginTop: 8, color: "#111827" }]}><Text style={{ fontWeight: "bold" }}>Coursework:</Text> {entry.coursework}</Text>}
              {entry.honors && <Text style={[baseStyles.entryMeta, { marginTop: 8, color: "#111827" }]}><Text style={{ fontWeight: "bold" }}>Honors:</Text> {entry.honors}</Text>}
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <Page size="A4" style={styles.page}>
      {renderSidebar()}
      {renderMainContent()}
    </Page>
  );
}