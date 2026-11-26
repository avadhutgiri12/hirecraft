import React from "react";
import { Page, View, Text } from "@react-pdf/renderer";
import type { Resume, AppearanceSettings, TemplateLayoutConfig, Section } from "@/lib/store/types";
import { createBaseStyles, formatDate, isPersonalSection, isSummarySection, isSkillsSection, hasEntries } from "./base";

interface MinimalPdfTemplateProps {
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
}

export function MinimalPdfTemplate({ resume, appearance }: MinimalPdfTemplateProps) {
  const baseStyles = createBaseStyles(appearance);
  const { accentColor, fontFamily, fontSize, margins } = appearance;
  const accent = { value: accentColor, light: accentColor };

  const styles = {
    ...baseStyles,
    sectionHeading: {
      ...baseStyles.sectionHeading,
      color: "#374151",
      textTransform: "capitalize" as const,
      borderBottomWidth: 0,
      borderLeftWidth: 0,
      marginBottom: 12,
    },
    personalName: {
      ...baseStyles.personalName,
      color: "#111827",
    },
    personalHeadline: {
      ...baseStyles.personalHeadline,
      color: "#374151",
    },
    entryTitle: {
      ...baseStyles.entryTitle,
      color: "#111827",
    },
    entrySubtitle: {
      ...baseStyles.entrySubtitle,
      color: "#374151",
    },
    divider: {
      borderBottomWidth: 1,
      borderBottomColor: "#e5e7eb",
      marginBottom: 16,
    },
  };

  const renderPersonalSection = () => {
    const personalSection = resume.sections.find((s) => s.type === "personal" && s.visible);
    if (!personalSection || !isPersonalSection(personalSection)) return null;

    return (
      <View style={styles.section} key={personalSection.id}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap", marginBottom: 16 }}>
          <View>
            {personalSection.fullName && <Text style={styles.personalName}>{personalSection.fullName}</Text>}
            {personalSection.headline && <Text style={styles.personalHeadline}>{personalSection.headline}</Text>}
          </View>
          <View style={{ textAlign: "right" }}>
            {personalSection.email && <Text style={[styles.entryMeta, { marginBottom: 2 }]}>{personalSection.email}</Text>}
            {personalSection.phone && <Text style={[styles.entryMeta, { marginBottom: 2 }]}>{personalSection.phone}</Text>}
            {personalSection.location && <Text style={[styles.entryMeta, { marginBottom: 2 }]}>{personalSection.location}</Text>}
            {personalSection.linkedin && <Text style={[styles.entryMeta, { marginBottom: 2 }]}>{personalSection.linkedin}</Text>}
            {personalSection.github && <Text style={[styles.entryMeta, { marginBottom: 2 }]}>{personalSection.github}</Text>}
            {personalSection.portfolio && <Text style={[styles.entryMeta, { marginBottom: 2 }]}>{personalSection.portfolio}</Text>}
          </View>
        </View>
        <View style={styles.divider} />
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
                <Text key={skill} style={[baseStyles.skillTag, { backgroundColor: "#f3f4f6", color: "#374151", borderColor: "#d1d5db" }]}>{skill}</Text>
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
            <View key={entry.id} style={{ marginBottom: 16, paddingLeft: 8 }}>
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
                        <Text key={tech} style={[baseStyles.skillTag, { fontSize: `${fontSize - 2}pt`, backgroundColor: "#f3f4f6", color: "#374151", borderColor: "#d1d5db" }]}>{tech}</Text>
                      ))}
                    </View>
                  )}
                </View>
              </View>
              {entry.bullets && entry.bullets.length > 0 && (
                <View style={baseStyles.bulletList}>
                  {entry.bullets.map((bullet: string, i: number) => (
                    <View key={i} style={baseStyles.bulletItem}>
                      <Text style={{ ...baseStyles.bulletPoint, color: "#9ca3af" }}>•</Text>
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
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <Page size="A4" style={baseStyles.page}>
      <View style={baseStyles.container}>
        {renderPersonalSection()}
        {visibleSections.map((section) => {
          if (section.type === "personal") return null;
          if (section.type === "summary") return renderSummarySection(section);
          if (section.type === "skills") return renderSkillsSection(section);
          return renderEntrySection(section);
        })}
      </View>
    </Page>
  );
}