import type { DetectedField, UserProfile } from "@/types";

type ProfileKey = keyof UserProfile;

interface FieldHint {
  patterns: RegExp[];
  key: ProfileKey;
}

const FIELD_HINTS: FieldHint[] = [
  {
    patterns: [/full.?name|your.?name|candidate.?name/i],
    key: "fullName",
  },
  {
    patterns: [/email|e-mail/i],
    key: "email",
  },
  {
    patterns: [/phone|mobile|contact.?number|cell/i],
    key: "phone",
  },
  {
    patterns: [/linkedin/i],
    key: "linkedin",
  },
  {
    patterns: [/github/i],
    key: "github",
  },
  {
    patterns: [/portfolio|website|personal.?site/i],
    key: "portfolio",
  },
  {
    patterns: [/current.?ctc|current.?salary|present.?salary/i],
    key: "currentCTC",
  },
  {
    patterns: [/expected.?ctc|expected.?salary|desired.?salary/i],
    key: "expectedCTC",
  },
  {
    patterns: [/notice.?period|join.?in|available.?from/i],
    key: "noticePeriod",
  },
  {
    patterns: [/years?.of.?exp|total.?exp|work.?exp|experience/i],
    key: "yearsOfExperience",
  },
  {
    patterns: [/current.?role|current.?designation|current.?position/i],
    key: "currentRole",
  },
  {
    patterns: [/location|city|current.?location/i],
    key: "location",
  },
  {
    patterns: [/cover.?letter|why.?apply|why.?interest|motivation/i],
    key: "bio",
  },
  {
    patterns: [/summary|about.?yourself|professional.?summary/i],
    key: "bio",
  },
];

function getFieldLabel(
  el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
): string {
  // Check aria-label first
  if (el.getAttribute("aria-label")) return el.getAttribute("aria-label")!;

  // Check associated <label>
  if (el.id) {
    const label = document.querySelector(`label[for="${el.id}"]`);
    if (label?.textContent) return label.textContent.trim();
  }

  // Check placeholder
  if ((el as HTMLInputElement).placeholder) return (el as HTMLInputElement).placeholder;

  // Check name attribute
  if (el.name) return el.name.replace(/[_-]/g, " ");

  // Check parent label
  const parentLabel = el.closest("label");
  if (parentLabel?.textContent) return parentLabel.textContent.trim();

  // Walk up to find a preceding label-like element
  let sibling = el.previousElementSibling;
  while (sibling) {
    const tag = sibling.tagName.toLowerCase();
    if (tag === "label" || tag === "span" || tag === "p") {
      const t = sibling.textContent?.trim();
      if (t && t.length < 60) return t;
    }
    sibling = sibling.previousElementSibling;
  }

  return el.name || el.type || "Unknown field";
}

function matchProfileKey(label: string): ProfileKey | null {
  for (const hint of FIELD_HINTS) {
    if (hint.patterns.some((p) => p.test(label))) {
      return hint.key;
    }
  }
  return null;
}

export function detectFormFields(profile: UserProfile): DetectedField[] {
  const inputs = Array.from(
    document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
      'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea, select'
    )
  );

  const fields: DetectedField[] = [];

  for (const el of inputs) {
    // Skip invisible fields
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") continue;
    if (el.offsetParent === null) continue;

    const label = getFieldLabel(el);
    const profileKey = matchProfileKey(label);
    const value = profileKey
      ? Array.isArray(profile[profileKey])
        ? (profile[profileKey] as string[]).join(", ")
        : (profile[profileKey] as string)
      : "";

    fields.push({ element: el, label, profileKey, value });
  }

  return fields;
}
