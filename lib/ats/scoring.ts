/**
 * Rule-based ATS Scoring
 * Scoring weights and category thresholds live in ATS_CONFIG for easy tuning.
 */

import type { Section, SectionType, Resume } from "../store/types";
import { isATSFriendly } from "../templates/definitions";
import {
  ACTION_VERBS,
  generateResumeText,
  getTopKeywords,
  matchKeywords,
  suggestKeywordPlacements,
  type KeywordPlacementHint,
} from "./keywords";

export interface ATSFixItem {
  id: string;
  message: string;
  severity: "high" | "medium" | "low";
  sectionType?: SectionType;
  sectionId?: string;
}

export interface ATSScoreBreakdown {
  completeness: number;
  bulletQuality: number;
  keywordMatch: number;
  formatting: number;
  sections: Record<string, number>;
}

export interface ATSScoreResult {
  score: number; // 0-100
  hasJobDescription: boolean;
  weightNote: string;
  breakdown: ATSScoreBreakdown;
  keywordAnalysis: {
    matched: string[];
    missing: string[];
    matchPercentage: number;
    jobKeywords: string[];
    placements: KeywordPlacementHint[];
  };
  suggestions: string[];
  prioritizedFixes: ATSFixItem[];
}

/**
 * Configurable ATS scoring weights.
 * - With a Job Description: completeness (30) + bulletQuality (20) + keywordMatch (35) + formatting (15) = 100
 * - Without a Job Description: keywordMatch weight is redistributed proportionally to completeness, bulletQuality, and formatting.
 */
export const ATS_CONFIG = {
  weightsWithJD: {
    completeness: 30,
    bulletQuality: 20,
    keywordMatch: 35,
    formatting: 15,
  },
  weightsWithoutJD: {
    completeness: 46,
    bulletQuality: 31,
    keywordMatch: 0,
    formatting: 23,
  },
  sectionWeights: {
    personal: 20,
    summary: 12,
    experience: 22,
    education: 16,
    projects: 14,
    skills: 16,
    certifications: 3,
    achievements: 2,
    languages: 1,
    extracurriculars: 1,
    custom: 1,
  } satisfies Record<SectionType, number>,
  targetMinSkills: 8,
  maxBulletChars: 200,
  minBulletChars: 25,
  minSummaryChars: 80,
  maxSummaryChars: 600,
} as const;

