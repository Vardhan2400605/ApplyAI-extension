import React from "react";

interface Props {
  label: string;
  variant: "match" | "gap" | "neutral";
  onRemove?: () => void;
}

const variants = {
  match: "bg-green-50 text-green-800 border-green-200",
  gap: "bg-red-50 text-red-800 border-red-200",
  neutral: "bg-gray-100 text-gray-700 border-gray-200",
};

const icons = {
  match: (
    <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2 5l2.5 2.5L8 3" />
    </svg>
  ),
  gap: (
    <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2 2l6 6M8 2l-6 6" />
    </svg>
  ),
  neutral: null,
};

export function SkillPill({ label, variant, onRemove }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border ${variants[variant]}`}
    >
      {icons[variant]}
      {label}
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-0.5 opacity-50 hover:opacity-100 transition-opacity"
          aria-label={`Remove ${label}`}
        >
          <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2 2l6 6M8 2l-6 6" />
          </svg>
        </button>
      )}
    </span>
  );
}
