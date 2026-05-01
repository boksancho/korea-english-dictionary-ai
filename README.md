# English–Korean Dictionary & Translator Browser Extension

An English-to-Korean dictionary and translation extension that works entirely on any webpage — no tab switching required. It leverages **on-device AI built into the browser** for instant lookups, with optional cloud AI backends for longer text.

> **Target browsers: Chrome Beta and Microsoft Edge Beta**
>
> The core auto-lookup feature relies on the browser's built-in AI (**Gemini Nano** in Chrome, **Phi Silica** in Edge), which is currently available in the **Beta** channel of both browsers. The Gemini and Azure translation features work in any Chromium browser.

---

## Features

| Feature | How to trigger | Backend |
|---|---|---|
| **Instant word lookup** | Select 1–2 English words on any page | Chrome built-in AI (Gemini Nano) / Edge built-in AI (Phi Silica) — **no API key required** |
| **Translate via Gemini AI** | Select text → right-click → *Translate to Korean (by Gemini)* | Google Gemini AI `gemini-2.5-flash-lite` |
| **Translate via Azure** | Select text → right-click → *Translate to Korean (by Azure)* | Azure Cognitive Services Translator |
| **Enable / Disable** | Click extension icon → toggle switch | — |

Additional behaviour:
- Results appear in a **floating inline overlay** near the selected text (rendered inside a Shadow DOM so it never conflicts with page styles).
- The extension toolbar icon shows an **On / Off badge** reflecting the current state.
- Dismiss the overlay by clicking anywhere, pressing `Escape`, or scrolling.

---

## How the built-in AI lookup works

Chrome Beta and Edge Beta expose an experimental **Prompt API** (`window.LanguageModel` / `window.ai.languageModel`) that lets extensions call the on-device language model directly — no network request, no API key. This extension uses that API to translate short selected words instantly.

To enable it in **Chrome Beta**:
1. Go to `chrome://flags`
2. Enable **Prompt API for Gemini Nano** (`#prompt-api-for-gemini-nano`)
3. Relaunch Chrome

To enable it in **Edge Beta**:
1. Go to `edge://flags`
2. Enable **Prompt API for Phi Silica** (`#phi-silica-api`)
3. Relaunch Edge

If the built-in model is not available, the extension will silently skip the auto-lookup (it will not crash). The Gemini and Azure context-menu options always work independently.

---

## Tech Stack

| Library | Purpose |
|---|---|
| **[WXT](https://wxt.dev/)** | Browser extension framework (Vite-based, hot reload, manifest generation) |
| **[Vue 3](https://vuejs.org/)** | UI framework for the popup and content script overlay |
| **[Tailwind CSS v4](https://tailwindcss.com/)** | Utility-first CSS for the popup UI |
| **[`@wxt-dev/storage`](https://wxt.dev/storage)** | Typed wrapper around `chrome.storage` |
| **[`@google/genai`](https://www.npmjs.com/package/@google/genai)** | Google Gemini AI SDK |
| **axios** | HTTP client for Azure Translator API calls |

---

## Project Structure

```
entrypoints/
  background.ts          # Service worker — AI calls, context menus, badge
  content/
    index.ts             # Content script — mouseup listener, overlay lifecycle
    App.vue              # Shadow DOM overlay component
  popup/
    index.html           # Extension popup entry
    App.vue / main.ts    # Popup bootstrap
components/
  SettingsUi.vue         # Settings UI — enable toggle + API key inputs
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- **Chrome Beta** or **Microsoft Edge Beta** (for the built-in AI feature)

### Install & build

```bash
git clone <this-repo>
cd KoreaEnglishDictionaryWindowAI
npm install
npm run build
```

### Load the extension

**Chrome / Edge:**
1. Navigate to `chrome://extensions/` (or `edge://extensions/`)
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked** and select `.output/chrome-mv3/`

### Development (hot reload)

```bash
npm run dev
```

---

## Configuration

Open the extension popup after installing and enter your optional API keys:

| Key | Where to get it | Used for |
|---|---|---|
| **Gemini API Key** | [Google AI Studio](https://aistudio.google.com/) — free tier available | Right-click → *Translate to Korean (by Gemini)* |
| **Azure AI Key** | [Azure Portal](https://portal.azure.com/) → Cognitive Services → Translator | Right-click → *Translate to Korean (by Azure)* |

Both keys are stored locally in `chrome.storage.local` and never sent anywhere except their respective APIs.

---

## Usage

1. **Enable the extension** via the popup toggle (badge turns **On**).
2. **Select 1–2 English words** on any webpage — a yellow overlay with the Korean translation will appear near the selection.
3. **Select any text, right-click**, and choose a translation option for longer passages.
4. **Dismiss the overlay** by clicking, pressing `Escape`, or scrolling.

---

## Architecture

```
Popup (Vue 3 + Tailwind)
  └─ SettingsUi.vue — toggle, API key inputs → chrome.storage.local

Content Script (Shadow DOM)
  └─ index.ts — mouseup → sendMessage(lookupBuiltinAI)
  └─ App.vue  — overlay rendered in shadow root

Background Service Worker
  ├─ lookupBuiltinAI  → window.LanguageModel (Gemini Nano / Phi Silica)
  ├─ bxTranslateByGemini → Gemini REST API
  └─ bxTranslateByAzureAi → Azure Translator REST API
```

---

## License

See [LICENSE](LICENSE).
