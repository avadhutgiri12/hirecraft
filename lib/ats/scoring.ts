/**
 * Rule-based ATS Scoring
 * Calculates ATS score based on resume completeness, keyword matching, and formatting
 */

import type { Section, Resume } from "../store/types";
import { extractKeywords, matchKeywords, generateResumeText } from "./keywords";

export interface ATSScoreBreakdown {
  completeness: number;
  keywordMatch: number;
  formatting: number;
  sections: Record<string, number>;
}

export interface ATSScoreResult {
  score: number; // 0-100
  breakdown: ATSScoreBreakdown;
  keywordAnalysis: {
    matched: string[];
    missing: string[];
    matchPercentage: number;
    jobKeywords: string[];
  };
  suggestions: string[];
}

// Weights for different scoring components (must sum to 100)
const WEIGHTS = {
  completeness: 40,
  keywordMatch: 40,
  formatting: 20,
} as const;

// Section weights for completeness (out of 100 total)
const SECTION_WEIGHTS: Record<string, number> = {
  personal: 20,      // Required - name, contact info
  summary: 10,       // Professional summary
  experience: 25,    // Work experience - most important
  education: 15,     // Education background
  projects: 10,      // Projects
  skills: 15,        // Technical skills
  certifications: 3, // Certifications
  achievements: 2,   // Achievements
  languages: 1,      // Languages
  extracurriculars: 1, // Extracurriculars
  custom: 1,         // Custom sections
};

// Minimum entries required per section for full points
const MIN_ENTRIES: Record<string, number> = {
  personal: 1,
  summary: 1,
  experience: 1,
  education: 1,
  projects: 1,
  skills: 1,
  certifications: 1,
  achievements: 1,
  languages: 1,
  extracurriculars: 1,
  custom: 1,
};

function calculateSectionCompleteness(section: Section): number {
  if (!section.visible) return 0;

  const minEntries = MIN_ENTRIES[section.type] || 1;

  switch (section.type) {
    case "personal": {
      // Check required fields
      const required = ["fullName", "email", "phone", "location"];
      const filled = required.filter(f => section[f as keyof typeof section]?.trim()).length;
      return (filled / required.length) * 100;
    }
    case "summary":
      return section.content?.trim() ? 100 : 0;
    case "skills":
      const totalSkills = section.groups?.reduce((sum, g) => sum + (g.skills?.length || 0), 0) || 0;
      return Math.min(100, (totalSkills / 10) * 100); // Expect at least 10 skills
    case "experience":
    case "education":
    case "projects":
    case "certifications":
    case "achievements":
    case "languages":
    case "extracurriculars": {
      const entries = section.entries || [];
      const validEntries = entries.filter(e => {
        if (section.type === "experience") return e.role?.trim() && e.company?.trim();
        if (section.type === "education") return e.institution?.trim() && e.degree?.trim();
        if (section.type === "projects") return e.name?.trim();
        if (section.type === "certifications") return e.name?.trim() && e.issuer?.trim();
        if (section.type === "achievements") return e.title?.trim();
        if (section.type === "languages") return e.language?.trim();
        if (section.type === "extracurriculars") return e.role?.trim() && e.organization?.trim();
        return true;
      });
      return Math.min(100, (validEntries.length / minEntries) * 100);
    }
    case "custom":
      return (section.entries?.length || 0) >= minEntries ? 100 : 0;
    default:
      return 0;
  }
}

