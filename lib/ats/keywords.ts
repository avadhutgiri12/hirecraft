/**
 * ATS Keyword Extraction & Text Analysis
 * Extracts relevant keywords from job descriptions locally without AI.
 */

import type { Section } from "../store/types";

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from",
  "has", "he", "in", "is", "it", "its", "of", "on", "that", "the",
  "to", "was", "were", "will", "with", "or", "but", "not", "this",
  "these", "those", "we", "you", "your", "our", "their", "his", "her",
  "she", "him", "them", "us", "me", "my", "i", "am", "do", "does",
  "did", "have", "had", "having", "been", "being", "can", "could",
  "should", "would", "may", "might", "must", "shall", "about", "above",
  "after", "again", "against", "all", "also", "any", "because", "before",
  "below", "between", "both", "each", "few", "more", "most", "other",
  "some", "such", "than", "too", "very", "just", "now", "then", "here",
  "there", "when", "where", "why", "how", "what", "which", "who", "whom",
  "whose", "if", "else", "so", "only", "own", "same", "etc", "eg", "ie",
  "vs", "including", "using", "work", "working", "experience", "role",
  "team", "ability", "skills", "knowledge", "strong", "good", "well",
  "required", "preferred", "plus", "years", "year", "looking", "join",
]);

export const TECH_KEYWORDS = new Set([
  // Programming languages
  "javascript", "typescript", "python", "java", "c++", "c#", "go", "golang", "rust",
  "ruby", "php", "swift", "kotlin", "scala", "r", "matlab", "sql", "html", "html5",
  "css", "css3", "bash", "powershell", "dart", "elixir",
  // Frameworks & Libraries
  "react", "reactjs", "vue", "vuejs", "angular", "svelte", "next.js", "nextjs", "nuxt",
  "remix", "express", "expressjs", "fastapi", "django", "flask", "spring", "spring boot",
  "asp.net", "laravel", "rails", "node.js", "nodejs", "deno", "bun", "nestjs",
  "tailwind", "tailwind css", "redux", "zustand", "prisma", "drizzle",
  "tensorflow", "pytorch", "keras", "scikit-learn", "pandas", "numpy",
  "hugging face", "langchain", "llamaindex", "react native", "flutter",
  // Databases
  "postgresql", "postgres", "mysql", "mongodb", "redis", "sqlite", "oracle",
  "sql server", "cassandra", "dynamodb", "firebase", "supabase", "elasticsearch",
  // Cloud & DevOps
  "aws", "azure", "gcp", "google cloud", "docker", "kubernetes", "k8s",
  "terraform", "ansible", "jenkins", "gitlab ci", "github actions", "vercel",
  "railway", "netlify", "prometheus", "grafana", "nginx", "linux",
  // Tools & Platforms
  "git", "github", "gitlab", "jira", "figma", "postman", "swagger", "openapi",
  "graphql", "rest", "rest api", "restful", "grpc", "kafka", "rabbitmq", "websockets",
  // Concepts
  "microservices", "serverless", "ci/cd", "devops", "sre", "observability",
  "caching", "security", "authentication", "authorization", "oauth", "jwt",
  "data structures", "algorithms", "dsa", "design patterns", "solid",
  "oop", "object-oriented", "distributed systems", "system design", "unit testing",
  "testing", "jest", "vitest", "cypress", "playwright", "machine learning",
  "deep learning", "nlp", "computer vision", "generative ai", "llm", "rag",
  "prompt engineering", "seo", "accessibility", "responsive design",
]);

export const SOFT_KEYWORDS = new Set([
  "leadership", "management", "mentoring", "coaching", "communication",
  "collaboration", "teamwork", "problem solving", "critical thinking",
  "analytical", "adaptable", "time management", "prioritization",
  "agile", "scrum", "kanban", "project management", "product management",
  "stakeholder management", "documentation", "technical writing", "presentation",
  "data-driven", "customer-focused", "user experience", "ux", "ui",
  "ownership", "cross-functional", "debugging", "code review",
]);

