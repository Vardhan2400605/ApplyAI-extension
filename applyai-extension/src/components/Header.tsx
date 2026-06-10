import React from "react";
import type { Screen } from "@/types";

interface Props {
  onNavigate: (screen: Screen) => void;
  isProfileComplete: boolean;
}

export function Header({ onNavigate, isProfileComplete }: Props) {
  return (
    <div className="flex items-center justify-between px-3.5 py-3 border-b border-gray-100 bg-gray-50/60">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-blue-500" />
        <span className="text-sm font-semibold text-gray-800 tracking-tight">ApplyAI</span>
      </div>
      <div className="flex items-center gap-2">
        {!isProfileComplete && (
          <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full">
            Profile incomplete
          </span>
        )}
        <button
          onClick={() => onNavigate("history")}
          className="text-gray-400 hover:text-gray-600 transition-colors p-0.5"
          title="Application history"
          aria-label="View application history"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 3v5l3 2" />
            <circle cx="8" cy="8" r="6" strokeLinecap="round" />
          </svg>
        </button>
        <button
          onClick={() => onNavigate("profile")}
          className="text-gray-400 hover:text-gray-600 transition-colors p-0.5"
          title="My profile"
          aria-label="Edit profile"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12.5 13.5c0-2.485-2.015-4.5-4.5-4.5s-4.5 2.015-4.5 4.5" />
            <circle cx="8" cy="5" r="2.5" />
          </svg>
        </button>
      </div>
    </div>
  );
}
