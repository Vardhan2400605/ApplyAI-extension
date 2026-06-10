import { scrapeJobData, isJobPage } from "@/utils/scraper";
import { detectFormFields } from "./field-detector";
import { fillAllFields } from "./autofiller";
import { getProfile, saveLastJob } from "@/utils/storage";
import type { MessageFromContent } from "@/types";

let lastUrl = "";

async function onPageReady(): Promise<void> {
  if (!isJobPage()) return;
  if (window.location.href === lastUrl) return;
  lastUrl = window.location.href;

  await new Promise((r) => setTimeout(r, 1000));

  const job = scrapeJobData();
  if (!job.title) return;

  await saveLastJob(job);

  const message: MessageFromContent = { type: "JOB_DATA", payload: job };
  chrome.runtime.sendMessage(message).catch(() => {
    // Side panel not yet open — that's fine
  });
}

// Run on initial load
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", onPageReady);
} else {
  onPageReady();
}

// Watch for SPA navigation
const observer = new MutationObserver(() => {
  if (window.location.href !== lastUrl) {
    setTimeout(onPageReady, 800);
  }
});
observer.observe(document.body, { childList: true, subtree: true });

// Listen for autofill trigger from side panel
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "TRIGGER_AUTOFILL") {
    (async () => {
      const profile = await getProfile();
      const fields = detectFormFields(profile);
      const count = await fillAllFields(fields);
      sendResponse({ success: true, filled: count });
    })();
    return true; // keep channel open for async response
  }

  if (message.type === "GET_FIELDS") {
    (async () => {
      const profile = await getProfile();
      const fields = detectFormFields(profile);
      const serializable = fields.map((f) => ({
        label: f.label,
        profileKey: f.profileKey,
        value: f.value,
        hasValue: !!f.value,
      }));
      sendResponse({ fields: serializable });
    })();
    return true;
  }
});
