import React from "react";
import { Page, View, Text } from "@react-pdf/renderer";
import type { Resume, AppearanceSettings, TemplateLayoutConfig, Section } from "@/lib/store/types";
import {
  createBaseStyles,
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
} from "./base";

interface ModernPdfTemplateProps {
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
}

export function ModernPdfTemplate({ resume, appearance }: ModernPdfTemplateProps) {
  const baseStyles = createBaseStyles(appearance);
  const accent = getAccentPalette(appearance.accentColor);

  const styles = {
    ...baseStyles,
    sectionHeading: {
      ...baseStyles.sectionHeading,
      borderLeftWidth: 4,
      borderLeftColor: accent.value,
      paddingLeft: 8,
      borderBottomWidth: 0,
    },
    entryContainer: {
      ...baseStyles.entryContainer,
      borderLeftWidth: 2,
      borderLeftColor: accent.light,
    },
  };

  const visibleSections = [...resume.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const personalSection = visibleSections.find(isPersonalSection);

  const renderEntrySection = (section: Section) => {
    if (!hasEntries(section) || !section.entries.length) return null;
    return (
      <View style={baseStyles.section} key={section.id}>
        <Text style={styles.sectionHeading} minPresenceAhead={36}>{section.title}</Text>
        {section.entries.map((entry) => {
          const title = getEntryPrimaryTitle(entry);
          const subtitle = getEntrySubtitle(entry);
          const dateText = getEntryDateText(entry, appearance.dateFormat);
          const gradeText = getEducationGradeText(entry);

          return (
            <View key={entry.id} style={styles.entryContainer} wrap={false}>
              <View style={baseStyles.entryHeader}>
                <View style={baseStyles.entryLeft}>
                  {title && <Text style={baseStyles.entryTitle}>{title}</Text>}
                  {subtitle && <Text style={baseStyles.entrySubtitle}>{subtitle}</Text>}
                </View>
                <View style={baseStyles.entryRight}>
                  {"location" in entry && entry.location && (
                    <Text style={baseStyles.entryMeta}>{entry.location}</Text>
                  )}
                  {dateText && <Text style={baseStyles.entryMeta}>{dateText}</Text>}
                  {gradeText && <Text style={baseStyles.entryMeta}>{gradeText}</Text>}
                  {"link" in entry && entry.link && (
                    <Text style={[baseStyles.entryMeta, { color: accent.value }]}>{entry.link}</Text>
                  )}
                </View>
              </View>
              {"techStack" in entry && entry.techStack?.length > 0 && (
                <Text style={[baseStyles.entryMeta, { color: accent.value, marginBottom: 3 }]}>
                  {entry.techStack.join(" · ")}
                </Text>
              )}
              {"bullets" in entry && entry.bullets?.length > 0 && (
                <View style={baseStyles.bulletList}>
                  {entry.bullets.filter(Boolean).map((bullet, i) => (
                    <View key={i} style={baseStyles.bulletItem}>
                      <Text style={baseStyles.bulletPoint}>•</Text>
                      <Text style={baseStyles.bulletText}>{bullet}</Text>
                    </View>
                  ))}
                </View>
              )}
              {"description" in entry && entry.description && (
                <Text style={[baseStyles.summaryText, { marginTop: 3 }]}>{entry.description}</Text>
              )}
              {"content" in entry && entry.content && !("description" in entry && entry.description) && (
                <Text style={[baseStyles.summaryText, { marginTop: 3 }]}>{entry.content}</Text>
              )}
              {"proficiency" in entry && entry.proficiency && (
                <Text style={[baseStyles.entryMeta, { marginTop: 2 }]}>
                  Proficiency: {entry.proficiency}
                </Text>
              )}
              {"coursework" in entry && entry.coursework && (
                <Text style={[baseStyles.summaryText, { marginTop: 3 }]}>
                  <Text style={{ fontWeight: "bold" }}>Coursework: </Text>
                  {entry.coursework}
                </Text>
              )}
              {"honors" in entry && entry.honors && (
                <Text style={[baseStyles.summaryText, { marginTop: 3 }]}>
                  <Text style={{ fontWeight: "bold" }}>Honors: </Text>
                  {entry.honors}
                </Text>
              )}
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <Page size="A4" style={baseStyles.page}>
      <View style={baseStyles.container}>
        {personalSection && (
          <View style={[baseStyles.section, { borderLeftWidth: 5, borderLeftColor: accent.value, paddingLeft: 10 }]}>
            <Text style={[baseStyles.personalName, { textTransform: "uppercase" }]}>
              {personalSection.fullName || "Your Name"}
            </Text>
            {personalSection.headline && (
              <Text style={baseStyles.personalHeadline}>{personalSection.headline}</Text>
            )}
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {getContactItems(personalSection).map((item, idx) => (
                <Text key={idx} style={baseStyles.entryMeta}>{item}</Text>
              ))}
            </View>
          </View>
        )}

        {visibleSections.map((section) => {
          if (section.type === "personal") return null;
          if (isSummarySection(section) && section.content) {
            return (
              <View style={baseStyles.section} key={section.id}>
                <Text style={styles.sectionHeading} minPresenceAhead={36}>{section.title}</Text>
                <Text style={[baseStyles.summaryText, { borderLeftWidth: 3, borderLeftColor: accent.light, paddingLeft: 8 }]}>
                  {section.content}
                </Text>
              </View>
            );
          }
          if (isSkillsSection(section) && section.groups) {
            const populated = section.groups.filter((g) => g.skills?.length > 0);
            if (!populated.length) return null;
            return (
              <View style={baseStyles.section} key={section.id}>
                <Text style={styles.sectionHeading} minPresenceAhead={36}>{section.title}</Text>
                {populated.map((group) => (
                  <Text key={group.id} style={[baseStyles.summaryText, { marginBottom: 3 }]}>
                    <Text style={{ fontWeight: "bold", color: accent.value }}>{group.name}: </Text>
                    {group.skills.join(", ")}
                  </Text>
                ))}
              </View>
            );
          }
          return renderEntrySection(section);
        })}
      </View>
    </Page>
  );
}
