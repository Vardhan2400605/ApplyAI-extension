import React, { useState, useRef } from "react";
import { SkillPill } from "@/components/SkillPill";
import type { UserProfile, Screen } from "@/types";

interface Props {
  profile: UserProfile;
  saved: boolean;
  onUpdateField: <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => void;
  onAddSkill: (skill: string) => void;
  onRemoveSkill: (skill: string) => void;
  onSave: () => void;
  onBack: () => void;
  onNavigate: (screen: Screen) => void;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wide">
        {label}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  "w-full px-2.5 py-2 text-xs rounded-lg border border-gray-200 bg-white text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-colors";

export function ProfileScreen({
  profile, saved, onUpdateField, onAddSkill, onRemoveSkill, onSave, onNavigate,
}: Props) {
  const [skillInput, setSkillInput] = useState("");
  const skillRef = useRef<HTMLInputElement>(null);

  const handleAddSkill = () => {
    if (!skillInput.trim()) return;
    skillInput.split(",").forEach((s) => onAddSkill(s.trim()));
    setSkillInput("");
    skillRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddSkill();
    }
  };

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
        <span className="text-sm font-semibold text-gray-800">My profile</span>
        <div className="w-10" />
      </div>

      <div className="p-3.5 space-y-3 overflow-y-auto" style={{ maxHeight: "calc(100vh - 100px)" }}>

        {/* Personal */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="col-span-2">
            <Field label="Full name">
              <input
                className={inputCls}
                value={profile.fullName}
                onChange={(e) => onUpdateField("fullName", e.target.value)}
                placeholder="Arjun Sharma"
              />
            </Field>
          </div>
          <Field label="Email">
            <input
              className={inputCls}
              type="email"
              value={profile.email}
              onChange={(e) => onUpdateField("email", e.target.value)}
              placeholder="you@gmail.com"
            />
          </Field>
          <Field label="Phone">
            <input
              className={inputCls}
              value={profile.phone}
              onChange={(e) => onUpdateField("phone", e.target.value)}
              placeholder="+91 98765 43210"
            />
          </Field>
          <Field label="Current role">
            <input
              className={inputCls}
              value={profile.currentRole}
              onChange={(e) => onUpdateField("currentRole", e.target.value)}
              placeholder="Frontend Developer"
            />
          </Field>
          <Field label="Years of experience">
            <input
              className={inputCls}
              value={profile.yearsOfExperience}
              onChange={(e) => onUpdateField("yearsOfExperience", e.target.value)}
              placeholder="2"
            />
          </Field>
          <Field label="Current CTC">
            <input
              className={inputCls}
              value={profile.currentCTC}
              onChange={(e) => onUpdateField("currentCTC", e.target.value)}
              placeholder="12 LPA"
            />
          </Field>
          <Field label="Expected CTC">
            <input
              className={inputCls}
              value={profile.expectedCTC}
              onChange={(e) => onUpdateField("expectedCTC", e.target.value)}
              placeholder="18 LPA"
            />
          </Field>
          <Field label="Notice period">
            <input
              className={inputCls}
              value={profile.noticePeriod}
              onChange={(e) => onUpdateField("noticePeriod", e.target.value)}
              placeholder="30 days"
            />
          </Field>
          <Field label="Location">
            <input
              className={inputCls}
              value={profile.location}
              onChange={(e) => onUpdateField("location", e.target.value)}
              placeholder="Hyderabad"
            />
          </Field>
        </div>

        {/* Links */}
        <div className="grid grid-cols-1 gap-2.5">
          <Field label="LinkedIn URL">
            <input
              className={inputCls}
              value={profile.linkedin}
              onChange={(e) => onUpdateField("linkedin", e.target.value)}
              placeholder="linkedin.com/in/yourname"
            />
          </Field>
          <Field label="GitHub URL">
            <input
              className={inputCls}
              value={profile.github}
              onChange={(e) => onUpdateField("github", e.target.value)}
              placeholder="github.com/yourname"
            />
          </Field>
          <Field label="Portfolio / website">
            <input
              className={inputCls}
              value={profile.portfolio}
              onChange={(e) => onUpdateField("portfolio", e.target.value)}
              placeholder="yourname.dev"
            />
          </Field>
        </div>

        {/* Skills */}
        <Field label="Skills">
          <div className="flex gap-1.5">
            <input
              ref={skillRef}
              className={inputCls}
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="React, Python… (Enter to add)"
            />
            <button
              onClick={handleAddSkill}
              className="px-3 py-2 rounded-lg border border-gray-200 text-xs text-gray-600 bg-gray-50 hover:bg-gray-100 transition-colors whitespace-nowrap"
            >
              Add
            </button>
          </div>
          {profile.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {profile.skills.map((s) => (
                <SkillPill
                  key={s}
                  label={s}
                  variant="neutral"
                  onRemove={() => onRemoveSkill(s)}
                />
              ))}
            </div>
          )}
        </Field>

        {/* Bio */}
        <Field label="Professional summary">
          <textarea
            className={`${inputCls} resize-none leading-relaxed`}
            rows={3}
            value={profile.bio}
            onChange={(e) => onUpdateField("bio", e.target.value)}
            placeholder="2+ years building React applications. Strong in TypeScript and REST APIs…"
          />
        </Field>

        {/* Resume */}
        <Field label="Resume text (paste for better AI matching)">
          <textarea
            className={`${inputCls} resize-none leading-relaxed`}
            rows={4}
            value={profile.resumeText}
            onChange={(e) => onUpdateField("resumeText", e.target.value)}
            placeholder="Paste your full resume text here…"
          />
        </Field>

        {/* Save */}
        <button
          onClick={onSave}
          className={`w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-medium transition-colors ${
            saved
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {saved ? (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2 7l3.5 3.5L12 3" />
              </svg>
              Saved
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2 2h10v10H2zM5 2v4h4V2" />
              </svg>
              Save profile
            </>
          )}
        </button>
      </div>
    </div>
  );
}
