import type { JobData, JobAnalysis, UserProfile } from "@/types";

const API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-opus-4-6";

async function callClaude(systemPrompt: string, userMessage: string): Promise<string> {
  const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY as string;
  if (!apiKey) throw new Error("VITE_ANTHROPIC_API_KEY is not set in your .env file.");

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1500,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Claude API error ${response.status}: ${error}`);
  }

  const data = await response.json();
  return data.content[0]?.text ?? "";
}

export async function analyzeJobMatch(
  job: JobData,
  profile: UserProfile
): Promise<JobAnalysis> {
  const systemPrompt = `You are an expert career advisor and recruiter.
Analyse how well a candidate's profile matches a job description.
Respond ONLY with valid JSON — no markdown, no code fences, no extra text.
JSON schema:
{
  "matchScore": number (0-100),
  "matchLevel": "excellent"|"good"|"fair"|"poor",
  "matchedSkills": string[],
  "missingSkills": [{ "skill": string, "importance": "required"|"preferred" }],
  "recommendation": string (2-3 sentences, plain advice),
  "tailoredSummary": string (1 paragraph, written as the candidate's own words for a summary field)
}`;

  const userMessage = `
JOB TITLE: ${job.title}
COMPANY: ${job.company}
LOCATION: ${job.location}
JOB DESCRIPTION:
${job.description}

CANDIDATE PROFILE:
Name: ${profile.fullName}
Current Role: ${profile.currentRole}
Years of Experience: ${profile.yearsOfExperience}
Skills: ${profile.skills.join(", ")}
Bio: ${profile.bio}
Resume Text:
${profile.resumeText}
`;

  const raw = await callClaude(systemPrompt, userMessage);

  try {
    const parsed = JSON.parse(raw.trim()) as JobAnalysis;
    // cover letter defaults to empty; generated separately
    parsed.coverLetter = "";
    return parsed;
  } catch {
    throw new Error("Failed to parse AI response as JSON. Raw: " + raw.slice(0, 200));
  }
}

export async function generateCoverLetter(
  job: JobData,
  profile: UserProfile,
  analysis: JobAnalysis
): Promise<string> {
  const systemPrompt = `You are an expert cover letter writer.
Write a concise, genuine cover letter (3 short paragraphs, max 200 words).
Do NOT use generic openers like "I am excited to apply".
Be specific to the role and the candidate's actual skills.
Return only the cover letter text — no subject line, no salutation prefix, no extra commentary.`;

  const userMessage = `
JOB: ${job.title} at ${job.company}
MATCHED SKILLS: ${analysis.matchedSkills.join(", ")}
GAPS TO ADDRESS: ${analysis.missingSkills.map((g) => g.skill).join(", ")}
CANDIDATE NAME: ${profile.fullName}
CANDIDATE BIO: ${profile.bio}
YEARS EXPERIENCE: ${profile.yearsOfExperience}
RESUME SUMMARY:
${profile.resumeText.slice(0, 800)}
`;

  return callClaude(systemPrompt, userMessage);
}
