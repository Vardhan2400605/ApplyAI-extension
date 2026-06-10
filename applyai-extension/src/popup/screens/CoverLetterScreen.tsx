import React, { useState } from "react";
import { NavTabs } from "@/components/NavTabs";
import type { Screen, JobAnalysis } from "@/types";

interface Props {
  analysis: JobAnalysis | null;
  coverLetterLoading: boolean;
  onNavigate: (screen: Screen) => void;
  onGenerate: () => void;
}

const MATCH_TABS = [
  { id: "match" as Screen, label: "Analysis" },
  { id: "autofill" as Screen, label: "Autofill" },
  { id: "cover" as Screen, label: "Cover letter" },
];

export function CoverLetterScreen({ analysis, coverLetterLoading, onNavigate, onGenerate }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!analysis?.coverLetter) return;
    await navigator.clipboard.writeText(analysis.coverLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <NavTabs tabs={MATCH_TABS} active="cover" onChange={onNavigate} />
      <div className="p-3.5 space-y-3">

        {!analysis && (
          <div className="text-center py-8">
            <p className="text-xs text-gray-400">Run a job analysis first to generate a cover letter.</p>
            <button
              onClick={() => onNavigate("match")}
              className="mt-2 text-xs text-blue-500 underline underline-offset-2"
            >
              Go to analysis
            </button>
          </div>
        )}

        {analysis && !analysis.coverLetter && !coverLetterLoading && (
          <div className="text-center py-6 space-y-3">
            <p className="text-xs text-gray-500">Generate a tailored cover letter for this specific role.</p>
            <button
              onClick={onGenerate}
              className="px-4 py-2.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 transition-colors"
            >
              Generate cover letter
            </button>
          </div>
        )}

        {coverLetterLoading && (
          <div className="flex flex-col items-center justify-center py-10 gap-3">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-gray-400">Writing your cover letter…</p>
          </div>
        )}

        {analysis?.coverLetter && !coverLetterLoading && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">Tailored to this job</span>
              <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-full font-medium">
                AI-generated
              </span>
            </div>

            <div className="p-3 rounded-lg border border-gray-100 bg-gray-50 text-xs text-gray-700 leading-relaxed whitespace-pre-wrap max-h-52 overflow-y-auto">
              {analysis.coverLetter}
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleCopy}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                  copied
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {copied ? (
                  <>
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2 7l3.5 3.5L12 3" />
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2">
                      <rect x="5" y="5" width="8" height="8" rx="1" />
                      <path strokeLinecap="round" d="M3 9H2a1 1 0 01-1-1V2a1 1 0 011-1h6a1 1 0 011 1v1" />
                    </svg>
                    Copy to clipboard
                  </>
                )}
              </button>
              <button
                onClick={onGenerate}
                className="px-3 py-2.5 rounded-lg border border-gray-200 text-xs text-gray-500 hover:bg-gray-50 transition-colors"
              >
                Regenerate
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
