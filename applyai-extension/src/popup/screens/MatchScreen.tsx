import React from "react";
import { ScoreRing } from "@/components/ScoreRing";
import { SkillPill } from "@/components/SkillPill";
import { NavTabs } from "@/components/NavTabs";
import type { Screen, JobAnalysis, JobData } from "@/types";

interface Props {
  job: JobData | null;
  analysis: JobAnalysis | null;
  analysisState: "idle" | "loading" | "done" | "error";
  error: string | null;
  onNavigate: (screen: Screen) => void;
  onReanalyze: () => void;
}

const MATCH_TABS = [
  { id: "match" as Screen, label: "Analysis" },
  { id: "autofill" as Screen, label: "Autofill" },
  { id: "cover" as Screen, label: "Cover letter" },
];

const LEVEL_LABELS: Record<string, string> = {
  excellent: "Excellent match",
  good: "Good match",
  fair: "Fair match",
  poor: "Poor match",
};

const LEVEL_COLORS: Record<string, string> = {
  excellent: "bg-green-50 text-green-800 border-green-200",
  good: "bg-green-50 text-green-700 border-green-200",
  fair: "bg-amber-50 text-amber-800 border-amber-200",
  poor: "bg-red-50 text-red-800 border-red-200",
};

export function MatchScreen({ job, analysis, analysisState, error, onNavigate, onReanalyze }: Props) {
  return (
    <div>
      <NavTabs tabs={MATCH_TABS} active="match" onChange={onNavigate} />

      <div className="p-3.5 space-y-3">
        {analysisState === "loading" && (
          <div className="flex flex-col items-center justify-center py-10 gap-3">
            <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-gray-500">Analysing job match…</p>
          </div>
        )}

        {analysisState === "error" && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
            <p className="font-medium mb-1">Analysis failed</p>
            <p>{error}</p>
            <button
              onClick={onReanalyze}
              className="mt-2 text-red-600 underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        )}

        {analysisState === "idle" && !job && (
          <div className="flex flex-col items-center justify-center py-10 text-center gap-2">
            <svg className="w-10 h-10 text-gray-200" fill="none" viewBox="0 0 40 40" stroke="currentColor" strokeWidth="1">
              <rect x="6" y="10" width="28" height="22" rx="3" />
              <path d="M14 10V8a2 2 0 014 0v2M22 10V8a2 2 0 014 0v2" strokeLinecap="round" />
              <path d="M12 20h16M12 25h10" strokeLinecap="round" />
            </svg>
            <p className="text-sm text-gray-500">Navigate to a job listing to see your match analysis.</p>
          </div>
        )}

        {analysisState === "done" && analysis && job && (
          <>
            {/* Score card */}
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
              <ScoreRing score={analysis.matchScore} />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-gray-900 truncate">{job.title}</p>
                <p className="text-xs text-gray-500 mb-1.5 truncate">
                  {job.company}{job.location ? ` · ${job.location}` : ""}
                </p>
                <div className="flex gap-1.5 flex-wrap">
                  <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                      LEVEL_COLORS[analysis.matchLevel] ?? LEVEL_COLORS.fair
                    }`}
                  >
                    {LEVEL_LABELS[analysis.matchLevel] ?? "Match"}
                  </span>
                </div>
              </div>
            </div>

            {/* Skills you have */}
            {analysis.matchedSkills.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1.5">
                  Skills you have ({analysis.matchedSkills.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.matchedSkills.map((s) => (
                    <SkillPill key={s} label={s} variant="match" />
                  ))}
                </div>
              </div>
            )}

            {/* Gaps */}
            {analysis.missingSkills.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1.5">
                  Gaps to address ({analysis.missingSkills.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.missingSkills.map((g) => (
                    <SkillPill key={g.skill} label={g.skill} variant="gap" />
                  ))}
                </div>
              </div>
            )}

            {/* Recommendation */}
            {analysis.recommendation && (
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-100">
                <p className="text-[10px] font-semibold text-blue-400 uppercase tracking-wide mb-1">
                  AI recommendation
                </p>
                <p className="text-xs text-blue-800 leading-relaxed">{analysis.recommendation}</p>
              </div>
            )}

            {/* CTA */}
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => onNavigate("autofill")}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 2v10M2 7h10" />
                </svg>
                Autofill application
              </button>
              <button
                onClick={() => onNavigate("cover")}
                className="px-3 py-2.5 rounded-lg border border-gray-200 text-xs text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cover letter
              </button>
              <button
                onClick={onReanalyze}
                title="Re-analyse"
                className="px-2.5 py-2.5 rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-50 hover:text-gray-600 transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4A6 6 0 102 10" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v3h-3" />
                </svg>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
