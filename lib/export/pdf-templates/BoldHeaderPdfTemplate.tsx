import React from "react";
import { Page, View, Text } from "@react-pdf/renderer";
import type { Resume, AppearanceSettings, TemplateLayoutConfig, Section } from "@/lib/store/types";
import { createBaseStyles, formatDate, isPersonalSection, isSummarySection, isSkillsSection, hasEntries } from "./base";

interface BoldHeaderPdfTemplateProps {
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
}

export function BoldHeaderPdfTemplate({ resume, appearance }: BoldHeaderPdfTemplateProps) {
  const baseStyles = createBaseStyles(appearance);
  const { accentColor, fontFamily, fontSize, margins } = appearance;
  const accent = { value: accentColor, light: accentColor };

  const styles = {
    ...baseStyles,
    headerBand: {
      backgroundColor: accent.value,
      paddingTop: margins.top + 24,
      paddingRight: margins.right + 24,
      paddingBottom: 24,
      paddingLeft: margins.left + 24,
      marginTop: -margins.top,
      marginRight: -margins.right,
      marginLeft: -margins.left,
    },
    headerContent: {
      maxWidth: "100%",
    },
    headerName: {
      fontFamily,
      fontSize: `${fontSize + 10}pt`,
      fontWeight: "bold",
      color: "white",
      marginBottom: 4,
    },
    headerHeadline: {
      fontFamily,
      fontSize: `${fontSize + 4}pt`,
      color: "rgba(255,255,255,0.9)",
      fontWeight: 500,
      marginBottom: 8,
    },
    headerContact: {
      fontFamily,
      fontSize: `${fontSize - 1}pt`,
      color: "rgba(255,255,255,0.8)",
      marginBottom: 2,
    },
    sectionHeading: {
      ...baseStyles.sectionHeading,
      color: accent.value,
      borderBottomWidth: 2,
      borderBottomColor: accent.value,
      borderLeftWidth: 0,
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
    skillTag: {
      ...baseStyles.skillTag,
      backgroundColor: accent.light,
      color: accent.value,
      borderColor: accent.value,
    },
  };

  const renderHeaderBand = () => {
    const personalSection = resume.sections.find((s) => s.type === "personal" && s.visible);
    if (!personalSection || !isPersonalSection(personalSection)) return null;

    return (
      <View style={styles.headerBand}>
        <View style={styles.headerContent}>
          <Text style={styles.headerName}>{personalSection.fullName || "Your Name"}</Text>
          {personalSection.headline && <Text style={styles.headerHeadline}>{personalSection.headline}</Text>}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
            {personalSection.email && <Text style={styles.headerContact}>{personalSection.email}</Text>}
            {personalSection.phone && <Text style={styles.headerContact}>{personalSection.phone}</Text>}
            {personalSection.location && <Text style={styles.headerContact}>{personalSection.location}</Text>}
            {personalSection.linkedin && <Text style={styles.headerContact}>{personalSection.linkedin}</Text>}
            {personalSection.github && <Text style={styles.headerContact}>{personalSection.github}</Text>}
            {personalSection.portfolio && <Text style={styles.headerContact}>{personalSection.portfolio}</Text>}
          </View>
        </View>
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

  const renderSkillsSection = (section: Section) => {
    if (!isSkillsSection(section) || !section.groups) return null;
    return (
      <View style={styles.section} key={section.id}>
        <Text style={styles.sectionHeading}>{section.title}</Text>
        <View>
          {section.groups.map((group) => (
            <View key={group.id} style={baseStyles.skillGroup}>
              <Text style={baseStyles.skillGroupName}>{group.name}</Text>
              {group.skills?.map((skill: string) => (
                <Text key={skill} style={styles.skillTag}>{skill}</Text>
              ))}
            </View>
          ))}
        </View>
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
                  {entry.company && <Text style={baseStyles.entrySubtitle}>{entry.company}</Text>}
                  {entry.institution && <Text style={styles.entryTitle}>{entry.institution}</Text>}
                  {entry.degree && entry.field && <Text style={baseStyles.entrySubtitle}>{entry.degree} in {entry.field}</Text>}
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
                        <Text key={tech} style={[styles.skillTag, { fontSize: `${fontSize - 2}pt` }]}>{tech}</Text>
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

  const visibleSections = resume.sections
    .filter((s) => s.visible && s.type !== "personal")
    .sort((a, b) => a.order - b.order);

  return (
    <Page size="A4" style={baseStyles.page}>
      <View style={baseStyles.container}>
        {renderHeaderBand()}
        {visibleSections.map((section) => {
          if (section.type === "summary") return renderSummarySection(section);
          if (section.type === "skills") return renderSkillsSection(section);
          return renderEntrySection(section);
        })}
      </View>
    </Page>
  );
}