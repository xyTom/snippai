# Use Your Own AI Models

Snippai's **Auto** model works out of the box in official builds — no setup, no API key. If you'd rather run recognition on your own account, you can connect any **OpenAI-compatible** provider and pick its models directly in Snippai.

Reasons to bring your own provider:

- Use a specific model you prefer (GPT-4o, Gemini, a self-hosted model, …).
- Use your own quota and billing.
- The built-in service is not reachable from your network or region.

## Add a provider

1. Open **Settings → LLM Providers**.
2. Click **Add provider**. Presets for **OpenAI** and **Google Gemini** fill in the endpoint for you; for anything else, choose a custom provider.
3. Fill in:
   - **Name** — how it appears in the model picker.
   - **Base URL** — the provider's OpenAI-compatible endpoint, for example `https://api.openai.com/v1`.
   - **API key** — your own key. It is stored locally on your device and only sent to that provider.
   - **Models** — the model IDs you want to use, for example `gpt-4o`.
   - **Organization ID** — optional, only if your provider requires one.
4. Click **Test** to send a quick request and confirm the provider responds.
5. Enable the provider and save.

## Pick a model

Open the model picker in the main window. Models from every enabled provider are listed, with search. The model you select is used for all recognition modes.

## Compatible services

Anything that speaks the OpenAI chat-completions API works, including:

- **OpenAI** (`https://api.openai.com/v1`)
- **Google Gemini** (OpenAI-compatible endpoint, preset included)
- Other hosted providers and gateways with OpenAI-compatible APIs
- Self-hosted or local servers that expose an OpenAI-compatible endpoint

Screenshot recognition requires a model that supports **image input** (vision). **Auto** mode also needs **tool calling** (function calling), because the model reports its candidate results by calling a tool; with a model that lacks it, pick a specific mode instead. [Text Quick Actions](/guide/capture#text-quick-actions) on selected or pasted text send only text and can use text-only models.

## Notes on keys and privacy

- API keys are encrypted using your operating system's secure storage and kept locally on your device. They are never uploaded to Snippai's services. If secure storage is unavailable, new keys last only until you quit Snippai.
- Older plaintext keys are migrated when secure storage is available. While that migration is pending, changes to General settings, Shortcuts, and LLM Providers last only for the current session; the settings window shows a warning. Restore secure storage or remove the older keys to save those settings permanently.
- When using your own provider, the screenshot or source text you analyze is sent to that provider for processing, under its terms.

## Related

- [Recognition Modes](/guide/recognition-modes) — what runs on the model you pick
- [FAQ](/guide/faq) — fixes for connection and region errors
