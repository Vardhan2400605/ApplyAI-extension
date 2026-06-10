import type { JobData } from "@/types";

interface SiteRule {
  matches: string[];
  title: () => string;
  company: () => string;
  location: () => string;
  description: () => string;
}

function text(selector: string, root: Document | Element = document): string {
  return root.querySelector(selector)?.textContent?.trim() ?? "";
}

function metaContent(name: string): string {
  return (
    document.querySelector(`meta[property="${name}"]`)?.getAttribute("content") ??
    document.querySelector(`meta[name="${name}"]`)?.getAttribute("content") ??
    ""
  );
}

const SITE_RULES: SiteRule[] = [
  {
    matches: ["linkedin.com"],
    title: () =>
      text(".job-details-jobs-unified-top-card__job-title") ||
      text("h1.t-24"),
    company: () =>
      text(".job-details-jobs-unified-top-card__company-name") ||
      text(".topcard__org-name-link"),
    location: () =>
      text(".job-details-jobs-unified-top-card__bullet") ||
      text(".topcard__flavor--bullet"),
    description: () =>
      text(".jobs-description__content") ||
      text("#job-details"),
  },
  {
    matches: ["naukri.com"],
    title: () => text("h1.jd-header-title") || text(".jd-header h1"),
    company: () => text("a.comp-name") || text(".jd-header-comp-name"),
    location: () => text(".loc span") || text(".jd-header-loc"),
    description: () =>
      text(".job-desc") || text(".dang-inner-html"),
  },
  {
    matches: ["internshala.com"],
    title: () => text(".heading_4_5.profile") || text("h1.heading_4_5"),
    company: () => text(".heading_6.company_name") || text(".company_name"),
    location: () => text(".location_link") || text(".other_detail_item_link"),
    description: () => text(".internship_details") || text(".about_company_text_container"),
  },
  {
    matches: ["lever.co"],
    title: () => text("h2[data-qa='posting-name']") || text(".posting-headline h2"),
    company: () =>
      document.title.split(" - ").pop()?.trim() ?? metaContent("og:site_name"),
    location: () => text(".sort-by-time.posting-category"),
    description: () => text(".section-wrapper") || text("[data-qa='job-description']"),
  },
  {
    matches: ["greenhouse.io", "boards.greenhouse.io"],
    title: () => text("#header h1") || text(".app-title"),
    company: () => metaContent("og:site_name") || document.title.split("|").pop()?.trim() ?? "",
    location: () => text(".location") || text("[id*='location']"),
    description: () => text("#content") || text(".job__description"),
  },
  {
    matches: ["workday.com"],
    title: () => text("[data-automation-id='jobPostingHeader']") || text("h2[class*='jobTitle']"),
    company: () => metaContent("og:site_name") || document.title.split("-")[1]?.trim() ?? "",
    location: () => text("[data-automation-id='locations']"),
    description: () => text("[data-automation-id='jobPostingDescription']"),
  },
];

function getMatchingRule(): SiteRule | null {
  const host = window.location.hostname;
  return SITE_RULES.find((rule) => rule.matches.some((m) => host.includes(m))) ?? null;
}

function genericScrape(): Omit<JobData, "url" | "scrapedAt"> {
  const titleEl =
    document.querySelector("h1") ??
    document.querySelector('[class*="title"]') ??
    document.querySelector('[class*="job-name"]');

  const descEl =
    document.querySelector('[class*="description"]') ??
    document.querySelector('[class*="job-detail"]') ??
    document.querySelector("main") ??
    document.querySelector("article");

  return {
    title:
      titleEl?.textContent?.trim() ??
      document.title.split("|")[0].split("-")[0].trim(),
    company: metaContent("og:site_name") || document.title.split(" at ")[1]?.trim() || "",
    location: metaContent("og:locale") || "",
    description: descEl?.textContent?.trim() ?? document.body.innerText.slice(0, 3000),
    requirements: [],
  };
}

export function scrapeJobData(): JobData {
  const rule = getMatchingRule();

  let scraped: Omit<JobData, "url" | "scrapedAt">;

  if (rule) {
    scraped = {
      title: rule.title(),
      company: rule.company(),
      location: rule.location(),
      description: rule.description(),
      requirements: [],
    };
  } else {
    scraped = genericScrape();
  }

  return {
    ...scraped,
    url: window.location.href,
    scrapedAt: new Date().toISOString(),
  };
}

export function isJobPage(): boolean {
  const url = window.location.href.toLowerCase();
  const jobKeywords = [
    "job", "career", "vacancy", "position", "opening",
    "internship", "hiring", "recruit", "apply",
  ];
  const hasKeywordInUrl = jobKeywords.some((k) => url.includes(k));

  const hasJobTitle =
    !!document.querySelector("h1") &&
    jobKeywords.some((k) =>
      document.title.toLowerCase().includes(k) ||
      document.querySelector("h1")?.textContent?.toLowerCase().includes(k)
    );

  return hasKeywordInUrl || hasJobTitle;
}
