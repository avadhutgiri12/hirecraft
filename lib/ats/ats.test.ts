import test from "node:test";
import assert from "node:assert/strict";
import { extractKeywords, getTopKeywords, matchKeywords, suggestKeywordPlacements } from "./keywords";
import { calculateATSScore, ATS_CONFIG } from "./scoring";
import { DEFAULT_APPEARANCE, type Resume } from "../store/types";

function makeResume(overrides: Partial<Resume> = {}): Resume {
  return {
    id: "test-1",
    name: "Priya Sharma",
    templateId: "classic",
    appearance: { ...DEFAULT_APPEARANCE },
    sections: [
      {
        id: "personal-1",
        type: "personal",
        title: "Personal Information",
        visible: true,
        order: 0,
        fullName: "Priya Sharma",
        headline: "Software Developer",
        email: "priya@example.com",
        phone: "+91 98765 43210",
        location: "Bengaluru, India",
        linkedin: "linkedin.com/in/priya",
        github: "github.com/priya",
        portfolio: "",
        otherLinks: [],
      },
      {
        id: "summary-1",
        type: "summary",
        title: "Professional Summary",
        visible: true,
        order: 1,
        content:
          "Final-year Computer Science student with internship experience building full-stack React, TypeScript, and Node.js applications.",
      },
      {
        id: "education-1",
        type: "education",
        title: "Education",
        visible: true,
        order: 2,
        entries: [
          {
            id: "edu-1",
            institution: "NIT Trichy",
            degree: "B.Tech",
            field: "Computer Science",
            startDate: "2022-08",
            endDate: "2026-05",
            cgpa: "8.9",
            percentage: "",
            useCgpa: true,
            location: "Trichy",
            coursework: "Data Structures, Algorithms, DBMS",
            honors: "",
          },
        ],
      },
      {
        id: "experience-1",
        type: "experience",
        title: "Experience",
        visible: true,
        order: 3,
        entries: [
          {
            id: "exp-1",
            role: "Software Engineering Intern",
            company: "Acme Tech",
            location: "Remote",
            startDate: "2025-05",
            endDate: "2025-07",
            isPresent: false,
            bullets: [
              "Built REST APIs with Node.js and PostgreSQL, reducing p95 latency by 35%",
              "Implemented React dashboard used by 500+ internal analysts daily",
            ],
          },
        ],
      },
      {
        id: "skills-1",
        type: "skills",
        title: "Skills",
        visible: true,
        order: 4,
        groups: [
          {
            id: "g-1",
            name: "Languages",
            skills: ["TypeScript", "JavaScript", "Python", "SQL"],
          },
          {
            id: "g-2",
            name: "Frameworks & Tools",
            skills: ["React", "Next.js", "Node.js", "PostgreSQL", "Docker", "Git"],
          },
        ],
      },
    ],
    jobDescription: "",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

test("extractKeywords preserves multi-word tech keywords like Spring Boot and Node.js", () => {
  const jd =
    "Looking for a backend intern skilled in Spring Boot, Node.js, PostgreSQL, REST API, and Docker.";
  const extracted = extractKeywords(jd);
  assert.ok(extracted.technical.includes("spring boot"));
  assert.ok(extracted.technical.includes("node.js"));
  assert.ok(extracted.technical.includes("postgresql"));
  assert.ok(extracted.technical.includes("docker"));
});

test("matchKeywords avoids partial substring false positives (java vs javascript)", () => {
  const result = matchKeywords("Built web apps with JavaScript and TypeScript", ["java", "javascript"]);
  assert.deepEqual(result.matched, ["javascript"]);
  assert.deepEqual(result.missing, ["java"]);
  assert.equal(result.matchPercentage, 50);
});

test("calculateATSScore redistributes keyword weight when no JD is pasted", () => {
  const resume = makeResume({ jobDescription: "" });
  const result = calculateATSScore(resume);
  assert.equal(result.hasJobDescription, false);
  assert.ok(result.score >= 85, `Expected strong score without JD, got ${result.score}`);
  assert.ok(result.weightNote.includes("redistributed"));
});

test("calculateATSScore penalizes Designer templates and surfaces a high-severity fix", () => {
  const atsResume = makeResume({ templateId: "classic" });
  const designerResume = makeResume({ templateId: "sidebar" });

  const atsScore = calculateATSScore(atsResume);
  const designerScore = calculateATSScore(designerResume);

  assert.ok(designerScore.breakdown.formatting < atsScore.breakdown.formatting);
  assert.ok(
    designerScore.prioritizedFixes.some((f) => f.id === "designer-template")
  );
});

test("calculateATSScore flags first-person pronouns and missing quantified metrics", () => {
  const weakResume = makeResume({
    sections: makeResume().sections.map((s) =>
      s.type === "experience"
        ? {
            ...s,
            entries: [
              {
                ...s.entries[0],
                bullets: ["I worked on backend features for my team"],
              },
            ],
          }
        : s
    ),
  });

  const result = calculateATSScore(weakResume);
  assert.ok(result.prioritizedFixes.some((f) => f.id === "first-person-pronouns"));
  assert.ok(result.prioritizedFixes.some((f) => f.id === "no-metrics"));
});

test("calculateATSScore evaluates keyword match against pasted JD and suggests placements", () => {
  const jd = "Seeking TypeScript, React, Kubernetes, Terraform, and GraphQL experience.";
  const resume = makeResume({ jobDescription: jd });
  const result = calculateATSScore(resume);

  assert.equal(result.hasJobDescription, true);
  assert.ok(result.keywordAnalysis.matched.includes("typescript"));
  assert.ok(result.keywordAnalysis.matched.includes("react"));
  assert.ok(result.keywordAnalysis.missing.includes("kubernetes"));

  const hints = suggestKeywordPlacements(result.keywordAnalysis.missing, resume.sections);
  assert.ok(hints.some((h) => h.keyword === "kubernetes" && h.suggestedSection === "skills"));
  assert.ok(getTopKeywords(jd, 10).length > 0);
  assert.equal(
    ATS_CONFIG.weightsWithJD.completeness +
      ATS_CONFIG.weightsWithJD.bulletQuality +
      ATS_CONFIG.weightsWithJD.keywordMatch +
      ATS_CONFIG.weightsWithJD.formatting,
    100
  );
});
