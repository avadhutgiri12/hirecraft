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

interface ClassicPdfTemplateProps {
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
}

export function ClassicPdfTemplate({ resume, appearance }: ClassicPdfTemplateProps) {
  const styles = createBaseStyles(appearance);
  const accent = getAccentPalette(appearance.accentColor);

  const visibleSections = [...resume.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const renderPersonalSection = () => {
    const personalSection = visibleSections.find(isPersonalSection);
    if (!personalSection) return null;

    return (
      <View style={styles.section} key={personalSection.id}>
        <View style={{ borderBottomWidth: 2, borderBottomColor: accent.value, paddingBottom: 10 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.personalName}>{personalSection.fullName || "Your Name"}</Text>
              {personalSection.headline && (
                <Text style={styles.personalHeadline}>{personalSection.headline}</Text>
              )}
            </View>
            <View style={{ textAlign: "right", maxWidth: "45%" }}>
              {getContactItems(personalSection).map((item, idx) => (
                <Text key={idx} style={[styles.entryMeta, { marginBottom: 2 }]}>
                  {item}
                </Text>
              ))}
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderSummarySection = (section: Section) => {
    if (!isSummarySection(section) || !section.content) return null;
    return (
      <View style={styles.section} key={section.id}>
        <Text style={styles.sectionHeading} minPresenceAhead={36}>{section.title}</Text>
        <Text style={styles.summaryText}>{section.content}</Text>
      </View>
    );
  };

  const renderSkillsSection = (section: Section) => {
    if (!isSkillsSection(section) || !section.groups) return null;
    const populated = section.groups.filter((g) => g.skills?.length > 0);
    if (populated.length === 0) return null;

    return (
      <View style={styles.section} key={section.id}>
        <Text style={styles.sectionHeading} minPresenceAhead={36}>{section.title}</Text>
        <View>
          {populated.map((group) => (
            <View key={group.id} style={{ marginBottom: 4 }}>
              <Text style={styles.summaryText}>
                <Text style={{ fontWeight: "bold" }}>{group.name}: </Text>
                {group.skills.join(", ")}
              </Text>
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
        <Text style={styles.sectionHeading} minPresenceAhead={36}>{section.title}</Text>
        <View>
          {section.entries.map((entry) => {
            const title = getEntryPrimaryTitle(entry);
            const subtitle = getEntrySubtitle(entry);
            const dateText = getEntryDateText(entry, appearance.dateFormat);
            const gradeText = getEducationGradeText(entry);

            return (
              <View key={entry.id} style={styles.entryContainer} wrap={false}>
                <View style={styles.entryHeader}>
                  <View style={styles.entryLeft}>
                    {title && <Text style={styles.entryTitle}>{title}</Text>}
                    {subtitle && <Text style={styles.entrySubtitle}>{subtitle}</Text>}
                  </View>
                  <View style={styles.entryRight}>
                    {"location" in entry && entry.location && (
                      <Text style={styles.entryMeta}>{entry.location}</Text>
                    )}
                    {dateText && <Text style={styles.entryMeta}>{dateText}</Text>}
                    {gradeText && <Text style={styles.entryMeta}>{gradeText}</Text>}
                    {"link" in entry && entry.link && (
                      <Text style={[styles.entryMeta, { color: accent.value }]}>{entry.link}</Text>
                    )}
                  </View>
                </View>

                {"techStack" in entry && entry.techStack?.length > 0 && (
                  <Text style={[styles.entryMeta, { color: "#374151", marginBottom: 3 }]}>
                    <Text style={{ fontWeight: "bold" }}>Tech: </Text>
                    {entry.techStack.join(", ")}
                  </Text>
                )}

                {"bullets" in entry && entry.bullets?.length > 0 && (
                  <View style={styles.bulletList}>
                    {entry.bullets.filter(Boolean).map((bullet, i) => (
                      <View key={i} style={styles.bulletItem}>
                        <Text style={styles.bulletPoint}>•</Text>
                        <Text style={styles.bulletText}>{bullet}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {"description" in entry && entry.description && (
                  <Text style={[styles.summaryText, { marginTop: 3 }]}>{entry.description}</Text>
                )}
                {"content" in entry && entry.content && !("description" in entry && entry.description) && (
                  <Text style={[styles.summaryText, { marginTop: 3 }]}>{entry.content}</Text>
                )}
                {"proficiency" in entry && entry.proficiency && (
                  <Text style={[styles.entryMeta, { marginTop: 2 }]}>
                    Proficiency: {entry.proficiency}
                  </Text>
                )}
                {"coursework" in entry && entry.coursework && (
                  <Text style={[styles.summaryText, { marginTop: 3 }]}>
                    <Text style={{ fontWeight: "bold" }}>Coursework: </Text>
                    {entry.coursework}
                  </Text>
                )}
                {"honors" in entry && entry.honors && (
                  <Text style={[styles.summaryText, { marginTop: 3 }]}>
                    <Text style={{ fontWeight: "bold" }}>Honors: </Text>
                    {entry.honors}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      </View>
    );
  };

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
