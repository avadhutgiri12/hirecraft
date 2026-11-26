"use client";

import { useMemo } from "react";
import { Zap, CheckCircle, AlertCircle, XCircle, Target, Lightbulb, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils/cn";
import type { Resume } from "@/lib/store/types";
import { calculateATSScore, type ATSScoreResult, getScoreColor, getScoreLabel } from "@/lib/ats";

interface ATSPanelProps {
  resume: Resume;
  onRecalculate?: () => void;
}

const scoreColors = {
  green: "text-green-600 bg-green-100 border-green-200",
  yellow: "text-amber-600 bg-amber-100 border-amber-200",
  red: "text-red-600 bg-red-100 border-red-200",
};

const progressColors = {
  green: "bg-green-500",
  yellow: "bg-amber-500",
  red: "bg-red-500",
};

function ScoreBadge({ score, label }: { score: number; label: string }) {
  const color = getScoreColor(score);
  return (
    <div className="flex flex-col items-center gap-1">
      <div className={cn("w-16 h-16 rounded-full border-4 flex items-center justify-center font-bold text-2xl", scoreColors[color])}>
        {score}%
      </div>
      <span className="text-xs font-medium text-neutral-600">{label}</span>
    </div>
  );
}

function ScoreBar({ label, score, color = "blue" }: { label: string; score: number; color?: keyof typeof progressColors }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="capitalize">{label}</span>
        <span className="font-medium">{score}%</span>
      </div>
      <Progress value={score} className={cn("h-2", progressColors[color])} />
    </div>
  );
}

function KeywordTag({ keyword, matched }: { keyword: string; matched: boolean }) {
  return (
    <Badge
      variant={matched ? "default" : "outline"}
      className={cn("gap-1", matched ? "bg-green-100 text-green-800 border-green-200" : "bg-red-50 text-red-700 border-red-200")}
    >
      {matched ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
      {keyword}
    </Badge>
  );
}

function SuggestionItem({ suggestion, index }: { suggestion: string; index: number }) {
  return (
    <div className="flex gap-3 p-3 bg-neutral-50 rounded-lg">
      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">
        {index + 1}
      </div>
      <div className="flex-1 text-sm text-neutral-700">{suggestion}</div>
      <Lightbulb className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
    </div>
  );
}

export function ATSPanel({ resume, onRecalculate }: ATSPanelProps) {
  const atsResult = useMemo(() => calculateATSScore(resume), [resume]);

  if (!atsResult) {
    return (
      <Card className="border-neutral-200">
        <CardContent className="py-12 text-center text-neutral-500">
          <Zap className="h-12 w-12 mx-auto text-neutral-300 mb-4" />
          <p>Unable to calculate ATS score</p>
        </CardContent>
      </Card>
    );
  }

  const { score, breakdown, keywordAnalysis, suggestions } = atsResult;
  const overallColor = getScoreColor(score);
  const overallLabel = getScoreLabel(score);

  return (
    <TooltipProvider>
      <div className="space-y-6">
        {/* Overall Score Card */}
        <Card className={cn("border-2", scoreColors[overallColor].replace("text-", "border-"))}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-blue-600" />
                ATS Compatibility Score
              </CardTitle>
              <Button variant="outline" size="sm" onClick={onRecalculate} className="gap-1.5">
                <RefreshCw className="h-4 w-4" />
                Recalculate
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 py-4">
              <ScoreBadge score={score} label={overallLabel} />

              <div className="flex-1 space-y-4 sm:max-w-md">
                <div className="grid grid-cols-3 gap-3">
                  <ScoreBar label="Completeness" score={breakdown.completeness} color={getScoreColor(breakdown.completeness) as keyof typeof progressColors} />
                  <ScoreBar label="Keywords" score={breakdown.keywordMatch} color={getScoreColor(breakdown.keywordMatch) as keyof typeof progressColors} />
                  <ScoreBar label="Formatting" score={breakdown.formatting} color={getScoreColor(breakdown.formatting) as keyof typeof progressColors} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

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
                  <div className="flex justify-between text-sm">
                    <span className="capitalize">{sectionType.replace("_", " ")}</span>
                    <Badge variant={sectionScore >= 80 ? "default" : sectionScore >= 50 ? "secondary" : "outline"} className="gap-1">
                      {sectionScore}%
                      {sectionScore >= 80 && <CheckCircle className="h-3 w-3" />}
                      {sectionScore < 80 && sectionScore >= 50 && <AlertCircle className="h-3 w-3" />}
                      {sectionScore < 50 && <XCircle className="h-3 w-3" />}
                    </Badge>
                  </div>
                  <Progress value={sectionScore} className="h-1.5" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Keyword Analysis */}
        {resume.jobDescription && keywordAnalysis.jobKeywords.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-600" />
                Keyword Match Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <ScoreBadge score={keywordAnalysis.matchPercentage} label="Match" />
                <div className="flex-1">
                  <p className="text-sm text-neutral-600">
                    Found <span className="font-medium text-green-700">{keywordAnalysis.matched.length}</span> of{" "}
                    <span className="font-medium">{keywordAnalysis.jobKeywords.length}</span> keywords from job description
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <div>
                  <h4 className="text-sm font-medium text-neutral-700 mb-2 flex items-center gap-1">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    Matched Keywords ({keywordAnalysis.matched.length})
                  </h4>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                    {keywordAnalysis.matched.length > 0 ? (
                      keywordAnalysis.matched.map((kw) => (
                        <KeywordTag key={kw} keyword={kw} matched={true} />
                      ))
                    ) : (
                      <span className="text-sm text-neutral-500">No keywords matched</span>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-neutral-700 mb-2 flex items-center gap-1">
                    <XCircle className="h-4 w-4 text-red-600" />
                    Missing Keywords ({keywordAnalysis.missing.length})
                  </h4>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                    {keywordAnalysis.missing.length > 0 ? (
                      keywordAnalysis.missing.slice(0, 20).map((kw) => (
                        <KeywordTag key={kw} keyword={kw} matched={false} />
                      ))
                    ) : (
                      <span className="text-sm text-green-600">All keywords covered!</span>
                    )}
                  </div>
                  {keywordAnalysis.missing.length > 20 && (
                    <p className="text-xs text-neutral-500 mt-1">
                      And {keywordAnalysis.missing.length - 20} more...
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-600" />
                Improvement Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {suggestions.map((suggestion, index) => (
                  <SuggestionItem key={suggestion} suggestion={suggestion} index={index} />
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Tips */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="tips">
                <AccordionTrigger className="bg-white border-blue-200">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-blue-600" />
                    <span className="font-medium text-blue-900">Quick ATS Tips</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-2 text-sm text-blue-800">
                  <div className="flex gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Use standard section headings (Experience, Education, Skills)</span>
                  </div>
                  <div className="flex gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Include keywords from the job description naturally</span>
                  </div>
                  <div className="flex gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Quantify achievements with numbers and metrics</span>
                  </div>
                  <div className="flex gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Keep bullet points concise (under 200 characters)</span>
                  </div>
                  <div className="flex gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Use ATS-friendly templates (Classic, Minimal, Modern)</span>
                  </div>
                  <div className="flex gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Avoid graphics, tables, and complex formatting</span>
                  </div>
                  <div className="flex gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Include both full terms and acronyms (e.g., "Machine Learning (ML)")</span>
                  </div>
                  <div className="flex gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Save as PDF with selectable text (not image-based)</span>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Card>
        </Card>
      </div>
    </TooltipProvider>
  );
}