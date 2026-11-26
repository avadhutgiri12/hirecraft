"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Zap,
  CheckCircle,
  AlertCircle,
  XCircle,
  Target,
  Lightbulb,
  RefreshCw,
  Sparkles,
  ArrowUpRight,
  Loader2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils/cn";
import type { Resume, SectionType } from "@/lib/store/types";
import { useAIStore, selectActiveProvider } from "@/lib/store/aiSettingsStore";
import { calculateATSScore, getScoreColor, getScoreLabel } from "@/lib/ats";
import {
  checkGrammarAndToneWithAI,
  deepATSAnalysisWithAI,
  type DeepAnalysisResult,
  type GrammarCheckResult,
} from "@/lib/ai";

interface ATSPanelProps {
  resume: Resume;
  onRecalculate?: () => void;
  onJumpToSection?: (sectionId?: string, sectionType?: SectionType) => void;
}

const scoreColors = {
  green: "text-green-700 bg-green-50 border-green-300",
  yellow: "text-amber-700 bg-amber-50 border-amber-300",
  red: "text-red-700 bg-red-50 border-red-300",
};

const indicatorColors = {
  green: "bg-green-600",
  yellow: "bg-amber-500",
  red: "bg-red-600",
  blue: "bg-blue-600",
};

function ScoreBadge({ score, label }: { score: number; label: string }) {
  const color = getScoreColor(score);
  return (
    <div className="flex flex-col items-center gap-1 shrink-0">
      <div
        className={cn(
          "w-20 h-20 rounded-full border-4 flex items-center justify-center font-bold text-2xl",
          scoreColors[color]
        )}
      >
        {score}%
      </div>
      <span className="text-xs font-medium text-neutral-600">{label}</span>
    </div>
  );
}

function ScoreBar({
  label,
  score,
  color = "blue",
  muted = false,
}: {
  label: string;
  score: number;
  color?: keyof typeof indicatorColors;
  muted?: boolean;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-neutral-700 font-medium">{label}</span>
        <span className="font-semibold text-neutral-900">{muted ? "N/A" : `${score}%`}</span>
      </div>
      <Progress
        value={muted ? 0 : score}
        indicatorClassName={muted ? "bg-neutral-300" : indicatorColors[color]}
      />
    </div>
  );
}

