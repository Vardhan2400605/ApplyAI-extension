import { useState, useEffect, useCallback } from "react";
import { getLastJob, getLastAnalysis, saveLastAnalysis } from "@/utils/storage";
import { generateCoverLetter } from "@/utils/ai";
import type { JobData, JobAnalysis, UserProfile } from "@/types";

type AnalysisState = "idle" | "loading" | "done" | "error";

export function useJobAnalysis(profile: UserProfile) {
  const [job, setJob] = useState<JobData | null>(null);
  const [analysis, setAnalysis] = useState<JobAnalysis | null>(null);
  const [state, setState] = useState<AnalysisState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [coverLetterLoading, setCoverLetterLoading] = useState(false);

  const runAnalysis = useCallback(
    async (jobData: JobData) => {
      if (!profile.fullName || !profile.skills.length) {
        setState("error");
        setError("Please complete your profile first.");
        return;
      }

      setState("loading");
      setError(null);

      try {
        const response = await new Promise<{ success: boolean; analysis?: JobAnalysis; error?: string }>(
          (resolve) => {
            chrome.runtime.sendMessage(
              { type: "ANALYZE_JOB", payload: { job: jobData, profile } },
              resolve
            );
          }
        );

        if (response.success && response.analysis) {
          setAnalysis(response.analysis);
          setState("done");
        } else {
          throw new Error(response.error ?? "Analysis failed");
        }
      } catch (err) {
        setState("error");
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
    },
    [profile]
  );

  // Load the last job from storage and analyse it
  useEffect(() => {
    (async () => {
      const [lastJob, lastAnalysis] = await Promise.all([
        getLastJob(),
        getLastAnalysis(),
      ]);

      if (lastJob) {
        setJob(lastJob);
        if (lastAnalysis) {
          setAnalysis(lastAnalysis);
          setState("done");
        } else if (profile.fullName) {
          runAnalysis(lastJob);
        }
      }
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Listen for new job data from the content script
  useEffect(() => {
    const handler = (message: { type: string; payload: JobData }) => {
      if (message.type === "JOB_DATA") {
        setJob(message.payload);
        runAnalysis(message.payload);
      }
    };
    chrome.runtime.onMessage.addListener(handler);
    return () => chrome.runtime.onMessage.removeListener(handler);
  }, [runAnalysis]);

  const reanalyze = useCallback(() => {
    if (job) runAnalysis(job);
  }, [job, runAnalysis]);

  const requestCoverLetter = useCallback(async () => {
    if (!job || !analysis || !profile.fullName) return;
    setCoverLetterLoading(true);
    try {
      const letter = await generateCoverLetter(job, profile, analysis);
      const updated = { ...analysis, coverLetter: letter };
      setAnalysis(updated);
      await saveLastAnalysis(updated);
    } finally {
      setCoverLetterLoading(false);
    }
  }, [job, analysis, profile]);

  return {
    job,
    analysis,
    state,
    error,
    coverLetterLoading,
    reanalyze,
    requestCoverLetter,
  };
}
