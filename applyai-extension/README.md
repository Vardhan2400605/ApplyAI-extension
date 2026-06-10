# ApplyAI – Chrome Extension

An AI-powered Chrome extension that analyses job listings against your profile, gives you a match score with skill gap analysis, autofills application forms, and generates tailored cover letters.

---

## Features

- **Job match score** – instant AI analysis every time you open a job listing
- **Skill gap analysis** – see exactly which skills you have and which are missing
- **AI recommendation** – plain-English advice on whether to apply
- **Form autofill** – fills name, email, phone, CTC, LinkedIn, and more in one click
- **Cover letter generator** – tailored to the specific job, not a template
- **Application history** – tracks all your applications with status updates

---

## Getting Started

### 1. Prerequisites

- Node.js 18+
- A Chromium-based browser (Chrome, Brave, Edge)
- An Anthropic API key ([get one here](https://console.anthropic.com))

### 2. Install dependencies

```bash
npm install
```

### 3. Set up your API key

```bash
cp .env.example .env
# Open .env and add your Anthropic API key
```

### 4. Build the extension

```bash
npm run build
```

For development with auto-rebuild on file changes:

```bash
npm run dev
```

### 5. Load into Chrome

1. Open Chrome and go to `chrome://extensions`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `dist/` folder inside this project

The ApplyAI icon will appear in your extensions bar.

---

## Usage

1. Click the ApplyAI icon to open the side panel
2. Go to **My profile** and fill in your details, skills, and paste your resume text
3. Navigate to any job listing on LinkedIn, Naukri, Internshala, Greenhouse, Lever, or Workday
4. The **Analysis** tab shows your match score automatically
5. Click **Autofill application** when you're on the application form page
6. Use **Cover letter** to generate and copy a tailored letter

---

## Project Structure

```
src/
├── popup/              # React side panel UI
│   ├── screens/        # One component per screen
│   ├── Popup.tsx       # Root component with navigation
│   ├── main.tsx        # React entry point
│   └── index.html      # HTML shell
├── background/
│   └── service-worker.ts   # Handles AI API calls
├── content/
│   ├── content-script.ts   # Injected into job pages
│   ├── field-detector.ts   # Finds form fields
│   └── autofiller.ts       # Fills form fields
├── components/         # Shared UI components
├── hooks/              # React state hooks
├── utils/
│   ├── ai.ts           # Claude API calls
│   ├── storage.ts      # Chrome storage helpers
│   └── scraper.ts      # Job data extraction
└── types/index.ts      # TypeScript types
```

---

## Supported Job Sites

- LinkedIn
- Naukri
- Internshala
- Greenhouse
- Lever
- Workday
- Any site (generic fallback scraper)

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_ANTHROPIC_API_KEY` | Yes | Your Anthropic API key |

---

## Notes

- Your API key is stored only in your `.env` file and used directly from your browser during development. For production distribution, move API calls to a backend proxy so the key is never exposed.
- Profile data is stored locally in Chrome's `storage.local` — it never leaves your device.
- The extension requests `<all_urls>` permission to support all job sites. You can restrict this in `manifest.json` if you only use specific platforms.
