import { z } from "zod";
import type { AIProviderSettings, Resume } from "@/lib/store/types";
import type { ATSScoreResult } from "@/lib/ats";
import { generateResumeText } from "@/lib/ats/keywords";
import { callAIProviderJSON, type AICallOptions } from "./providers";

const FACT_GUARDRAIL = `STRICT RULES:
1. NEVER invent facts: do not add employers, degrees, tools, skills, certifications, or metrics the user did not provide.
2. If a quantified metric would strengthen a bullet and none was provided, suggest a placeholder like "[X]%" or "[N] users" instead of fabricating a number.
3. Use concise, ATS-friendly, action-verb-led phrasing suited to students and freshers.
4. Return ONLY valid JSON matching the requested schema.`;

const RewriteSchema = z.object({
  improved: z.string().min(1),
  tip: z.string().optional(),
});

const SummarySchema = z.object({
  summary: z.string().min(1),
});

const TailorSchema = z.object({
  summarySuggestion: z.string().optional(),
  bulletSuggestions: z
    .array(
      z.object({
        sectionId: z.string(),
        entryId: z.string(),
        bulletIndex: z.number().int().min(0),
        original: z.string(),
        suggested: z.string(),
        reason: z.string(),
      })
    )
    .default([]),
  missingSkillsToConsider: z.array(z.string()).default([]),
});

const GrammarSchema = z.object({
  issues: z
    .array(
      z.object({
        location: z.string(),
        original: z.string(),
        suggestion: z.string(),
        reason: z.string(),
      })
    )
    .default([]),
});

const DeepAnalysisSchema = z.object({
  strengths: z.array(z.string()).default([]),
  gaps: z.array(z.string()).default([]),
  priorityActions: z.array(z.string()).default([]),
  overallFeedback: z.string(),
});

export type RewriteResult = z.infer<typeof RewriteSchema>;
export type TailorResult = z.infer<typeof TailorSchema>;
export type GrammarCheckResult = z.infer<typeof GrammarSchema>;
export type DeepAnalysisResult = z.infer<typeof DeepAnalysisSchema>;

export async function rewriteBulletWithAI(
  provider: AIProviderSettings,
  bullet: string,
  instruction: string,
  context: { sectionTitle: string; entryTitle?: string; jobDescription?: string },
  options?: AICallOptions
): Promise<RewriteResult> {
  return callAIProviderJSON(
    provider,
    [
      {
        role: "system",
        content: `${FACT_GUARDRAIL}\nOutput JSON schema: {"improved": string, "tip": string (optional)}.`,
      },
      {
        role: "user",
        content: JSON.stringify({
          task: "Rewrite this resume bullet point",
          instruction: instruction.trim() || "Make it concise, action-verb-led, and impactful without inventing facts.",
          section: context.sectionTitle,
          entry: context.entryTitle || "",
          bullet,
          jobDescription: context.jobDescription?.slice(0, 1500) || "",
        }),
      },
    ],
    RewriteSchema,
    options
  );
}

export async function generateSummaryWithAI(
  provider: AIProviderSettings,
  resume: Resume,
  targetRole?: string,
  options?: AICallOptions
): Promise<string> {
  const resumeText = generateResumeText(resume.sections).slice(0, 3500);
  const result = await callAIProviderJSON(
    provider,
    [
      {
        role: "system",
        content: `${FACT_GUARDRAIL}\nWrite a 2–3 sentence ATS-friendly professional summary grounded strictly in the resume data. Output JSON schema: {"summary": string}.`,
      },
      {
        role: "user",
        content: JSON.stringify({
          targetRole: targetRole?.trim() || "",
          jobDescription: resume.jobDescription?.slice(0, 1500) || "",
          resumeContent: resumeText,
        }),
      },
    ],
    SummarySchema,
    options
  );
  return result.summary;
}

export async function tailorResumeToJDWithAI(
  provider: AIProviderSettings,
  resume: Resume,
  jobDescription: string,
  options?: AICallOptions
): Promise<TailorResult> {
  const summarySection = resume.sections.find((s) => s.type === "summary");
  const bulletsPayload = resume.sections
    .filter(
      (s): s is Extract<Resume["sections"][number], { type: "experience" | "projects" }> =>
        (s.type === "experience" || s.type === "projects") && s.visible
    )
    .flatMap((s) =>
      s.entries.map((entry) => ({
        sectionId: s.id,
        entryId: entry.id,
        entryTitle: "role" in entry ? `${entry.role} at ${entry.company}` : entry.name,
        bullets: entry.bullets,
      }))
    );

  return callAIProviderJSON(
    provider,
    [
      {
        role: "system",
        content: `${FACT_GUARDRAIL}
Compare the resume against the job description. Suggest truthful refinements to the summary and up to 4 bullets, and list relevant JD skills the candidate should add ONLY if they actually possess them.
Output JSON schema:
{
  "summarySuggestion": string (optional),
  "bulletSuggestions": [{"sectionId": string, "entryId": string, "bulletIndex": number, "original": string, "suggested": string, "reason": string}],
  "missingSkillsToConsider": string[]
}`,
      },
      {
        role: "user",
        content: JSON.stringify({
          jobDescription: jobDescription.slice(0, 2500),
          currentSummary: summarySection?.type === "summary" ? summarySection.content : "",
          entries: bulletsPayload,
          currentSkills: resume.sections
            .filter((s) => s.type === "skills")
            .flatMap((s) => (s.type === "skills" ? s.groups.flatMap((g) => g.skills) : [])),
        }),
      },
    ],
    TailorSchema,
    { ...options, maxTokens: 1500 }
  );
}

export async function checkGrammarAndToneWithAI(
  provider: AIProviderSettings,
  resume: Resume,
  options?: AICallOptions
): Promise<GrammarCheckResult> {
  const resumeText = generateResumeText(resume.sections).slice(0, 3500);
  return callAIProviderJSON(
    provider,
    [
      {
        role: "system",
        content: `${FACT_GUARDRAIL}
Review grammar, tense consistency (past tense for past roles), passive voice, first-person pronouns, and wordiness.
Output JSON schema: {"issues": [{"location": string, "original": string, "suggestion": string, "reason": string}]}. Return up to 8 highest-impact issues.`,
      },
      {
        role: "user",
        content: resumeText,
      },
    ],
    GrammarSchema,
    { ...options, maxTokens: 1200 }
  );
}

export async function deepATSAnalysisWithAI(
  provider: AIProviderSettings,
  resume: Resume,
  ruleResult: ATSScoreResult,
  options?: AICallOptions
): Promise<DeepAnalysisResult> {
  const resumeText = generateResumeText(resume.sections).slice(0, 3500);
  return callAIProviderJSON(
    provider,
    [
      {
        role: "system",
        content: `${FACT_GUARDRAIL}
Provide qualitative ATS and recruiter review complementing the rule-based score (${ruleResult.score}%). Do NOT recalculate or contradict the numeric score.
Output JSON schema: {"strengths": string[], "gaps": string[], "priorityActions": string[], "overallFeedback": string}.`,
      },
      {
        role: "user",
        content: JSON.stringify({
          ruleBasedScore: ruleResult.score,
          breakdown: ruleResult.breakdown,
          jobDescription: resume.jobDescription?.slice(0, 2000) || "",
          resumeContent: resumeText,
        }),
      },
    ],
    DeepAnalysisSchema,
    { ...options, maxTokens: 1200 }
  );
}
