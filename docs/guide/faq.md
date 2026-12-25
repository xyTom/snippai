# FAQ & Troubleshooting

Quick answers first, details below. If your issue isn't here, [open an issue on GitHub](https://github.com/xyTom/snippai/issues/new) with your OS and app version (Settings → About).

## Screenshots & shortcuts

### The screenshot shortcut does nothing

- Another app may already use the same combination. Set a different one in **Settings → Shortcuts** — Snippai warns about conflicts when you record a new combination.
- Check that the shortcut isn't **disabled**: each shortcut has an on/off toggle in Settings.
- On **macOS**, make sure Snippai has Screen Recording permission (**System Settings → Privacy & Security → Screen Recording**), then restart the app.

### The screenshot shortcut does nothing on Linux

On **Wayland** sessions (GNOME and KDE Plasma default to Wayland), the compositor may not allow apps to register global shortcuts. Snippai detects this and shows guidance on start. Options:

- Assign the shortcut to Snippai in your desktop environment's own keyboard-shortcut settings, if it supports the global shortcuts portal.
- Take screenshots from the Snippai window or tray icon instead of the global shortcut.
- Log in with an X11 session, where global shortcuts work normally.

### The capture overlay looks different than expected

Snippai uses its own overlay by default. On macOS, turn off **Settings → General → Use System Screenshot Tool** to return from the native picker to Snippai's overlay. Windows and Linux always use Snippai's overlay.

## AI & recognition

### "Could not reach the AI service" / timeout errors

The AI request could not get through. Check your internet connection, proxy, or VPN and try again. If your network blocks the built-in service, [connect your own AI provider](/guide/ai-providers) — recognition then runs through the endpoint you choose.

### "The AI service is unavailable from your network region"

The built-in AI service rejected the request from your region (HTTP 403). Add a provider that works in your region under **Settings → LLM Providers** — see [Use Your Own AI Models](/guide/ai-providers).

### "Auto mode is not set up in this build"

You are running a build without a bundled AI key (for example, one you compiled yourself). Add your own provider in **Settings → LLM Providers**, or use an official release from the [downloads page](https://github.com/xyTom/snippai/releases/latest).

### The result is wrong or unreadable

- Re-run the analysis with the **Retry** button — models are not deterministic.
- Try a more specific mode (for example **Formula** instead of **Auto**).
- Capture a tighter area with less surrounding clutter.

## History & data

### Where is my screenshot history?

History is **off by default**. Enable **Save Screenshot History** in **Settings → General**. Once on, the **History** dialog shows past snips with restore, copy, and delete.

### What data leaves my device?

- The **image you analyze** is sent to the AI service (the built-in one, or the provider you configured) to produce the result.
- **History, settings, and API keys** are stored locally on your device only.

### Can I keep Snippai out of my own screen recordings?

Yes — turn on **Hidden from Screen Capture** in **Settings → General**. Snippai's windows then stay invisible to recordings and screenshots made by other apps.

## Account

### I never received the login email

Check the spam folder and confirm the address was typed correctly, then request a new link. Links are one-time and expire quickly, so use the newest email.

### The login link doesn't open the app

See [Account & Sign-in](/guide/account#the-link-doesn-t-open-snippai) — usually the app isn't properly installed, or the link has already been used.

## Installation

### macOS says the app can't be verified or is damaged

Snippai releases aren't notarized with Apple. Right-click the app and choose **Open**, or remove the quarantine flag — steps are on the [Installation](/guide/installation#macos) page.

### Windows SmartScreen blocks the installer

Click **More info → Run anyway**. This is Windows being cautious about a newly downloaded file.

## Still stuck?

[Open an issue](https://github.com/xyTom/snippai/issues/new) with:

1. Your operating system and version
2. The Snippai version and build ID (**Settings → About**, click to copy)
3. What you did, what you expected, and what happened
