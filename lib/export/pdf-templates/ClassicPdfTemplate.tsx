import React from "react";
import { Page, View, Text } from "@react-pdf/renderer";
import type { Resume, AppearanceSettings, TemplateLayoutConfig, Section } from "@/lib/store/types";
import { createBaseStyles, formatDate, isPersonalSection, isSummarySection, isSkillsSection, hasEntries } from "./base";

interface ClassicPdfTemplateProps {
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
}

export function ClassicPdfTemplate({ resume, appearance }: ClassicPdfTemplateProps) {
  const styles = createBaseStyles(appearance);
  const { accentColor, fontFamily, fontSize, margins } = appearance;
  const accent = { value: accentColor, light: accentColor.replace("#", "") }; // simplified for PDF

  // Render Personal Section
  const renderPersonalSection = () => {
    const personalSection = resume.sections.find((s) => s.type === "personal" && s.visible);
    if (!personalSection || !isPersonalSection(personalSection)) return null;

    return (
      <View style={styles.section} key={personalSection.id}>
        <View style={{ borderBottomWidth: 2, borderBottomColor: accent.value, marginBottom: 16, paddingBottom: 16 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap" }}>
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
        </View>
      </View>
    );
  };

  // Render Summary Section
  const renderSummarySection = (section: Section) => {
    if (!isSummarySection(section) || !section.content) return null;
    return (
      <View style={styles.section} key={section.id}>
        <Text style={styles.sectionHeading}>{section.title}</Text>
        <Text style={styles.summaryText}>{section.content}</Text>
      </View>
    );
  };

  // Render Skills Section
  const renderSkillsSection = (section: Section) => {
    if (!isSkillsSection(section) || !section.groups) return null;
    return (
      <View style={styles.section} key={section.id}>
        <Text style={styles.sectionHeading}>{section.title}</Text>
        <View>
          {section.groups.map((group) => (
            <View key={group.id} style={styles.skillGroup}>
              <Text style={styles.skillGroupName}>{group.name}</Text>
              {group.skills?.map((skill: string) => (
                <Text key={skill} style={styles.skillTag}>
                  {skill}
                </Text>
              ))}
            </View>
          ))}
        </View>
      </View>
    );
  };

  // Render Entry-based Sections (Education, Experience, Projects, etc.)
  const renderEntrySection = (section: Section) => {
    if (!hasEntries(section) || !section.entries.length) return null;
    return (
      <View style={styles.section} key={section.id}>
        <Text style={styles.sectionHeading}>{section.title}</Text>
        <View>
          {section.entries.map((entry) => (
            <View key={entry.id} style={styles.entryContainer}>
              <View style={styles.entryHeader}>
                <View style={styles.entryLeft}>
                  {entry.role && <Text style={styles.entryTitle}>{entry.role}</Text>}
                  {entry.company && <Text style={styles.entrySubtitle}>{entry.company}</Text>}
                  {entry.institution && <Text style={styles.entryTitle}>{entry.institution}</Text>}
                  {entry.degree && entry.field && <Text style={styles.entrySubtitle}>{entry.degree} in {entry.field}</Text>}
                  {entry.name && <Text style={styles.entryTitle}>{entry.name}</Text>}
                  {entry.title && <Text style={styles.entryTitle}>{entry.title}</Text>}
                </View>
                <View style={styles.entryRight}>
                  {entry.location && <Text style={styles.entryMeta}>{entry.location}</Text>}
                  <Text style={styles.entryMeta}>
                    {formatDate(entry.startDate, appearance.dateFormat)}
                    {entry.endDate && ` – ${formatDate(entry.endDate, appearance.dateFormat)}`}
                    {entry.isPresent && " – Present"}
                  </Text>
                  {entry.cgpa && <Text style={styles.entryMeta}>CGPA: {entry.cgpa}</Text>}
                  {entry.percentage && <Text style={styles.entryMeta}>{entry.percentage}</Text>}
                  {entry.link && <Text style={[styles.entryMeta, { color: accent.value }]}>{entry.link}</Text>}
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
                <View style={styles.bulletList}>
                  {entry.bullets.map((bullet: string, i: number) => (
                    <View key={i} style={styles.bulletItem}>
                      <Text style={styles.bulletPoint}>•</Text>
                      <Text style={styles.bulletText}>{bullet}</Text>
                    </View>
                  ))}
                </View>
              )}
              {entry.description && <Text style={[styles.entryMeta, { marginTop: 8, color: "#111827" }]}>{entry.description}</Text>}
              {entry.proficiency && <Text style={[styles.entryMeta, { marginTop: 8, color: "#111827" }]}>Proficiency: {entry.proficiency}</Text>}
              {entry.coursework && <Text style={[styles.entryMeta, { marginTop: 8, color: "#111827" }]}><Text style={{ fontWeight: "bold" }}>Coursework:</Text> {entry.coursework}</Text>}
              {entry.honors && <Text style={[styles.entryMeta, { marginTop: 8, color: "#111827" }]}><Text style={{ fontWeight: "bold" }}>Honors:</Text> {entry.honors}</Text>}
            </View>
          ))}
        </View>
      </View>
    );
  };

  // Render all sections in order
  const visibleSections = resume.sections
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <Page size="A4" style={styles.page}>
      <View style={styles.container}>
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