const PLACEHOLDER_PATTERNS = [
  /lorem ipsum/i,
  /your name/i,
  /john doe/i,
  /untitled/i,
  /\btbd\b/i,
  /\[insert/i,
];

const FIRST_PERSON_REGEX = /\b(i|me|my|mine|we|our|ours)\b/i;
const METRIC_REGEX = /(\d+%|\d+\+|\d+x\b|\$\d+|₹\d+|\b\d{2,}\b)/i;

function isSectionEmpty(section: Section): boolean {
  switch (section.type) {
    case "personal":
      return !section.fullName?.trim() && !section.email?.trim() && !section.phone?.trim();
    case "summary":
      return !section.content?.trim();
    case "skills":
      return !section.groups?.some((g) => (g.skills?.length || 0) > 0);
    case "experience":
      return !section.entries?.some((e) => e.role?.trim() || e.company?.trim());
    case "education":
      return !section.entries?.some((e) => e.institution?.trim() || e.degree?.trim());
    case "projects":
      return !section.entries?.some((e) => e.name?.trim());
    case "certifications":
      return !section.entries?.some((e) => e.name?.trim() || e.issuer?.trim());
    case "achievements":
      return !section.entries?.some((e) => e.title?.trim());
    case "languages":
      return !section.entries?.some((e) => e.language?.trim());
    case "extracurriculars":
      return !section.entries?.some((e) => e.role?.trim() || e.organization?.trim());
    case "custom":
      return !section.entries?.some((e) => (e.title || e.content || e.description)?.trim());
  }
}

function calculateSectionCompleteness(section: Section): number {
  if (!section.visible) return 0;

  switch (section.type) {
    case "personal": {
      const checks = [
        section.fullName,
        section.email,
        section.phone,
        section.location,
        section.linkedin || section.github || section.portfolio,
      ];
      const filled = checks.filter((v) => v?.trim()).length;
      return Math.round((filled / checks.length) * 100);
    }
    case "summary": {
      const len = section.content?.trim().length || 0;
      if (len === 0) return 0;
      if (len < ATS_CONFIG.minSummaryChars) return 60;
      if (len > ATS_CONFIG.maxSummaryChars) return 80;
      return 100;
    }
    case "skills": {
      const totalSkills =
        section.groups?.reduce((sum, g) => sum + (g.skills?.length || 0), 0) || 0;
      return Math.min(100, Math.round((totalSkills / ATS_CONFIG.targetMinSkills) * 100));
    }
    case "experience": {
      const valid = section.entries.filter((e) => e.role?.trim() && e.company?.trim());
      if (valid.length === 0) return 0;
      const withBullets = valid.filter((e) => (e.bullets?.filter((b) => b.trim()).length || 0) > 0);
      return withBullets.length > 0 ? 100 : 60;
    }
    case "education": {
      const valid = section.entries.filter((e) => e.institution?.trim() && e.degree?.trim());
      return valid.length > 0 ? 100 : 0;
    }
    case "projects": {
      const valid = section.entries.filter((e) => e.name?.trim());
      if (valid.length === 0) return 0;
      const withBullets = valid.filter((e) => (e.bullets?.filter((b) => b.trim()).length || 0) > 0);
      return withBullets.length >= 1 ? 100 : 65;
    }
    case "certifications": {
      const valid = section.entries.filter((e) => e.name?.trim() && e.issuer?.trim());
      return valid.length > 0 ? 100 : 0;
    }
    case "achievements": {
      const valid = section.entries.filter((e) => e.title?.trim());
      return valid.length > 0 ? 100 : 0;
    }
    case "languages": {
      const valid = section.entries.filter((e) => e.language?.trim());
      return valid.length > 0 ? 100 : 0;
    }
    case "extracurriculars": {
      const valid = section.entries.filter((e) => e.role?.trim() && e.organization?.trim());
      return valid.length > 0 ? 100 : 0;
    }
    case "custom": {
      const valid = section.entries.filter((e) => (e.title || e.content)?.trim());
      return valid.length > 0 ? 100 : 0;
    }
  }
}

interface BulletAnalysis {
  score: number;
  totalBullets: number;
  actionVerbCount: number;
  quantifiedCount: number;
  firstPersonCount: number;
  tooLongCount: number;
  tooShortCount: number;
}

function analyzeBullets(resume: Resume): BulletAnalysis {
  const bullets: string[] = [];

  for (const section of resume.sections) {
    if (!section.visible) continue;
    if (section.type === "experience" || section.type === "projects") {
      for (const entry of section.entries) {
        for (const bullet of entry.bullets || []) {
          if (bullet.trim()) bullets.push(bullet.trim());
        }
      }
    }
  }

  if (bullets.length === 0) {
    return {
      score: 0,
      totalBullets: 0,
      actionVerbCount: 0,
      quantifiedCount: 0,
      firstPersonCount: 0,
      tooLongCount: 0,
      tooShortCount: 0,
    };
  }

  let actionVerbCount = 0;
  let quantifiedCount = 0;
  let firstPersonCount = 0;
  let tooLongCount = 0;
  let tooShortCount = 0;

  for (const bullet of bullets) {
    const firstWord = bullet.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z-]/g, "") || "";
    if (ACTION_VERBS.has(firstWord)) actionVerbCount++;
    if (METRIC_REGEX.test(bullet)) quantifiedCount++;
    if (FIRST_PERSON_REGEX.test(bullet)) firstPersonCount++;
    if (bullet.length > ATS_CONFIG.maxBulletChars) tooLongCount++;
    if (bullet.length < ATS_CONFIG.minBulletChars) tooShortCount++;
  }

  const actionRatio = actionVerbCount / bullets.length;
  const metricRatio = Math.min(1, quantifiedCount / Math.max(2, Math.ceil(bullets.length * 0.4)));
  const cleanLengthRatio =
    (bullets.length - tooLongCount - tooShortCount) / bullets.length;
  const noFirstPersonPenalty = firstPersonCount * 8;

  const rawScore =
    actionRatio * 40 + metricRatio * 35 + Math.max(0, cleanLengthRatio) * 25 - noFirstPersonPenalty;

  return {
    score: Math.max(0, Math.min(100, Math.round(rawScore))),
    totalBullets: bullets.length,
    actionVerbCount,
    quantifiedCount,
    firstPersonCount,
    tooLongCount,
    tooShortCount,
  };
}

