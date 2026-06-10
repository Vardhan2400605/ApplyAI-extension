import React, { useState } from "react";
import { Header } from "@/components/Header";
import { MatchScreen } from "./screens/MatchScreen";
import { AutofillScreen } from "./screens/AutofillScreen";
import { CoverLetterScreen } from "./screens/CoverLetterScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { HistoryScreen } from "./screens/HistoryScreen";
import { useProfile } from "@/hooks/useProfile";
import { useJobAnalysis } from "@/hooks/useJobAnalysis";
import { useHistory } from "@/hooks/useHistory";
import type { Screen, JobData, JobAnalysis } from "@/types";

export function Popup() {
  const [screen, setScreen] = useState<Screen>("match");

  const {
    profile, loading: profileLoading, saved,
    isComplete, updateField, save, addSkill, removeSkill,
  } = useProfile();

  const {
    job, analysis, state: analysisState, error,
    coverLetterLoading, reanalyze, requestCoverLetter,
  } = useJobAnalysis(profile);

  const { history, stats, loading: historyLoading, logApplication, changeStatus } = useHistory();

  const handleLogApplication = async () => {
    if (!job || !analysis) return;
    await logApplication({
      jobTitle: job.title,
      company: job.company,
      url: job.url,
      matchScore: analysis.matchScore,
    });
  };

  if (profileLoading) {
    return (
      <div className="flex items-center justify-center" style={{ height: 300 }}>
        <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-white" style={{ width: 360, minHeight: 400 }}>
      {screen !== "profile" && screen !== "history" && (
        <Header onNavigate={setScreen} isProfileComplete={!!isComplete} />
      )}

      {screen === "match" && (
        <MatchScreen
          job={job}
          analysis={analysis}
          analysisState={analysisState}
          error={error}
          onNavigate={setScreen}
          onReanalyze={reanalyze}
        />
      )}

      {screen === "autofill" && (
        <AutofillScreen
          profile={profile}
          onNavigate={setScreen}
          onLogApplication={handleLogApplication}
        />
      )}

      {screen === "cover" && (
        <CoverLetterScreen
          analysis={analysis}
          coverLetterLoading={coverLetterLoading}
          onNavigate={setScreen}
          onGenerate={requestCoverLetter}
        />
      )}

      {screen === "profile" && (
        <ProfileScreen
          profile={profile}
          saved={saved}
          onUpdateField={updateField}
          onAddSkill={addSkill}
          onRemoveSkill={removeSkill}
          onSave={save}
          onBack={() => setScreen("match")}
          onNavigate={setScreen}
        />
      )}

      {screen === "history" && (
        <HistoryScreen
          history={history}
          stats={stats}
          loading={historyLoading}
          onStatusChange={changeStatus}
          onNavigate={setScreen}
        />
      )}
    </div>
  );
}
