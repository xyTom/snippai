# FAQ & Troubleshooting

Quick answers first, details below. If your issue isn't here, [open an issue on GitHub](https://github.com/xyTom/snippai/issues/new) with your OS and app version (Settings → About).

## About Snippai

### How is this different from dragging a screenshot into ChatGPT?

If you ask about a picture now and then, not by much: ChatGPT is enough for that. Snippai replaces the screenshot tool you use every day, and AI is one of the things it can do.

| | In ChatGPT | In Snippai |
|---|---|---|
| **What you capture** | The window in front, with [Appshots](https://learn.chatgpt.com/docs/appshots) in its desktop app, or a picture you drag in | Any [area, window or the whole screen](/guide/capture#capture-an-area), and pages [longer than the screen](/guide/capture#long-screenshot) |
| **Where the result goes** | Into the conversation. You copy it back to where you need it | Beside the capture. Copy it, save a table for Excel, add an event to your calendar, or [replace the text you selected](/guide/capture#process-selected-text) |
| **Private information** | Sent as it is, unless you cover it first | [Found and covered in one click](/guide/capture#hide-private-information) before you send. [Text and QR codes](/guide/recognition-modes#without-a-model) can be read on your computer, without uploading anything |
| **Model** | OpenAI's | ChatGPT, Claude, Gemini, DeepSeek and others, or [one on your own computer](/guide/ai-providers#run-a-model-on-your-computer) |
| **When you don't need AI** | — | Mark up, [record the screen](/guide/capture#screen-recording), make GIFs and [pin captures](/guide/capture#pin-to-screen) |

You don't have to choose between them. Snippai can use the [ChatGPT plan you already have](/guide/ai-providers#chatgpt).

## Screenshots & shortcuts

### The screenshot shortcut does nothing

- Another app may already use the same combination. Set a different one in **Settings → Shortcuts** — Snippai warns about conflicts when you record a new combination.
- Check that the shortcut isn't **disabled**: each shortcut has an on/off toggle in Settings.
- On **macOS**, open **Settings → Permissions** in Snippai to see whether it may capture the screen. If it may not, click **Open System Settings** and turn on the switch next to Snippai.

### The screenshot shortcut does nothing on Linux

On **Wayland** sessions (GNOME and KDE Plasma default to Wayland), the compositor may not allow apps to register global shortcuts. Snippai detects this and shows guidance on start. Options:

- Assign the shortcut to Snippai in your desktop environment's own keyboard-shortcut settings, if it supports the global shortcuts portal.
- Take screenshots from the Snippai window or tray icon instead of the global shortcut.
- Log in with an X11 session, where global shortcuts work normally.

### The capture overlay looks different than expected

Snippai uses its own overlay by default. On macOS, turn off **Settings → General → Use system screenshot tool** to return from the native picker to Snippai's overlay. Windows and Linux always use Snippai's overlay.

## AI & recognition

### “No model connected”

Snippai has no AI model to work with yet. Click **Connect a model** on the card or at the bottom of the sidebar, then sign in with ChatGPT or OpenRouter, add an API key, or turn on the free **Snippai** model. See [Connect a Model](/guide/ai-providers).

If you do not want to use AI, choose **Don’t use AI** on the card. Captures are then only copied to the clipboard, and you are not asked to connect a model again. Apps such as **Text** and **QR Code** still [work on your computer](/guide/recognition-modes#without-a-model). To change it back, see **Settings → General → When you confirm a capture**.

### Where is the Auto model?

It is now called **Snippai** and is one of the providers in **Settings → Models**, turned off after the update. We recommend [connecting a model of your own](/guide/ai-providers); to keep using this one, turn on its switch. Automatic *app* selection works as before.

### Can I sign in with my Claude or Google account?

No. Anthropic [does not permit](https://code.claude.com/docs/en/legal-and-compliance) other apps to offer Claude.ai sign-in, and Google allows its AI plans only in [the partner apps it lists](https://aistudio.google.com/docs/google-ai-plan-in-other-apps). Use an [API key](/guide/ai-providers#add-an-api-key) for Claude or Gemini, or connect OpenRouter, which offers both.

The Gemini API has a free tier. What you send while using it may be used to improve Google's products.

### Errors about ChatGPT

- **“ChatGPT usage limit reached”**: you have used up your plan's allowance, or the limit you set for Snippai. Click **Manage usage** to check both, or choose another model.
- **“Your ChatGPT sign-in has expired”**: click **Sign in again**.
- **“This ChatGPT account cannot be used here”**: the plan or workspace doesn't allow use in other apps. Use another account or model.

### “Unable to reach the AI service” or “The AI service did not respond”

The AI request could not get through. Check your internet connection, proxy, or VPN and try again. If your network blocks the provider, [change the model](/guide/ai-providers) from the card. If you only need the text in the capture, click **Extract text**: it is read on your computer, without a connection.

### “Not available in your region”

The AI service rejected the request from your region (HTTP 403). Connect a provider that works in your region under **Settings → Models** — see [Connect a Model](/guide/ai-providers).

### “The model is not configured”

The free **Snippai** model is only available in official releases, not in a build you compiled yourself. Connect another model in **Settings → Models**, or use an official release from the [downloads page](https://github.com/xyTom/snippai/releases/latest).

### The result is wrong or unreadable

- Choose **Recognize again** from the **…** menu — a model can answer differently each time.
- Switch to a more suitable app above the result, for example **Formula**.
- Click **Change model**, or choose another model at the bottom of the sidebar in the main window.
- Capture a tighter area with less surrounding clutter.

## Records & data

### Where are my earlier captures?

Records are **off by default**. Turn on **Keep records** in **Settings → General**. New captures, texts and their results then appear on the **Records** page in the main window.

### What data leaves my device?

- The **image or text you analyze** is sent to the provider of the model you use to produce the result.
- When **AI caption** is on in **Settings → Frame**, each **screenshot that is copied, automatically or by you, or saved** with a frame is sent to that provider as well. It is off by default.
- **Hide private info**, [apps that work on your computer](/guide/recognition-modes#without-a-model) and [screen recordings](/guide/capture#screen-recording) upload nothing.
- An app you installed asks you before it first goes online.
- **Records, settings, API keys, and your ChatGPT sign-in** are stored locally on your device only.

### How do I turn off the frame around my screenshots?

Go to **Settings → Frame** and choose **None**, or turn it off only for copied or only for saved screenshots. To take it off a single picture, click **Remove frame** on the card that appears when you copy or save a screenshot. See [Frame](/guide/capture#frame).

### Can I keep Snippai out of my own screen recordings?

Yes — turn on **Hide Snippai from screen recordings** in **Settings → General**. Snippai's windows then stay invisible to recordings and screenshots made by other apps.

### How do I capture Snippai itself?

Turn off **Hide Snippai while capturing** in **Settings → General**. The main window then stays on the screen when you capture. **Hide Snippai from screen recordings** has to be off as well.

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