function calculateFormattingScore(
  resume: Resume,
  bulletAnalysis: BulletAnalysis
): { score: number; issues: ATSFixItem[] } {
  let score = 100;
  const issues: ATSFixItem[] = [];

  // 1. Template ATS safety check
  if (!isATSFriendly(resume.templateId)) {
    score -= 20;
    issues.push({
      id: "designer-template",
      message: `Template "${resume.templateId}" is a Designer layout; switch to Classic, Minimal, or Modern for best ATS parsing.`,
      severity: "high",
    });
  }

  // 2. Empty visible sections
  const emptyVisible = resume.sections.filter((s) => s.visible && isSectionEmpty(s));
  if (emptyVisible.length > 0) {
    score -= Math.min(20, emptyVisible.length * 5);
    const firstEmpty = emptyVisible[0];
    issues.push({
      id: "empty-visible-sections",
      message: `Fill or hide ${emptyVisible.length} empty visible section${emptyVisible.length > 1 ? "s" : ""} (${emptyVisible.map((s) => s.title).slice(0, 2).join(", ")}).`,
      severity: "medium",
      sectionType: firstEmpty.type,
      sectionId: firstEmpty.id,
    });
  }

  // 3. Long bullets
  if (bulletAnalysis.tooLongCount > 0) {
    score -= Math.min(15, bulletAnalysis.tooLongCount * 3);
  }

  // 4. Placeholder text check
  const resumeText = generateResumeText(resume.sections);
  const hasPlaceholder = PLACEHOLDER_PATTERNS.some((p) => p.test(resumeText));
  if (hasPlaceholder) {
    score -= 15;
    issues.push({
      id: "placeholder-text",
      message: "Remove leftover placeholder text (e.g., 'John Doe', 'Untitled', or 'Lorem ipsum').",
      severity: "high",
      sectionType: "personal",
    });
  }

  // 5. Missing core structure
  const hasPersonal = resume.sections.some((s) => s.type === "personal" && s.visible && !isSectionEmpty(s));
  const hasExpOrProjects = resume.sections.some(
    (s) => (s.type === "experience" || s.type === "projects") && s.visible && !isSectionEmpty(s)
  );
  const hasEducation = resume.sections.some((s) => s.type === "education" && s.visible && !isSectionEmpty(s));
  const hasSkills = resume.sections.some((s) => s.type === "skills" && s.visible && !isSectionEmpty(s));

  if (!hasPersonal) score -= 15;
  if (!hasExpOrProjects) score -= 15;
  if (!hasEducation) score -= 10;
  if (!hasSkills) score -= 10;

  // 6. Total content density heuristic (roughly 1200–4500 chars is healthy 1-page density)
  const charCount = resumeText.trim().length;
  if (charCount > 0 && charCount < 500) {
    score -= 10;
    issues.push({
      id: "sparse-resume",
      message: "Resume content is sparse — expand project or experience bullets for stronger ATS coverage.",
      severity: "medium",
      sectionType: "projects",
    });
  } else if (charCount > 5200) {
    score -= 8;
    issues.push({
      id: "overstuffed-resume",
      message: "Resume text is very dense and likely exceeds 1–2 pages; consider trimming older or less relevant bullets.",
      severity: "low",
      sectionType: "experience",
    });
  }

  return { score: Math.max(0, score), issues };
}

function findSectionId(resume: Resume, type: SectionType): string | undefined {
  return resume.sections.find((s) => s.type === type)?.id;
}

