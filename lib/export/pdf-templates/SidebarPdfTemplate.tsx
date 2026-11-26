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
  isCertificationsSection,
  isLanguagesSection,
  isPersonalSection,
  isSkillsSection,
  isSummarySection,
  resolvePdfFontFamily,
} from "./base";

interface SidebarPdfTemplateProps {
  resume: Resume;
  appearance: AppearanceSettings & { layout: TemplateLayoutConfig };
}

const SIDEBAR_TYPES = new Set(["personal", "skills", "languages", "certifications"]);

export function SidebarPdfTemplate({ resume, appearance }: SidebarPdfTemplateProps) {
  const baseStyles = createBaseStyles(appearance);
  const { accentColor, fontFamily, fontSize, margins } = appearance;
  const accent = getAccentPalette(accentColor);
  const pdfFont = resolvePdfFontFamily(fontFamily);

  const visibleSections = [...resume.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const personalSection = visibleSections.find(isPersonalSection);
  const sidebarSections = visibleSections.filter((s) => SIDEBAR_TYPES.has(s.type));
  const mainSections = visibleSections.filter((s) => !SIDEBAR_TYPES.has(s.type));

  const sidebarHeading = {
    fontFamily: pdfFont,
    fontSize: `${fontSize + 1}pt`,
    fontWeight: "bold" as const,
    color: "white",
    textTransform: "uppercase" as const,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.35)",
    paddingBottom: 3,
  };

  const sidebarText = {
    fontFamily: pdfFont,
    fontSize: `${Math.max(8, fontSize - 1)}pt`,
    lineHeight: 1.4,
    color: "rgba(255,255,255,0.92)",
    marginBottom: 3,
  };

  return (
    <Page
      size="A4"
      style={{
        flexDirection: "row",
        fontFamily: pdfFont,
        fontSize: `${fontSize}pt`,
        lineHeight: appearance.lineHeight,
        color: "#111827",
        backgroundColor: "white",
      }}
    >
      {/* Left Sidebar */}
      <View
        style={{
          width: "34%",
          backgroundColor: accent.value,
          paddingTop: margins.top,
          paddingBottom: margins.bottom,
          paddingHorizontal: Math.max(12, margins.left * 0.75),
          color: "white",
        }}
      >
        {sidebarSections.map((section) => {
          if (isPersonalSection(section)) {
            return (
              <View key={section.id} style={baseStyles.section}>
                <Text style={sidebarHeading}>CONTACT</Text>
                {getContactItems(section).map((item, idx) => (
                  <Text key={idx} style={sidebarText}>{item}</Text>
                ))}
              </View>
            );
          }

          if (isSkillsSection(section) && section.groups) {
            const populated = section.groups.filter((g) => g.skills?.length > 0);
            if (!populated.length) return null;
            return (
              <View key={section.id} style={baseStyles.section}>
                <Text style={sidebarHeading}>{section.title}</Text>
                {populated.map((group) => (
                  <View key={group.id} style={{ marginBottom: 6 }}>
                    <Text style={{ ...sidebarText, fontWeight: "bold", color: "white" }}>
                      {group.name}
                    </Text>
                    <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                      {group.skills.map((skill) => (
                        <Text
                          key={skill}
                          style={{
                            ...baseStyles.skillTag,
                            color: accent.value,
                            backgroundColor: "white",
                            borderColor: "white",
                          }}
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

          if (isLanguagesSection(section) && section.entries.length > 0) {
            return (
              <View key={section.id} style={baseStyles.section}>
                <Text style={sidebarHeading}>{section.title}</Text>
                {section.entries.map((entry) => (
                  <View key={entry.id} style={{ marginBottom: 4 }}>
                    <Text style={{ ...sidebarText, fontWeight: "bold", marginBottom: 0 }}>
                      {entry.language}
                    </Text>
                    {entry.proficiency && (
                      <Text style={{ ...sidebarText, opacity: 0.8 }}>{entry.proficiency}</Text>
                    )}
                  </View>
                ))}
              </View>
            );
          }

          if (isCertificationsSection(section) && section.entries.length > 0) {
            return (
              <View key={section.id} style={baseStyles.section}>
                <Text style={sidebarHeading}>{section.title}</Text>
                {section.entries.map((entry) => (
                  <View key={entry.id} style={{ marginBottom: 6 }}>
                    <Text style={{ ...sidebarText, fontWeight: "bold", marginBottom: 1 }}>
                      {entry.name}
                    </Text>
                    <Text style={{ ...sidebarText, opacity: 0.85, marginBottom: 0 }}>
                      {entry.issuer}
                    </Text>
                    {entry.date && (
                      <Text style={{ ...sidebarText, opacity: 0.75 }}>
                        {getEntryDateText(entry, appearance.dateFormat)}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            );
          }

          return null;
        })}
      </View>

      {/* Main Content */}
      <View
        style={{
          width: "66%",
          paddingTop: margins.top,
          paddingRight: margins.right,
          paddingBottom: margins.bottom,
          paddingLeft: Math.max(14, margins.left * 0.9),
        }}
      >
        {personalSection && (
          <View
            style={[
              baseStyles.section,
              { borderBottomWidth: 2, borderBottomColor: accent.value, paddingBottom: 10 },
            ]}
          >
            <Text style={baseStyles.personalName}>{personalSection.fullName || "Your Name"}</Text>
            {personalSection.headline && (
              <Text style={baseStyles.personalHeadline}>{personalSection.headline}</Text>
            )}
          </View>
        )}

        {mainSections.map((section: Section) => {
          if (isSummarySection(section) && section.content) {
            return (
              <View key={section.id} style={baseStyles.section}>
                <Text
                  style={[
                    baseStyles.sectionHeading,
                    { borderBottomWidth: 1.5, borderBottomColor: accent.value, paddingBottom: 2 },
                  ]}
                  minPresenceAhead={36}
                >
                  {section.title}
                </Text>
                <Text style={baseStyles.summaryText}>{section.content}</Text>
              </View>
            );
          }

          if (!hasEntries(section) || !section.entries.length) return null;
          return (
            <View key={section.id} style={baseStyles.section}>
              <Text
                style={[
                  baseStyles.sectionHeading,
                  { borderBottomWidth: 1.5, borderBottomColor: accent.value, paddingBottom: 2 },
                ]}
                minPresenceAhead={36}
              >
                {section.title}
              </Text>
              {section.entries.map((entry) => {
                const title = getEntryPrimaryTitle(entry);
                const subtitle = getEntrySubtitle(entry);
                const dateText = getEntryDateText(entry, appearance.dateFormat);
                const gradeText = getEducationGradeText(entry);

                return (
                  <View key={entry.id} style={baseStyles.entryContainer} wrap={false}>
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
        })}
      </View>
    </Page>
  );
}
