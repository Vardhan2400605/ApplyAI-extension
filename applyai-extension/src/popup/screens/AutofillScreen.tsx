import React, { useState, useEffect, useCallback } from "react";
import { NavTabs } from "@/components/NavTabs";
import type { Screen, UserProfile } from "@/types";

interface SerializableField {
  label: string;
  profileKey: string | null;
  value: string;
  hasValue: boolean;
}

interface Props {
  profile: UserProfile;
  onNavigate: (screen: Screen) => void;
  onLogApplication: () => void;
}

const MATCH_TABS = [
  { id: "match" as Screen, label: "Analysis" },
  { id: "autofill" as Screen, label: "Autofill" },
  { id: "cover" as Screen, label: "Cover letter" },
];

export function AutofillScreen({ profile, onNavigate, onLogApplication }: Props) {
  const [fields, setFields] = useState<SerializableField[]>([]);
  const [loadingFields, setLoadingFields] = useState(true);
  const [filling, setFilling] = useState(false);
  const [fillResult, setFillResult] = useState<string | null>(null);

  const loadFields = useCallback(async () => {
    setLoadingFields(true);
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab.id) return;
      const response = await chrome.tabs.sendMessage(tab.id, { type: "GET_FIELDS" }) as { fields: SerializableField[] };
      setFields(response?.fields ?? []);
    } catch {
      setFields([]);
    } finally {
      setLoadingFields(false);
    }
  }, []);

  useEffect(() => {
    loadFields();
  }, [loadFields]);

  const handleFillAll = async () => {
    setFilling(true);
    setFillResult(null);
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab.id) return;
      const response = await chrome.tabs.sendMessage(tab.id, { type: "TRIGGER_AUTOFILL" }) as { success: boolean; filled: number };
      setFillResult(`Filled ${response.filled} field${response.filled !== 1 ? "s" : ""} successfully.`);
      onLogApplication();
    } catch {
      setFillResult("Could not autofill. Make sure you are on a job application page.");
    } finally {
      setFilling(false);
    }
  };

  const fillable = fields.filter((f) => f.hasValue);
  const missing = fields.filter((f) => f.profileKey && !f.hasValue);

  return (
    <div>
      <NavTabs tabs={MATCH_TABS} active="autofill" onChange={onNavigate} />
      <div className="p-3.5 space-y-3">

        {loadingFields ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <p className="text-xs text-gray-500">
              <span className="font-medium text-gray-700">{fields.length}</span> field{fields.length !== 1 ? "s" : ""} detected
              {fillable.length > 0 && (
                <> · <span className="text-green-700 font-medium">{fillable.length} ready to fill</span></>
              )}
            </p>

            {/* Fillable fields */}
            {fillable.length > 0 && (
              <div className="space-y-1.5">
                {fillable.map((f, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 border border-gray-100"
                  >
                    <span className="text-xs text-gray-500 capitalize">{f.label}</span>
                    <span className="text-xs font-medium text-gray-800 max-w-[55%] truncate text-right">{f.value}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Missing profile data */}
            {missing.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-semibold text-amber-500 uppercase tracking-wide">
                  Missing from your profile
                </p>
                {missing.map((f, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-amber-50 border border-amber-100"
                  >
                    <span className="text-xs text-amber-700 capitalize">{f.label}</span>
                    <button
                      onClick={() => onNavigate("profile")}
                      className="text-xs text-amber-600 underline underline-offset-2"
                    >
                      Add to profile
                    </button>
                  </div>
                ))}
              </div>
            )}

            {fields.length === 0 && (
              <div className="text-center py-8">
                <p className="text-xs text-gray-400">No form fields detected on this page.</p>
                <p className="text-xs text-gray-400 mt-1">Navigate to an application form to use autofill.</p>
              </div>
            )}

            {fillResult && (
              <div className={`p-2.5 rounded-lg text-xs ${fillResult.includes("Could not") ? "bg-red-50 text-red-700 border border-red-100" : "bg-green-50 text-green-700 border border-green-100"}`}>
                {fillResult}
              </div>
            )}

            {fillable.length > 0 && (
              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleFillAll}
                  disabled={filling}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {filling ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2 7l3.5 3.5L12 3" />
                    </svg>
                  )}
                  {filling ? "Filling…" : "Fill all fields now"}
                </button>
                <button
                  onClick={loadFields}
                  className="px-3 py-2.5 rounded-lg border border-gray-200 text-xs text-gray-500 hover:bg-gray-50 transition-colors"
                >
                  Refresh
                </button>
              </div>
            )}

            {!profile.fullName && (
              <p className="text-xs text-center text-gray-400">
                <button onClick={() => onNavigate("profile")} className="text-blue-500 underline underline-offset-2">
                  Set up your profile
                </button>{" "}
                to enable autofill.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
