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
  resolvePdfFontFamily,
} from "./base";

interface BoldHeaderPdfTemplateProps {
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
}

export function BoldHeaderPdfTemplate({ resume, appearance }: BoldHeaderPdfTemplateProps) {
  const baseStyles = createBaseStyles(appearance);
  const { accentColor, fontFamily, fontSize, margins } = appearance;
  const accent = getAccentPalette(accentColor);
  const pdfFont = resolvePdfFontFamily(fontFamily);

  const visibleSections = [...resume.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const personalSection = visibleSections.find(isPersonalSection);

  const styles = {
    ...baseStyles,
    headerBand: {
      backgroundColor: accent.value,
      paddingTop: Math.max(18, margins.top),
      paddingRight: margins.right,
      paddingBottom: 16,
      paddingLeft: margins.left,
      marginTop: -margins.top,
      marginRight: -margins.right,
      marginLeft: -margins.left,
      marginBottom: appearance.sectionSpacing || 16,
    },
    sectionHeading: {
      ...baseStyles.sectionHeading,
      borderBottomWidth: 2,
      borderBottomColor: accent.value,
      paddingBottom: 2,
    },
    entryContainer: {
      ...baseStyles.entryContainer,
      borderLeftWidth: 3,
      borderLeftColor: accent.value,
      backgroundColor: accent.lighter,
      padding: 8,
    },
  };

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
                <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 4 }}>
                  {entry.techStack.map((tech) => (
                    <Text
                      key={tech}
                      style={[
                        baseStyles.skillTag,
                        { backgroundColor: accent.value, color: "white", borderColor: accent.value },
                      ]}
                    >
                      {tech}
                    </Text>
                  ))}
                </View>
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
          <View style={styles.headerBand}>
            <Text
              style={{
                fontFamily: pdfFont,
                fontSize: `${fontSize + 10}pt`,
                fontWeight: "bold",
                color: "white",
                textTransform: "uppercase",
                marginBottom: 3,
              }}
            >
              {personalSection.fullName || "Your Name"}
            </Text>
            {personalSection.headline && (
              <Text
                style={{
                  fontFamily: pdfFont,
                  fontSize: `${fontSize + 2}pt`,
                  color: "rgba(255,255,255,0.92)",
                  marginBottom: 6,
                }}
              >
                {personalSection.headline}
              </Text>
            )}
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              {getContactItems(personalSection).map((item, idx) => (
                <Text
                  key={idx}
                  style={{
                    fontFamily: pdfFont,
                    fontSize: `${Math.max(8, fontSize - 1)}pt`,
                    color: "rgba(255,255,255,0.88)",
                  }}
                >
                  {item}
                </Text>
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
                <Text style={baseStyles.summaryText}>{section.content}</Text>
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
                  <View key={group.id} style={{ marginBottom: 6 }}>
                    <Text style={[baseStyles.skillGroupName, { color: accent.value }]}>{group.name}</Text>
                    <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                      {group.skills.map((skill) => (
                        <Text
                          key={skill}
                          style={[
                            baseStyles.skillTag,
                            { backgroundColor: accent.value, color: "white", borderColor: accent.value },
                          ]}
                        >
                          {skill}
                        </Text>
                      ))}
                    </View>
                  </View>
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
