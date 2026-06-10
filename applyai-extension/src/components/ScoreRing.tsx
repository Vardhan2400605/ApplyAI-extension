import React from "react";

interface Props {
  score: number;
  size?: number;
  strokeWidth?: number;
}

function getColor(score: number): { stroke: string; text: string; bg: string } {
  if (score >= 75) return { stroke: "#16a34a", text: "#15803d", bg: "#f0fdf4" };
  if (score >= 50) return { stroke: "#d97706", text: "#b45309", bg: "#fffbeb" };
  return { stroke: "#dc2626", text: "#b91c1c", bg: "#fef2f2" };
}

export function ScoreRing({ score, size = 72, strokeWidth = 6 }: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const colors = getColor(score);

  return (
    <div
      className="relative flex-shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors.stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div
        className="absolute inset-0 flex flex-col items-center justify-center"
        style={{ color: colors.text }}
      >
        <span className="text-lg font-medium leading-none">{score}</span>
        <span className="text-[10px] text-gray-400 mt-0.5">%</span>
      </div>
    </div>
  );
}