function buildPrioritizedFixes(
  resume: Resume,
  breakdown: ATSScoreBreakdown,
  bulletAnalysis: BulletAnalysis,
  formattingIssues: ATSFixItem[],
  keywordAnalysis: ATSScoreResult["keywordAnalysis"],
  hasJobDescription: boolean
): ATSFixItem[] {
  const fixes: ATSFixItem[] = [];

  const personal = resume.sections.find((s) => s.type === "personal");
  if (personal && personal.type === "personal") {
    const missingContact: string[] = [];
    if (!personal.fullName?.trim()) missingContact.push("full name");
    if (!personal.email?.trim()) missingContact.push("email");
    if (!personal.phone?.trim()) missingContact.push("phone");
    if (!personal.location?.trim()) missingContact.push("location");
    if (!personal.linkedin?.trim() && !personal.github?.trim()) missingContact.push("LinkedIn or GitHub");

    if (missingContact.length > 0) {
      fixes.push({
        id: "missing-contact",
        message: `Complete your contact info: add ${missingContact.join(", ")}.`,
        severity: "high",
        sectionType: "personal",
        sectionId: personal.id,
      });
    }
  }

  const education = resume.sections.find((s) => s.type === "education");
  if (!education || !education.visible || isSectionEmpty(education)) {
    fixes.push({
      id: "missing-education",
      message: "Add at least one Education entry with institution, degree, and CGPA/percentage.",
      severity: "high",
      sectionType: "education",
      sectionId: education?.id,
    });
  }

  const hasExp = resume.sections.some((s) => s.type === "experience" && s.visible && !isSectionEmpty(s));
  const hasProj = resume.sections.some((s) => s.type === "projects" && s.visible && !isSectionEmpty(s));
  if (!hasExp && !hasProj) {
    fixes.push({
      id: "missing-exp-projects",
      message: "Add internships, work experience, or academic projects with impact bullets.",
      severity: "high",
      sectionType: "projects",
      sectionId: findSectionId(resume, "projects") || findSectionId(resume, "experience"),
    });
  }

  const summary = resume.sections.find((s) => s.type === "summary");
  if (summary && summary.type === "summary" && summary.visible) {
    const len = summary.content?.trim().length || 0;
    if (len === 0) {
      fixes.push({
        id: "missing-summary",
        message: "Add a 2–3 sentence Professional Summary tailored to your target role.",
        severity: "medium",
        sectionType: "summary",
        sectionId: summary.id,
      });
    } else if (len < ATS_CONFIG.minSummaryChars) {
      fixes.push({
        id: "short-summary",
        message: "Expand your Professional Summary (aim for 2–3 concise sentences).",
        severity: "low",
        sectionType: "summary",
        sectionId: summary.id,
      });
    }
  }

  if (bulletAnalysis.totalBullets === 0 && (hasExp || hasProj)) {
    fixes.push({
      id: "missing-bullets",
      message: "Add bullet points to your Experience and Project entries.",
      severity: "high",
      sectionType: hasExp ? "experience" : "projects",
      sectionId: findSectionId(resume, hasExp ? "experience" : "projects"),
    });
  } else if (bulletAnalysis.totalBullets > 0) {
    if (bulletAnalysis.quantifiedCount === 0) {
      fixes.push({
        id: "no-metrics",
        message: "Quantify at least 2–3 bullets with measurable results (e.g., %, latency, users, revenue).",
        severity: "high",
        sectionType: hasExp ? "experience" : "projects",
        sectionId: findSectionId(resume, hasExp ? "experience" : "projects"),
      });
    }
    if (bulletAnalysis.actionVerbCount < Math.ceil(bulletAnalysis.totalBullets * 0.6)) {
      fixes.push({
        id: "weak-action-verbs",
        message: "Start more bullets with strong action verbs (Built, Designed, Optimized, Implemented, Led).",
        severity: "medium",
        sectionType: hasExp ? "experience" : "projects",
        sectionId: findSectionId(resume, hasExp ? "experience" : "projects"),
      });
    }
    if (bulletAnalysis.firstPersonCount > 0) {
      fixes.push({
        id: "first-person-pronouns",
        message: `Remove first-person pronouns ("I", "my", "we") found in ${bulletAnalysis.firstPersonCount} bullet(s).`,
        severity: "medium",
        sectionType: hasExp ? "experience" : "projects",
        sectionId: findSectionId(resume, hasExp ? "experience" : "projects"),
      });
    }
    if (bulletAnalysis.tooLongCount > 0) {
      fixes.push({
        id: "long-bullets",
        message: `Shorten ${bulletAnalysis.tooLongCount} bullet(s) over ${ATS_CONFIG.maxBulletChars} characters for faster recruiter scanning.`,
        severity: "low",
        sectionType: hasExp ? "experience" : "projects",
        sectionId: findSectionId(resume, hasExp ? "experience" : "projects"),
      });
    }
  }

  const skills = resume.sections.find((s) => s.type === "skills");
  if (skills && skills.type === "skills" && skills.visible) {
    const totalSkills = skills.groups?.reduce((sum, g) => sum + (g.skills?.length || 0), 0) || 0;
    if (totalSkills < ATS_CONFIG.targetMinSkills) {
      fixes.push({
        id: "low-skills",
        message: `Add more relevant skills (${totalSkills}/${ATS_CONFIG.targetMinSkills} recommended across categories).`,
        severity: totalSkills === 0 ? "high" : "medium",
        sectionType: "skills",
        sectionId: skills.id,
      });
    }
  }

  if (hasJobDescription && keywordAnalysis.missing.length > 0) {
    const topMissing = keywordAnalysis.missing.slice(0, 5).join(", ");
    fixes.push({
      id: "missing-jd-keywords",
      message: `Address missing job description keywords where accurate: ${topMissing}${keywordAnalysis.missing.length > 5 ? ` (+${keywordAnalysis.missing.length - 5} more)` : ""}.`,
      severity: keywordAnalysis.matchPercentage < 50 ? "high" : "medium",
      sectionType: "skills",
      sectionId: skills?.id,
    });
  }

  fixes.push(...formattingIssues);

  const severityOrder = { high: 0, medium: 1, low: 2 };
  const deduped = new Map<string, ATSFixItem>();
  for (const fix of fixes) {
    if (!deduped.has(fix.id)) deduped.set(fix.id, fix);
  }

  return Array.from(deduped.values())
    .sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity])
    .slice(0, 8);
}