function KeywordTag({ keyword, matched }: { keyword: string; matched: boolean }) {
  return (
    <Badge
      variant={matched ? "default" : "outline"}
      className={cn(
        "gap-1",
        matched
          ? "bg-green-100 text-green-800 border-green-200"
          : "bg-red-50 text-red-700 border-red-200"
      )}
    >
      {matched ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
      {keyword}
    </Badge>
  );
}

export function ATSPanel({ resume, onRecalculate, onJumpToSection }: ATSPanelProps) {
  const atsResult = useMemo(() => calculateATSScore(resume), [resume]);
  const activeProvider = useAIStore(selectActiveProvider);
  const hasAIKey = !!activeProvider?.apiKey?.trim();

  const [showNoKeyPrompt, setShowNoKeyPrompt] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [deepLoading, setDeepLoading] = useState(false);
  const [deepResult, setDeepResult] = useState<DeepAnalysisResult | null>(null);
  const [grammarLoading, setGrammarLoading] = useState(false);
  const [grammarResult, setGrammarResult] = useState<GrammarCheckResult | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const {
    score,
    hasJobDescription,
    weightNote,
    breakdown,
    keywordAnalysis,
    prioritizedFixes,
  } = atsResult;

  const overallColor = getScoreColor(score);
  const overallLabel = getScoreLabel(score);

  const handleDeepAnalysis = async () => {
    if (!hasAIKey || !activeProvider) {
      setShowNoKeyPrompt(true);
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setAiError(null);
    setDeepLoading(true);
    try {
      const result = await deepATSAnalysisWithAI(activeProvider, resume, atsResult, {
        signal: controller.signal,
      });
      setDeepResult(result);
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "Deep analysis failed.");
    } finally {
      setDeepLoading(false);
    }
  };

  const handleGrammarCheck = async () => {
    if (!hasAIKey || !activeProvider) {
      setShowNoKeyPrompt(true);
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setAiError(null);
    setGrammarLoading(true);
    try {
      const result = await checkGrammarAndToneWithAI(activeProvider, resume, {
        signal: controller.signal,
      });
      setGrammarResult(result);
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "Grammar check failed.");
    } finally {
      setGrammarLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Overall Score Card */}
      <Card className={cn("border-2", scoreColors[overallColor])}>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-neutral-900">
              <Zap className="h-5 w-5 text-blue-600" />
              ATS Compatibility Score
            </CardTitle>
            <Button variant="outline" size="sm" onClick={onRecalculate} className="gap-1.5 bg-white">
              <RefreshCw className="h-4 w-4" />
              Recalculate
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <ScoreBadge score={score} label={overallLabel} />
            <div className="flex-1 w-full grid grid-cols-2 gap-3 bg-white p-3.5 rounded-lg border border-neutral-200">
              <ScoreBar
                label="Completeness"
                score={breakdown.completeness}
                color={getScoreColor(breakdown.completeness)}
              />
              <ScoreBar
                label="Bullet Quality"
                score={breakdown.bulletQuality}
                color={getScoreColor(breakdown.bulletQuality)}
              />
              <ScoreBar
                label="Formatting"
                score={breakdown.formatting}
                color={getScoreColor(breakdown.formatting)}
              />
              <ScoreBar
                label="JD Keywords"
                score={breakdown.keywordMatch}
                color={getScoreColor(breakdown.keywordMatch)}
                muted={!hasJobDescription}
              />
            </div>
          </div>
          <p className="text-xs text-neutral-700">{weightNote}</p>
        </CardContent>
      </Card>

      {/* Hybrid AI Analysis & Grammar Check */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-5 w-5 text-blue-600" />
              AI Review (Optional)
            </CardTitle>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleGrammarCheck}
                disabled={grammarLoading}
                className="gap-1.5"
              >
                {grammarLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                Grammar &amp; Tone Check
              </Button>
              <Button
                size="sm"
                onClick={handleDeepAnalysis}
                disabled={deepLoading}
                className="gap-1.5"
              >
                {deepLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                Deep AI Analysis
              </Button>
              {(deepLoading || grammarLoading) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => abortRef.current?.abort()}
                  aria-label="Cancel AI request"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {showNoKeyPrompt && !hasAIKey && (
            <Alert className="border-blue-200 bg-blue-50 text-blue-900">
              <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
                <span>Add your API key in Settings to use AI.</span>
                <Link href="/settings">
                  <Button size="sm" variant="outline" className="bg-white">
                    Go to Settings
                  </Button>
                </Link>
              </AlertDescription>
            </Alert>
          )}

          {aiError && (
            <Alert className="border-red-200 bg-red-50 text-red-800">
              <AlertDescription>{aiError}</AlertDescription>
            </Alert>
          )}

          {!deepResult && !grammarResult && !showNoKeyPrompt && !aiError && (
            <p className="text-xs text-neutral-500">
              Rule-based scoring always works without AI. Run Deep AI Analysis for qualitative recruiter feedback (it will not alter your rule-based percentage).
            </p>
          )}

          {deepResult && (
            <div className="space-y-3 bg-neutral-50 p-4 rounded-lg border border-neutral-200 text-sm">
              <p className="text-neutral-800">{deepResult.overallFeedback}</p>
              {deepResult.strengths.length > 0 && (
                <div>
                  <h4 className="font-semibold text-green-800 mb-1">Strengths</h4>
                  <ul className="list-disc ml-5 space-y-1 text-neutral-700">
                    {deepResult.strengths.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              )}
              {deepResult.gaps.length > 0 && (
                <div>
                  <h4 className="font-semibold text-amber-800 mb-1">Gaps to Address</h4>
                  <ul className="list-disc ml-5 space-y-1 text-neutral-700">
                    {deepResult.gaps.map((g, i) => <li key={i}>{g}</li>)}
                  </ul>
                </div>
              )}
              {deepResult.priorityActions.length > 0 && (
                <div>
                  <h4 className="font-semibold text-blue-800 mb-1">Top Next Actions</h4>
                  <ul className="list-disc ml-5 space-y-1 text-neutral-700">
                    {deepResult.priorityActions.map((a, i) => <li key={i}>{a}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}

          {grammarResult && (
            <div className="space-y-2 bg-neutral-50 p-4 rounded-lg border border-neutral-200 text-sm">
              <h4 className="font-semibold text-neutral-900">Grammar &amp; Tone Findings</h4>
              {grammarResult.issues.length === 0 ? (
                <p className="text-green-700">No major grammar or tone issues found.</p>
              ) : (
                <div className="space-y-2">
                  {grammarResult.issues.map((issue, idx) => (
                    <div key={idx} className="bg-white p-3 rounded border border-neutral-200 space-y-1">
                      <div className="text-xs font-semibold text-blue-700">{issue.location}</div>
                      <div className="text-xs text-red-700 line-through">{issue.original}</div>
                      <div className="text-xs text-green-800 font-medium">{issue.suggestion}</div>
                      <div className="text-xs text-neutral-500">{issue.reason}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Prioritized Fix These First */}
      {prioritizedFixes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-600" />
              Fix These First
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {prioritizedFixes.map((fix, index) => (
              <div
                key={fix.id}
                className="flex items-center gap-3 p-3 bg-neutral-50 rounded-lg border border-neutral-200"
              >
                <div
                  className={cn(
                    "flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold",
                    fix.severity === "high"
                      ? "bg-red-100 text-red-700"
                      : fix.severity === "medium"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-blue-100 text-blue-700"
                  )}
                >
                  {index + 1}
                </div>
                <div className="flex-1 text-sm text-neutral-800">{fix.message}</div>
                {onJumpToSection && (fix.sectionId || fix.sectionType) && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="shrink-0 gap-1"
                    onClick={() => onJumpToSection(fix.sectionId, fix.sectionType)}
                  >
                    Fix
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Keyword Match Analysis */}
      {hasJobDescription && keywordAnalysis.jobKeywords.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-600" />
              Local Keyword Match (No AI Required)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <ScoreBadge score={keywordAnalysis.matchPercentage} label="Match" />
              <p className="text-sm text-neutral-600">
                Found <span className="font-semibold text-green-700">{keywordAnalysis.matched.length}</span> of{" "}
                <span className="font-semibold">{keywordAnalysis.jobKeywords.length}</span> extracted job description keywords.
              </p>
            </div>

            <Separator />

            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-medium text-neutral-700 mb-2 flex items-center gap-1">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Matched Keywords ({keywordAnalysis.matched.length})
                </h4>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                  {keywordAnalysis.matched.length > 0 ? (
                    keywordAnalysis.matched.map((kw) => (
                      <KeywordTag key={kw} keyword={kw} matched={true} />
                    ))
                  ) : (
                    <span className="text-sm text-neutral-500">No keywords matched yet</span>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-neutral-700 mb-2 flex items-center gap-1">
                  <XCircle className="h-4 w-4 text-red-600" />
                  Missing Keywords ({keywordAnalysis.missing.length})
                </h4>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                  {keywordAnalysis.missing.length > 0 ? (
                    keywordAnalysis.missing.slice(0, 20).map((kw) => (
                      <KeywordTag key={kw} keyword={kw} matched={false} />
                    ))
                  ) : (
                    <span className="text-sm text-green-600">All extracted keywords covered!</span>
                  )}
                </div>
              </div>

              {keywordAnalysis.placements.length > 0 && (
                <div className="pt-2">
                  <h4 className="text-sm font-medium text-neutral-700 mb-2">
                    Where Missing Keywords Could Fit
                  </h4>
                  <ul className="space-y-1.5 text-xs text-neutral-600 list-disc ml-4">
                    {keywordAnalysis.placements.slice(0, 6).map((p) => (
                      <li key={p.keyword}>{p.hint}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Section Completeness Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            Section Completeness
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(breakdown.sections).map(([sectionType, sectionScore]) => (
              <div key={sectionType} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="capitalize font-medium text-neutral-700">
                    {sectionType.replace("_", " ")}
                  </span>
                  <span className="flex items-center gap-1 font-semibold">
                    {sectionScore}%
                    {sectionScore >= 80 ? (
                      <CheckCircle className="h-3.5 w-3.5 text-green-600" />
                    ) : sectionScore >= 50 ? (
                      <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-red-500" />
                    )}
                  </span>
                </div>
                <Progress
                  value={sectionScore}
                  indicatorClassName={indicatorColors[getScoreColor(sectionScore)]}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Tips */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="pt-6">
          <Accordion className="w-full">
            <AccordionItem value="tips">
              <AccordionTrigger className="bg-white border-blue-200 px-3 rounded">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-blue-600" />
                  <span className="font-medium text-blue-900">Quick ATS Tips</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-2 text-sm text-blue-900 pt-3">
                {[
                  "Use standard section headings (Experience, Education, Skills, Projects)",
                  "Include keywords from the job description naturally where truthful",
                  "Quantify achievements with numbers, percentages, or scale",
                  "Keep bullet points concise (under 200 characters)",
                  "Use ATS-friendly templates (Classic, Minimal, Modern) for portals",
                  'Include both full terms and acronyms (e.g., "Machine Learning (ML)")',
                  "Export as selectable-text PDF (HireCraft never uses image PDFs)",
                ].map((tip) => (
                  <div key={tip} className="flex gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </div>
                ))}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
