import React from "react";
import { Page, View, Text } from "@react-pdf/renderer";
import type { Resume, AppearanceSettings, TemplateLayoutConfig, Section } from "@/lib/store/types";
import { createBaseStyles, formatDate, isPersonalSection, isSummarySection, isSkillsSection, hasEntries } from "./base";

interface CreativeCleanPdfTemplateProps {
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
}

export function CreativeCleanPdfTemplate({ resume, appearance }: CreativeCleanPdfTemplateProps) {
  const baseStyles = createBaseStyles(appearance);
  const { accentColor, fontFamily, fontSize, margins } = appearance;
  const accent = { value: accentColor, light: accentColor };

  const styles = {
    ...baseStyles,
    sectionHeadingContainer: {
      flexDirection: "row" as const,
      alignItems: "center" as const,
      marginBottom: 12,
    },
    accentLine: {
      width: 4,
      height: `${fontSize + 4}pt`,
      backgroundColor: accent.value,
      marginRight: 10,
    },
    sectionHeadingText: {
      fontFamily,
      fontSize: `${fontSize + 4}pt`,
      fontWeight: "bold",
      color: "#111827",
      textTransform: "capitalize" as const,
    },
    entryContainer: {
      ...baseStyles.entryContainer,
      borderLeftWidth: 3,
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
    personalSection: {
      borderBottomWidth: 3,
      borderBottomColor: accent.value,
      marginBottom: 20,
      paddingBottom: 16,
    },
    divider: {
      borderBottomWidth: 1,
      borderBottomColor: accent.value,
      marginBottom: 16,
      marginTop: 8,
    },
  };

  const renderPersonalSection = () => {
    const personalSection = resume.sections.find((s) => s.type === "personal" && s.visible);
    if (!personalSection || !isPersonalSection(personalSection)) return null;

    return (
      <View style={[styles.section, styles.personalSection]} key={personalSection.id}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap" }}>
          <View>
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
              <View style={{ width: 4, height: `${fontSize + 8}pt`, backgroundColor: accent.value, marginRight: 10 }} />
              <Text style={{ ...baseStyles.personalName, color: "#111827" }}>{personalSection.fullName || "Your Name"}</Text>
            </View>
            {personalSection.headline && <Text style={{ ...baseStyles.personalHeadline, color: accent.value }}>{personalSection.headline}</Text>}
          </View>
          <View style={{ textAlign: "right" }}>
            {personalSection.email && <Text style={[baseStyles.entryMeta, { marginBottom: 2 }]}>{personalSection.email}</Text>}
            {personalSection.phone && <Text style={[baseStyles.entryMeta, { marginBottom: 2 }]}>{personalSection.phone}</Text>}
            {personalSection.location && <Text style={[baseStyles.entryMeta, { marginBottom: 2 }]}>{personalSection.location}</Text>}
            {personalSection.linkedin && <Text style={[baseStyles.entryMeta, { marginBottom: 2 }]}>{personalSection.linkedin}</Text>}
            {personalSection.github && <Text style={[baseStyles.entryMeta, { marginBottom: 2 }]}>{personalSection.github}</Text>}
            {personalSection.portfolio && <Text style={[baseStyles.entryMeta, { marginBottom: 2 }]}>{personalSection.portfolio}</Text>}
          </View>
        </View>
      </View>
    );
  };

  const renderSummarySection = (section: Section) => {
    if (!isSummarySection(section) || !section.content) return null;
    return (
      <View style={styles.section} key={section.id}>
        <View style={styles.sectionHeadingContainer}>
          <View style={styles.accentLine} />
          <Text style={styles.sectionHeadingText}>{section.title}</Text>
        </View>
        <Text style={baseStyles.summaryText}>{section.content}</Text>
      </View>
    );
  };

  const renderSkillsSection = (section: Section) => {
    if (!isSkillsSection(section) || !section.groups) return null;
    return (
      <View style={styles.section} key={section.id}>
        <View style={styles.sectionHeadingContainer}>
          <View style={styles.accentLine} />
          <Text style={styles.sectionHeadingText}>{section.title}</Text>
        </View>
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
        <View style={styles.sectionHeadingContainer}>
          <View style={styles.accentLine} />
          <Text style={styles.sectionHeadingText}>{section.title}</Text>
        </View>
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
        {renderPersonalSection()}
        {visibleSections.map((section) => {
          if (section.type === "summary") return renderSummarySection(section);
          if (section.type === "skills") return renderSkillsSection(section);
          return renderEntrySection(section);
        })}
      </View>
    </Page>
  );
}