export function calculateATSScore(resume: Resume): ATSScoreResult {
  // 1. Section completeness
  let completenessTotal = 0;
  let completenessWeightSum = 0;
  const sectionScores: Record<string, number> = {};

  for (const section of resume.sections) {
    const weight = ATS_CONFIG.sectionWeights[section.type] || 0;
    const sectionScore = calculateSectionCompleteness(section);
    sectionScores[section.type] = sectionScore;

    // Fresher-friendly: don't penalize missing experience if projects exist, and skip optional sections if hidden
    if (weight > 0 && (section.visible || section.type === "personal" || section.type === "education" || section.type === "skills")) {
      completenessTotal += sectionScore * weight;
      completenessWeightSum += weight;
    }
  }

  const completenessScore =
    completenessWeightSum > 0 ? Math.round(completenessTotal / completenessWeightSum) : 0;

  // 2. Bullet quality
  const bulletAnalysis = analyzeBullets(resume);

  // 3. Keyword match
  const hasJobDescription = !!resume.jobDescription?.trim();
  let keywordMatchScore = 0;
  let keywordAnalysis: ATSScoreResult["keywordAnalysis"] = {
    matched: [],
    missing: [],
    matchPercentage: 0,
    jobKeywords: [],
    placements: [],
  };

  if (hasJobDescription && resume.jobDescription) {
    const jobKeywords = getTopKeywords(resume.jobDescription, 30);
    const resumeText = generateResumeText(resume.sections);
    const matchedResult = matchKeywords(resumeText, jobKeywords);
    const placements = suggestKeywordPlacements(matchedResult.missing, resume.sections);
    keywordAnalysis = {
      ...matchedResult,
      placements,
    };
    keywordMatchScore = matchedResult.matchPercentage;
  }

  // 4. Formatting & ATS safety
  const { score: formattingScore, issues: formattingIssues } = calculateFormattingScore(
    resume,
    bulletAnalysis
  );

  // 5. Weighted total (redistribute keyword weight when no JD is pasted)
  const weights = hasJobDescription ? ATS_CONFIG.weightsWithJD : ATS_CONFIG.weightsWithoutJD;
  const totalScore = Math.round(
    (completenessScore * weights.completeness +
      bulletAnalysis.score * weights.bulletQuality +
      keywordMatchScore * weights.keywordMatch +
      formattingScore * weights.formatting) /
      100
  );

  const breakdown: ATSScoreBreakdown = {
    completeness: completenessScore,
    bulletQuality: bulletAnalysis.score,
    keywordMatch: keywordMatchScore,
    formatting: formattingScore,
    sections: sectionScores,
  };

  const prioritizedFixes = buildPrioritizedFixes(
    resume,
    breakdown,
    bulletAnalysis,
    formattingIssues,
    keywordAnalysis,
    hasJobDescription
  );

  return {
    score: Math.max(0, Math.min(100, totalScore)),
    hasJobDescription,
    weightNote: hasJobDescription
      ? "Keyword match (35%) is active against your pasted job description."
      : "No job description pasted — keyword weight (35%) is redistributed across completeness, bullet quality, and formatting.",
    breakdown,
    keywordAnalysis,
    suggestions: prioritizedFixes.map((f) => f.message),
    prioritizedFixes,
  };
}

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
