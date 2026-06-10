import { analyzeJobMatch, generateCoverLetter } from "@/utils/ai";
import { saveLastAnalysis } from "@/utils/storage";
import type { MessageToBackground } from "@/types";

// Open side panel when the extension icon is clicked
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch(console.error);

// Handle messages from popup or content scripts
chrome.runtime.onMessage.addListener(
  (message: MessageToBackground, _sender, sendResponse) => {
    if (message.type === "ANALYZE_JOB") {
      (async () => {
        try {
          const analysis = await analyzeJobMatch(
            message.payload.job,
            message.payload.profile
          );
          await saveLastAnalysis(analysis);
          sendResponse({ success: true, analysis });
        } catch (err) {
          const error = err instanceof Error ? err.message : "Unknown error";
          sendResponse({ success: false, error });
        }
      })();
      return true;
    }

    if (message.type === "GENERATE_COVER_LETTER") {
      (async () => {
        try {
          const { job, profile } = message.payload;
          const analysis = await analyzeJobMatch(job, profile);
          const coverLetter = await generateCoverLetter(job, profile, analysis);
          analysis.coverLetter = coverLetter;
          await saveLastAnalysis(analysis);
          sendResponse({ success: true, coverLetter, analysis });
        } catch (err) {
          const error = err instanceof Error ? err.message : "Unknown error";
          sendResponse({ success: false, error });
        }
      })();
      return true;
    }
  }
);