function calculateFormattingScore(resume: Resume): number {
  let score = 100;
  const deductions: string[] = [];

  // Check for very long bullets (ATS may truncate)
  for (const section of resume.sections) {
    if (section.type === "experience" || section.type === "projects") {
      for (const entry of section.entries || []) {
        for (const bullet of entry.bullets || []) {
          if (bullet.length > 200) {
            score -= 2;
            deductions.push(`Long bullet point (${bullet.length} chars)`);
          }
        }
      }
    }
  }

  // Check for empty sections that are visible
  const emptyVisibleSections = resume.sections.filter(s => s.visible && isSectionEmpty(s));
  score -= emptyVisibleSections.length * 5;

  // Check for good structure (has core sections)
  const hasPersonal = resume.sections.some(s => s.type === "personal" && s.visible);
  const hasExperience = resume.sections.some(s => s.type === "experience" && s.visible && (s.entries?.length || 0) > 0);
  const hasEducation = resume.sections.some(s => s.type === "education" && s.visible && (s.entries?.length || 0) > 0);
  const hasSkills = resume.sections.some(s => s.type === "skills" && s.visible);

  if (!hasPersonal) score -= 10;
  if (!hasExperience) score -= 10;
  if (!hasEducation) score -= 5;
  if (!hasSkills) score -= 5;

  return Math.max(0, score);
}

function isSectionEmpty(section: Section): boolean {
  switch (section.type) {
    case "personal":
      return !section.fullName?.trim() && !section.email?.trim() && !section.phone?.trim();
    case "summary":
      return !section.content?.trim();
    case "skills":
      return !section.groups?.some(g => g.skills?.length > 0);
    case "experience":
    case "education":
    case "projects":
    case "certifications":
    case "achievements":
    case "languages":
    case "extracurriculars":
      return !section.entries?.some(e => {
        if (section.type === "experience") return e.role?.trim() && e.company?.trim();
        if (section.type === "education") return e.institution?.trim() && e.degree?.trim();
        if (section.type === "projects") return e.name?.trim();
        if (section.type === "certifications") return e.name?.trim() && e.issuer?.trim();
        if (section.type === "achievements") return e.title?.trim();
        if (section.type === "languages") return e.language?.trim();
        if (section.type === "extracurriculars") return e.role?.trim() && e.organization?.trim();
        return false;
      });
    case "custom":
      return !section.entries?.length;
    default:
      return true;
  }
}

function generateSuggestions(resume: Resume, breakdown: ATSScoreBreakdown, keywordAnalysis: ATSScoreResult["keywordAnalysis"]): string[] {
  const suggestions: string[] = [];

  // Completeness suggestions
  if (breakdown.completeness < 80) {
    const missingCore = [];
    if (!resume.sections.some(s => s.type === "personal" && s.visible && s.fullName?.trim())) missingCore.push("Personal information (name, email, phone)");
    if (!resume.sections.some(s => s.type === "experience" && s.visible && (s.entries?.length || 0) > 0)) missingCore.push("Work experience");
    if (!resume.sections.some(s => s.type === "education" && s.visible && (s.entries?.length || 0) > 0)) missingCore.push("Education");
    if (!resume.sections.some(s => s.type === "skills" && s.visible && s.groups?.some(g => g.skills?.length > 0))) missingCore.push("Skills");

    if (missingCore.length > 0) {
      suggestions.push(`Add missing core sections: ${missingCore.join(", ")}`);
    }

    // Check for sparse sections
    for (const section of resume.sections) {
      if (section.visible) {
        const completeness = calculateSectionCompleteness(section);
        if (completeness < 50 && completeness > 0) {
          suggestions.push(`${section.title} section is incomplete - add more details`);
        }
      }
    }
  }

  // Keyword suggestions
  if (keywordAnalysis.matchPercentage < 50 && keywordAnalysis.jobKeywords.length > 0) {
    const missingCount = keywordAnalysis.missing.length;
    if (missingCount > 0) {
      const topMissing = keywordAnalysis.missing.slice(0, 5).join(", ");
      suggestions.push(`Add missing keywords from job description: ${topMissing}${missingCount > 5 ? ` and ${missingCount - 5} more` : ""}`);
    }
  }

  // Formatting suggestions
  if (breakdown.formatting < 80) {
    suggestions.push("Improve formatting: avoid very long bullet points, ensure all visible sections have content");
  }

  // Section-specific suggestions
  const experienceSection = resume.sections.find(s => s.type === "experience");
  if (experienceSection?.visible && experienceSection.entries) {
    const entriesWithoutBullets = experienceSection.entries.filter(e => !e.bullets?.length);
    if (entriesWithoutBullets.length > 0) {
      suggestions.push("Add bullet points to all experience entries describing your achievements");
    }
    const shortBullets = experienceSection.entries.flatMap(e => e.bullets || []).filter(b => b.trim().length < 20);
    if (shortBullets.length > 0) {
      suggestions.push("Expand short bullet points with specific achievements and metrics");
    }
  }

  const skillsSection = resume.sections.find(s => s.type === "skills");
  if (skillsSection?.visible) {
    const totalSkills = skillsSection.groups?.reduce((sum, g) => sum + (g.skills?.length || 0), 0) || 0;
    if (totalSkills < 8) {
      suggestions.push("Add more technical skills (aim for 10+ skills across categories)");
    }
  }

  // General suggestions if score is low
  if (breakdown.completeness + breakdown.keywordMatch + breakdown.formatting < 150) {
    suggestions.push("Consider adding a professional summary highlighting your key strengths");
    suggestions.push("Include relevant projects with technologies used");
    suggestions.push("Add certifications or relevant coursework if you're a recent graduate");
  }

  return suggestions.slice(0, 8); // Limit to top 8 suggestions
}