export const ACTION_VERBS = new Set([
  "accelerated", "achieved", "architected", "automated", "built", "championed",
  "collaborated", "configured", "consolidated", "constructed", "coordinated",
  "created", "debugged", "decreased", "delivered", "deployed", "designed",
  "developed", "devised", "diagnosed", "directed", "documented", "drove",
  "eliminated", "enabled", "engineered", "enhanced", "established", "evaluated",
  "executed", "expanded", "expedited", "facilitated", "formulated", "founded",
  "generated", "grew", "guided", "headed", "identified", "implemented",
  "improved", "increased", "initiated", "innovated", "integrated", "introduced",
  "investigated", "launched", "led", "leveraged", "maintained", "managed",
  "mentored", "migrated", "modeled", "modernized", "monitored", "navigated",
  "negotiated", "operated", "optimized", "orchestrated", "organized", "overhauled",
  "partnered", "performed", "pioneered", "planned", "prepared", "presented",
  "prioritized", "produced", "programmed", "proposed", "prototyped", "published",
  "re-architected", "rebuilt", "redesigned", "reduced", "refactored", "refined",
  "remediated", "replaced", "researched", "resolved", "restructured", "revamped",
  "reviewed", "scaled", "scheduled", "secured", "shipped", "simplified",
  "solved", "spearheaded", "standardized", "streamlined", "strengthened",
  "structured", "supervised", "supported", "surpassed", "sustained", "tested",
  "trained", "transformed", "translated", "troubleshot", "unified", "upgraded",
  "validated", "visualized", "won", "wrote",
]);

export interface ExtractedKeywords {
  technical: string[];
  soft: string[];
  all: string[];
  frequency: Map<string, number>;
}

export interface KeywordPlacementHint {
  keyword: string;
  category: "technical" | "soft" | "domain";
  suggestedSection: "skills" | "projects" | "experience" | "summary";
  hint: string;
}

