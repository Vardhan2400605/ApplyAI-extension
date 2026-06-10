import React from "react";
import type { ApplicationRecord, Screen } from "@/types";

interface Props {
  history: ApplicationRecord[];
  stats: { total: number; shortlisted: number; pending: number; rejected: number };
  loading: boolean;
  onStatusChange: (id: string, status: ApplicationRecord["status"]) => void;
  onNavigate: (screen: Screen) => void;
}

const STATUS_STYLES: Record<ApplicationRecord["status"], string> = {
  applied: "bg-blue-50 text-blue-700 border-blue-100",
  shortlisted: "bg-green-50 text-green-700 border-green-100",
  rejected: "bg-red-50 text-red-700 border-red-100",
  pending: "bg-gray-50 text-gray-600 border-gray-100",
};

const STATUS_LABELS: Record<ApplicationRecord["status"], string> = {
  applied: "Applied",
  shortlisted: "Shortlisted",
  rejected: "Rejected",
  pending: "Pending",
};

function scoreColor(score: number): string {
  if (score >= 75) return "text-green-700";
  if (score >= 50) return "text-amber-700";
  return "text-red-600";
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 7) return `${diff} days ago`;
  if (diff < 30) return `${Math.floor(diff / 7)} weeks ago`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function initials(company: string): string {
  return company
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function HistoryScreen({ history, stats, loading, onStatusChange, onNavigate }: Props) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {/* Back header */}
      <div className="flex items-center justify-between px-3.5 py-3 border-b border-gray-100 bg-gray-50/60">
        <button
          onClick={() => onNavigate("match")}
          className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 11L5 7l4-4" />
          </svg>
          Back
        </button>
        <span className="text-sm font-semibold text-gray-800">Applied jobs</span>
        <span className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-full">
          {stats.total}
        </span>
      </div>

      {/* Stats row */}
      {stats.total > 0 && (
        <div className="grid grid-cols-3 border-b border-gray-100">
          {[
            { label: "Applied", value: stats.total, color: "text-blue-700" },
            { label: "Shortlisted", value: stats.shortlisted, color: "text-green-700" },
            { label: "Pending", value: stats.pending, color: "text-amber-700" },
          ].map((s) => (
            <div key={s.label} className="text-center py-3 border-r border-gray-100 last:border-r-0">
              <div className={`text-lg font-semibold ${s.color}`}>{s.value}</div>
              <div className="text-[10px] text-gray-400 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="p-3.5">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center gap-2">
            <svg className="w-10 h-10 text-gray-200" fill="none" viewBox="0 0 40 40" stroke="currentColor" strokeWidth="1">
              <path strokeLinecap="round" d="M10 30V16l10-8 10 8v14H24v-6h-8v6H10z" />
            </svg>
            <p className="text-sm text-gray-500">No applications yet.</p>
            <p className="text-xs text-gray-400">Applications appear here after you use autofill.</p>
          </div>
        ) : (
          <div className="space-y-0 divide-y divide-gray-50">
            {history.map((record) => (
              <div key={record.id} className="flex items-center gap-2.5 py-2.5">
                {/* Company initials */}
                <div className="w-8 h-8 rounded-md bg-gray-100 border border-gray-150 flex items-center justify-center text-[10px] font-semibold text-gray-500 flex-shrink-0">
                  {initials(record.company || record.jobTitle)}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-900 truncate">{record.jobTitle}</p>
                  <p className="text-[10px] text-gray-400 truncate">{record.company}</p>
                </div>

                {/* Right side */}
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className={`text-xs font-semibold ${scoreColor(record.matchScore)}`}>
                    {record.matchScore}%
                  </span>
                  <span className="text-[9px] text-gray-300">{formatDate(record.appliedAt)}</span>
                </div>

                {/* Status select */}
                <select
                  value={record.status}
                  onChange={(e) =>
                    onStatusChange(record.id, e.target.value as ApplicationRecord["status"])
                  }
                  className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full border cursor-pointer focus:outline-none ${STATUS_STYLES[record.status]}`}
                  style={{ maxWidth: 72 }}
                >
                  {(Object.keys(STATUS_LABELS) as ApplicationRecord["status"][]).map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