export function calculateATSScore(resume: Resume): ATSScoreResult {
  // 1. Calculate completeness score
  let completenessTotal = 0;
  let completenessWeightSum = 0;
  const sectionScores: Record<string, number> = {};

  for (const section of resume.sections) {
    const weight = SECTION_WEIGHTS[section.type] || 0;
    if (weight > 0) {
      const sectionScore = calculateSectionCompleteness(section);
      completenessTotal += sectionScore * weight;
      completenessWeightSum += weight;
      sectionScores[section.type] = Math.round(sectionScore);
    }
  }

  const completenessScore = completenessWeightSum > 0
    ? Math.round(completenessTotal / completenessWeightSum)
    : 0;

  // 2. Calculate keyword match score
  let keywordMatchScore = 0;
  let keywordAnalysis = {
    matched: [] as string[],
    missing: [] as string[],
    matchPercentage: 0,
    jobKeywords: [] as string[],
  };

  if (resume.jobDescription?.trim()) {
    const jobKeywords = getTopKeywords(resume.jobDescription, 30);
    const resumeText = generateResumeText(resume.sections);
    keywordAnalysis = matchKeywords(resumeText, jobKeywords);
    keywordMatchScore = keywordAnalysis.matchPercentage;
  } else {
    // No job description - give partial credit based on skills section richness
    const skillsSection = resume.sections.find(s => s.type === "skills");
    const totalSkills = skillsSection?.groups?.reduce((sum, g) => sum + (g.skills?.length || 0), 0) || 0;
    keywordMatchScore = Math.min(50, totalSkills * 3); // Up to 50 points for skills alone
  }

  // 3. Calculate formatting score
  const formattingScore = calculateFormattingScore(resume);

  // 4. Calculate weighted total
  const totalScore = Math.round(
    (completenessScore * WEIGHTS.completeness +
     keywordMatchScore * WEIGHTS.keywordMatch +
     formattingScore * WEIGHTS.formatting) / 100
  );

  const breakdown: ATSScoreBreakdown = {
    completeness: completenessScore,
    keywordMatch: keywordMatchScore,
    formatting: formattingScore,
    sections: sectionScores,
  };

  const suggestions = generateSuggestions(resume, breakdown, keywordAnalysis);

  return {
    score: Math.max(0, Math.min(100, totalScore)),
    breakdown,
    keywordAnalysis,
    suggestions,
  };
}

// Re-export for convenience
export { getTopKeywords } from "./keywords";

export function getScoreColor(score: number): "green" | "yellow" | "red" {
  if (score >= 80) return "green";
  if (score >= 60) return "yellow";
  return "red";
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return "Excellent";
  if (score >= 80) return "Good";
  if (score >= 70) return "Fair";
  if (score >= 60) return "Needs Improvement";
  return "Poor";
}