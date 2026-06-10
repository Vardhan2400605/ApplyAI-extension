import React from "react";
import type { Screen } from "@/types";

interface Tab {
  id: Screen;
  label: string;
}

interface Props {
  tabs: Tab[];
  active: Screen;
  onChange: (screen: Screen) => void;
}

export function NavTabs({ tabs, active, onChange }: Props) {
  return (
    <div className="flex border-b border-gray-100">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex-1 py-2.5 text-xs font-medium transition-colors border-b-2 -mb-px ${
            active === tab.id
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