function normalizeToken(token: string): string {
  return token
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s/-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isKnownKeyword(normalized: string): boolean {
  return TECH_KEYWORDS.has(normalized) || SOFT_KEYWORDS.has(normalized);
}

function isLikelyUnigram(normalized: string): boolean {
  if (normalized.length < 2) return false;
  if (STOP_WORDS.has(normalized)) return false;
  if (/^\d+$/.test(normalized)) return false;
  if (isKnownKeyword(normalized)) return true;
  return /^[a-z][a-z0-9+#.-]*[a-z0-9+#]$/.test(normalized) && normalized.length >= 3;
}

export function extractKeywords(jobDescription: string): ExtractedKeywords {
  if (!jobDescription || jobDescription.trim().length === 0) {
    return {
      technical: [],
      soft: [],
      all: [],
      frequency: new Map(),
    };
  }

  const frequency = new Map<string, number>();

  // Tokenize preserving tech punctuation (c++, c#, next.js, ci/cd)
  const rawTokens = jobDescription
    .toLowerCase()
    .split(/[\s,;:()[\]{}|\\]+/)
    .map((t) => normalizeToken(t).replace(/^[.-]+|[.-]+$/g, ""))
    .filter((t) => t.length > 0);

  // Extract unigrams
  for (const token of rawTokens) {
    if (isLikelyUnigram(token)) {
      frequency.set(token, (frequency.get(token) || 0) + 1);
    }
  }

  // Extract known multi-word phrases (bigrams and trigrams)
  for (let n = 2; n <= 3; n++) {
    for (let i = 0; i <= rawTokens.length - n; i++) {
      const phrase = rawTokens.slice(i, i + n).join(" ");
      if (isKnownKeyword(phrase)) {
        // Boost multi-word exact phrase matches
        frequency.set(phrase, (frequency.get(phrase) || 0) + 2);
      }
    }
  }

  // Sort by known-keyword priority, then frequency
  const sortedKeywords = Array.from(frequency.entries())
    .sort((a, b) => {
      const aKnown = isKnownKeyword(a[0]) ? 1 : 0;
      const bKnown = isKnownKeyword(b[0]) ? 1 : 0;
      if (aKnown !== bKnown) return bKnown - aKnown;
      return b[1] - a[1];
    })
    .map(([keyword]) => keyword);

  const technical = sortedKeywords.filter((k) => TECH_KEYWORDS.has(k));
  const soft = sortedKeywords.filter((k) => SOFT_KEYWORDS.has(k));

  return {
    technical,
    soft,
    all: sortedKeywords,
    frequency,
  };
}

export function getTopKeywords(jobDescription: string, limit: number = 30): string[] {
  const { all } = extractKeywords(jobDescription);
  return all.slice(0, limit);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function textContainsKeyword(textLower: string, keyword: string): boolean {
  const kw = keyword.toLowerCase().trim();
  if (!kw) return false;
  // For alphanumeric keywords, require word-like boundaries so "java" doesn't match "javascript"
  if (/^[a-z0-9\s.-]+$/.test(kw)) {
    const pattern = new RegExp(`(^|[^a-z0-9+#.])${escapeRegex(kw)}([^a-z0-9+#.]|$)`, "i");
    return pattern.test(textLower);
  }
  return textLower.includes(kw);
}

export function matchKeywords(
  resumeText: string,
  jobKeywords: string[]
): {
  matched: string[];
  missing: string[];
  matchPercentage: number;
  jobKeywords: string[];
} {
  const resumeLower = resumeText.toLowerCase();
  const matched = jobKeywords.filter((kw) => textContainsKeyword(resumeLower, kw));
  const missing = jobKeywords.filter((kw) => !textContainsKeyword(resumeLower, kw));
  const matchPercentage =
    jobKeywords.length > 0 ? Math.round((matched.length / jobKeywords.length) * 100) : 0;

  return { matched, missing, matchPercentage, jobKeywords };
}

export function suggestKeywordPlacements(
  missingKeywords: string[],
  sections: Section[]
): KeywordPlacementHint[] {
  const hasExperience = sections.some(
    (s) => s.type === "experience" && s.visible && s.entries.length > 0
  );
  const hasProjects = sections.some(
    (s) => s.type === "projects" && s.visible && s.entries.length > 0
  );

  return missingKeywords.slice(0, 12).map((keyword) => {
    const norm = normalizeToken(keyword);
    if (TECH_KEYWORDS.has(norm)) {
      const target = hasProjects ? "projects" : "skills";
      return {
        keyword,
        category: "technical",
        suggestedSection: "skills",
        hint: `Add "${keyword}" to Skills${target === "projects" ? " or demonstrate it in a Project bullet" : ""}`,
      };
    }
    if (SOFT_KEYWORDS.has(norm)) {
      const target = hasExperience ? "experience" : "summary";
      return {
        keyword,
        category: "soft",
        suggestedSection: target,
        hint:
          target === "experience"
            ? `Show "${keyword}" in an Experience bullet or Summary`
            : `Highlight "${keyword}" in your Professional Summary`,
      };
    }
    return {
      keyword,
      category: "domain",
      suggestedSection: hasExperience ? "experience" : "projects",
      hint: `Weave "${keyword}" into a relevant Experience/Project bullet or Summary if accurate`,
    };
  });
}

// Generate resume text for keyword matching
export function generateResumeText(sections: Section[]): string {
  const texts: string[] = [];

  for (const section of sections) {
    if (!section.visible) continue;

    switch (section.type) {
      case "personal":
        texts.push(
          section.fullName,
          section.headline,
          section.email,
          section.phone,
          section.location
        );
        if (section.linkedin) texts.push(section.linkedin);
        if (section.github) texts.push(section.github);
        if (section.portfolio) texts.push(section.portfolio);
        for (const link of section.otherLinks || []) {
          texts.push(link.label, link.url);
        }
        break;
      case "summary":
        texts.push(section.content);
        break;
      case "education":
        for (const entry of section.entries || []) {
          texts.push(
            entry.institution,
            entry.degree,
            entry.field,
            entry.location,
            entry.coursework,
            entry.honors
          );
          if (entry.cgpa) texts.push(entry.cgpa);
          if (entry.percentage) texts.push(entry.percentage);
        }
        break;
      case "experience":
        for (const entry of section.entries || []) {
          texts.push(entry.role, entry.company, entry.location);
          for (const bullet of entry.bullets || []) {
            texts.push(bullet);
          }
        }
        break;
      case "projects":
        for (const entry of section.entries || []) {
          texts.push(entry.name);
          for (const tech of entry.techStack || []) {
            texts.push(tech);
          }
          if (entry.link) texts.push(entry.link);
          for (const bullet of entry.bullets || []) {
            texts.push(bullet);
          }
        }
        break;
      case "skills":
        for (const group of section.groups || []) {
          texts.push(group.name);
          for (const skill of group.skills || []) {
            texts.push(skill);
          }
        }
        break;
      case "certifications":
        for (const entry of section.entries || []) {
          texts.push(entry.name, entry.issuer);
          if (entry.link) texts.push(entry.link);
        }
        break;
      case "achievements":
        for (const entry of section.entries || []) {
          texts.push(entry.title, entry.description);
        }
        break;
      case "languages":
        for (const entry of section.entries || []) {
          texts.push(entry.language, entry.proficiency);
        }
        break;
      case "extracurriculars":
        for (const entry of section.entries || []) {
          texts.push(entry.role, entry.organization, entry.description);
        }
        break;
      case "custom":
        for (const entry of section.entries || []) {
          texts.push(entry.title, entry.description, entry.content || "");
        }
        break;
    }
  }

  return texts.filter(Boolean).join(" ");
}
