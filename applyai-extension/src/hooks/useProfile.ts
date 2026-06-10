import { useState, useEffect, useCallback } from "react";
import { getProfile, saveProfile } from "@/utils/storage";
import type { UserProfile } from "@/types";

const DEFAULT_PROFILE: UserProfile = {
  fullName: "", email: "", phone: "", linkedin: "", github: "",
  portfolio: "", currentCTC: "", expectedCTC: "", noticePeriod: "",
  yearsOfExperience: "", currentRole: "", location: "",
  skills: [], bio: "", resumeText: "",
};

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getProfile().then((p) => {
      setProfile(p);
      setLoading(false);
    });
  }, []);

  const updateField = useCallback(
    <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
      setProfile((prev) => ({ ...prev, [key]: value }));
      setSaved(false);
    },
    []
  );

  const save = useCallback(async () => {
    await saveProfile(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [profile]);

  const addSkill = useCallback((skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.includes(trimmed) ? prev.skills : [...prev.skills, trimmed],
    }));
    setSaved(false);
  }, []);

  const removeSkill = useCallback((skill: string) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
    setSaved(false);
  }, []);

  const isComplete = profile.fullName && profile.email && profile.skills.length > 0;

  return { profile, loading, saved, isComplete, updateField, save, addSkill, removeSkill };
}
