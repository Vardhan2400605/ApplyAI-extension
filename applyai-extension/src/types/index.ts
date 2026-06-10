export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  portfolio: string;
  currentCTC: string;
  expectedCTC: string;
  noticePeriod: string;
  yearsOfExperience: string;
  currentRole: string;
  location: string;
  skills: string[];
  bio: string;
  resumeText: string;
}

export interface JobData {
  title: string;
  company: string;
  location: string;
  description: string;
  requirements: string[];
  url: string;
  scrapedAt: string;
}

export interface SkillGap {
  skill: string;
  importance: "required" | "preferred";
}

export interface JobAnalysis {
  matchScore: number;
  matchLevel: "excellent" | "good" | "fair" | "poor";
  matchedSkills: string[];
  missingSkills: SkillGap[];
  recommendation: string;
  coverLetter: string;
  tailoredSummary: string;
}

export interface DetectedField {
  element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
  label: string;
  profileKey: keyof UserProfile | null;
  value: string;
}

export interface ApplicationRecord {
  id: string;
  jobTitle: string;
  company: string;
  url: string;
  matchScore: number;
  appliedAt: string;
  status: "applied" | "shortlisted" | "rejected" | "pending";
}

export type Screen = "match" | "autofill" | "cover" | "profile" | "history";

export interface MessageToBackground {
  type: "ANALYZE_JOB" | "GENERATE_COVER_LETTER";
  payload: {
    job: JobData;
    profile: UserProfile;
  };
}

export interface MessageFromContent {
  type: "JOB_DATA";
  payload: JobData;
}
