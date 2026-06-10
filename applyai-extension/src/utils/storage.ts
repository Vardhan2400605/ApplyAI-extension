import type { UserProfile, ApplicationRecord, JobAnalysis, JobData } from "@/types";

const KEYS = {
  PROFILE: "applyai_profile",
  HISTORY: "applyai_history",
  LAST_JOB: "applyai_last_job",
  LAST_ANALYSIS: "applyai_last_analysis",
} as const;

const DEFAULT_PROFILE: UserProfile = {
  fullName: "",
  email: "",
  phone: "",
  linkedin: "",
  github: "",
  portfolio: "",
  currentCTC: "",
  expectedCTC: "",
  noticePeriod: "",
  yearsOfExperience: "",
  currentRole: "",
  location: "",
  skills: [],
  bio: "",
  resumeText: "",
};

function chromeGet<T>(key: string): Promise<T | null> {
  return new Promise((resolve) => {
    chrome.storage.local.get([key], (result) => {
      resolve(result[key] ?? null);
    });
  });
}

function chromeSet(key: string, value: unknown): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [key]: value }, resolve);
  });
}

export async function getProfile(): Promise<UserProfile> {
  const stored = await chromeGet<UserProfile>(KEYS.PROFILE);
  return stored ?? DEFAULT_PROFILE;
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  await chromeSet(KEYS.PROFILE, profile);
}

export async function getHistory(): Promise<ApplicationRecord[]> {
  const stored = await chromeGet<ApplicationRecord[]>(KEYS.HISTORY);
  return stored ?? [];
}

export async function addToHistory(record: ApplicationRecord): Promise<void> {
  const history = await getHistory();
  const updated = [record, ...history].slice(0, 100);
  await chromeSet(KEYS.HISTORY, updated);
}

export async function updateHistoryStatus(
  id: string,
  status: ApplicationRecord["status"]
): Promise<void> {
  const history = await getHistory();
  const updated = history.map((r) => (r.id === id ? { ...r, status } : r));
  await chromeSet(KEYS.HISTORY, updated);
}

export async function getLastJob(): Promise<JobData | null> {
  return chromeGet<JobData>(KEYS.LAST_JOB);
}

export async function saveLastJob(job: JobData): Promise<void> {
  await chromeSet(KEYS.LAST_JOB, job);
}

export async function getLastAnalysis(): Promise<JobAnalysis | null> {
  return chromeGet<JobAnalysis>(KEYS.LAST_ANALYSIS);
}

export async function saveLastAnalysis(analysis: JobAnalysis): Promise<void> {
  await chromeSet(KEYS.LAST_ANALYSIS, analysis);
}
