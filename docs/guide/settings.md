# Settings

Open **Settings** from the gear icon in the main window. Settings are grouped into five tabs: **General**, **Shortcuts**, **Actions**, **LLM Providers**, and **About**.

## General

| Setting | What it does | Default |
|---------|--------------|---------|
| **Show Results Next to the Capture** | After an area screenshot, shows a movable screenshot and floating result card; the card stays beside the image where space permits, or overlays it when needed | On |
| **Close on Outside Click** | Clicking outside the screenshot and result card closes an unpinned capture. Pinned captures stay visible; available when floating results are enabled | On |
| **Auto Copy to Clipboard** | Copies every screenshot to the clipboard the moment you take it | On |
| **Auto Copy Result** | Copies the recognized text to the clipboard when analysis finishes | Off |
| **Save Screenshot History** | Keeps screenshots and results on this device | Off |
| **Simultaneous Recognitions** | How many captures are analyzed at once (1–5) | 2 |
| **Default Confirm Action** | What the capture toolbar's confirm button and Enter do: capture and recognize, or capture only | Capture and recognize |
| **Auto Start** | Starts Snippai in the background at login, so the screenshot shortcut always works | Off |
| **Horizontal Layout** | Shows screenshot and result side by side instead of stacked | On |
| **Hidden from Screen Capture** | Hides Snippai's windows from screen recordings and other apps' screenshots | Off |
| **Use System Screenshot Tool** | Uses the native macOS snipping UI instead of Snippai's own overlay; long screenshots need the overlay | Off (macOS only) |
| **Start Auto Scroll After Selection** | Starts a long screenshot scrolling as soon as the area is selected, instead of waiting for the **Auto-scroll** button | Off |
| **Auto Scroll Speed** | How fast Snippai scrolls during a long screenshot: Slow, Normal, Fast | Normal |
| **UI Language** | Interface language: English, Español, 日本語, 한국어, 简体中文, 繁體中文 | System language |
| **AI answer language** | The language results, explanations and translations use by default. You can also change it from the **Answer in …** chip in a result; see [Answer language](/guide/recognition-modes#answer-language) | Your UI language |

## Managing Apps

With **Apps** on, each result is shown by an App of its own. The list below the switch holds the Apps you installed and, under **Apps that ship with Snippai**, the built-in ones.

- **Turn one App off** with its switch. Results it would show use the earlier result view, Auto stops offering its tools, and it can no longer reach the network. Its data and settings are kept for when you turn it back on.
- **Settings** opens the choices an App offers, such as the preferred color format of the Color App. A change applies at once, also to a result that is showing.
- **Uninstall** removes an App you installed together with everything it stored.
- An installed App that cannot run stays in the list with the reason, for example that it needs a newer Snippai.

Installing a package whose App you already have replaces it. Snippai first shows both versions and which permissions are new. The new version takes over the App's data, settings and allowed addresses.

If an App fails to load, its error is shown with a **Try again** button; a result that Snippai can also show without the App stays readable.

## App Creator and permissions

An App receives arguments from Snippai’s recognition tools; it cannot start a screenshot. If you make an App that needs the internet, declare just the HTTPS destinations it needs in `permissions.network` and use `snippai.fetch(url)` in its view. The first request asks for permission. Native `window.fetch` and `XMLHttpRequest` do not have network access inside the App. Handle denial or a failed response without sending the data elsewhere. An offline App needs no network permission.

An App can offer its own settings by listing them in `manifest.json`. Snippai draws the controls and saves the choices; the view reads them from `snippai.settings` and is told about changes through `snippai.onSettingsChange(listener)`:

```json
"settings": [
  { "key": "showNotes", "type": "boolean", "title": "Show notes", "default": true },
  { "key": "rows", "type": "number", "title": "Rows", "min": 1, "max": 50, "integer": true, "default": 10 },
  { "key": "prefix", "type": "text", "title": "Prefix", "maxLength": 20, "default": "" },
  {
    "key": "unit", "type": "select", "title": { "en": "Unit", "zh": "单位" },
    "options": [{ "value": "cm", "title": "cm" }, { "value": "in", "title": "Inches" }],
    "default": "cm"
  }
]
```

Every setting needs a default. Values are stored unencrypted on your device, so do not use a setting for a password or an API key.

## Shortcuts

Each global shortcut — area screenshot, fullscreen screenshot, selected text, pin to screen, hide/show sticky notes — can be re-recorded, reset to default, or disabled entirely. The selected text shortcut opens [Text Quick Actions](/guide/capture#text-quick-actions). For clipboard text or images, press **Ctrl/⌘ + V** in the Snippai main window; this is not a global shortcut, so it never interferes with pasting in other apps.

To change one:

1. Click the shortcut field (or **Record**).
2. Press the key combination you want. It must include at least one modifier key (**Ctrl**, **Alt**, **Shift**, or **⌘**).
3. Save your settings.

Snippai warns you if the combination collides with another Snippai shortcut or looks like a system shortcut.

## Actions

Manage the actions offered for screenshots and text — the built-in [recognition modes](/guide/recognition-modes) and your own:

- **Show or hide** any action, or **edit** it: change its name and prompt, and choose:
  - **Applies to** — **Image** (screenshots), **Text** (selected or pasted text), or both.
  - **Result** — **Answer** shows the result on its own; **Replace text** is meant to replace the source text, so on selected text the card offers **Replace selection**.
  - **Output format** — **Plain text**, **LaTeX**, **Table**, **Code**, **Calendar (.ics)**, or **Color**, which decides how the result is displayed.
- **Add action** — create your own action. See [Recognition Modes → Custom actions](/guide/recognition-modes#custom-actions).
- **Restore defaults** — brings back the built-in actions without touching your custom ones.

Prompts can use the template variables <code v-pre>{{answerLanguage}}</code> (your answer language) and <code v-pre>{{targetLanguage}}</code> (the translation target language). Custom prompts from earlier versions are kept as image-only actions.

## LLM Providers

Connect your own AI providers and models. Covered in detail in [Use Your Own AI Models](/guide/ai-providers).

New API keys are saved securely on your device when your system's secure storage is available. If secure storage is unavailable, a new key is kept only for the current session; Snippai shows this before you save. Enter it again after restarting the app.

Keys saved by older versions stay in their previous local storage until secure migration succeeds. Changes to other settings are not written to the settings file until migration succeeds.

## Content privacy

Your source text or screenshot is sent to the AI provider you choose to produce a result. Usage statistics do not include screenshots, source text, or results. These content areas are also masked in error-reporting session replay.

## About

Shows the app version and build ID (click to copy — useful when reporting an issue).

## Where settings live

Settings are stored locally on your device. Some changes (for example shortcuts) may ask you to restart the app to take full effect.
